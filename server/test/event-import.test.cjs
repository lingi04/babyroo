const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dbNull = Object.freeze({ prisma: 'DbNull' });

async function importFixture(events, count = events.length) {
  const calls = [];
  const errors = [];
  let disconnected;
  const done = new Promise(resolve => { disconnected = resolve; });
  const context = {
    require(name) {
      if (name === 'fs') return { readFileSync: () => JSON.stringify({ count, events }) };
      if (name === 'path') return path;
      if (name === 'dotenv') return { config() {} };
      if (name === '@prisma/adapter-neon') return { PrismaNeon: class {} };
      if (name === '../src/common/visit-policy-validation') return require(name);
      if (name === '../src/generated/prisma/client') return { Prisma: { DbNull: dbNull }, PrismaClient: class {
        event = { upsert: async query => { calls.push(query); } };
        async $disconnect() { disconnected(); }
      } };
      throw new Error(`Unexpected dependency ${name}`);
    },
    process: { env: { DATABASE_URL: 'mock-only' }, cwd: () => '/mock/server', exit() { throw new Error('exit'); } },
    console: { log() {}, error(error) { errors.push(String(error)); } },
  };
  const source = fs.readFileSync(path.join(__dirname, '../scripts/import-events.js'), 'utf8');
  vm.runInNewContext(source, context);
  await done;
  return { calls, errors };
}

test('explicit visit conditions reach create and update; omissions preserve DB values and clear is explicit', async () => {
  const policy = { version: 1, booking: 'required', requiresReview: true };
  for (const [input, notes, expectedPolicy] of [
    [{ visit_notes: ['예약 확인'], visit_policy: policy }, ['예약 확인'], policy],
    [{ visit_notes: [], visit_policy: null }, [], dbNull],
  ]) {
    const { calls, errors } = await importFixture([event(input)]);
    assert.equal(errors.length, 0);
    for (const data of [calls[0].create, calls[0].update]) {
      assert.equal(JSON.stringify(data.visitNotes), JSON.stringify(notes));
      if (expectedPolicy === dbNull) assert.equal(data.visitPolicy, dbNull);
      else assert.equal(JSON.stringify(data.visitPolicy), JSON.stringify(expectedPolicy));
    }
  }
  const { calls } = await importFixture([event()]);
  for (const data of [calls[0].create, calls[0].update]) {
    assert.equal(Object.hasOwn(data, 'visitNotes'), false);
    assert.equal(Object.hasOwn(data, 'visitPolicy'), false);
  }
});

test('invalid visit conditions anywhere reject import before writes', async () => {
  for (const invalid of [
    { visit_notes: null }, { visit_notes: 'note' }, { visit_notes: [''] }, { visit_notes: [1] },
    { visit_policy: [] }, { visit_policy: { version: 1, booking: ['required'] } },
    { visit_policy: { version: 1, targetAgeYears: { min: 9, max: 5 } } },
    { visit_policy: { version: 2 } },
  ]) {
    const { calls, errors } = await importFixture([event(), event({ id: 'two', source_event_id: 'two', ...invalid })]);
    assert.equal(calls.length, 0, JSON.stringify(invalid));
    assert.equal(errors.length, 1);
  }
});

const event = (overrides = {}) => ({
  id: 'one', title: 'One', source: 'test', source_event_id: 'one',
  starts_at: '2026-01-01', ends_at: '2026-12-31', source_url: 'https://example.com',
  ...overrides,
});

test('omitted image and publication fields preserve DB-owned values; explicit sequence is retained', async () => {
  const { calls, errors } = await importFixture([event({ csv_sequence: 42 })]);
  assert.equal(errors.length, 0);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].update.csvSequence, 42);
  for (const key of ['imageUrl', 'publicationStatus', 'adminUpdatedAt', 'createdAt', 'updatedAt']) {
    assert.equal(Object.hasOwn(calls[0].update, key), false, key);
  }
});

test('explicit image null still means clear image', async () => {
  const { calls } = await importFixture([event({ image_url: null })]);
  assert.equal(calls[0].update.imageUrl, null);
});

test('permanent venue availability sentinels survive the import date boundary', async () => {
  const { calls, errors } = await importFixture([event({ starts_at: '1970-01-01', ends_at: '9999-12-31' })]);
  assert.equal(errors.length, 0);
  assert.equal(calls[0].update.startsAt.toISOString(), '1970-01-01T00:00:00.000Z');
  assert.equal(calls[0].update.endsAt.toISOString(), '9999-12-31T00:00:00.000Z');
});

test('invalid later record prevents the first DB write', async () => {
  const { calls, errors } = await importFixture([event(), event({ id: 'two', source_event_id: 'two', ends_at: '2026-02-30' })]);
  assert.equal(calls.length, 0);
  assert.equal(errors.length, 1);
});

test('duplicate sequence/source identity and bad envelope are rejected before writes', async () => {
  for (const events of [[event(), event({ id: 'two' })],
    [event({ csv_sequence: 1 }), event({ id: 'two', source_event_id: 'two', csv_sequence: 1 })]]) {
    const result = await importFixture(events);
    assert.equal(result.calls.length, 0);
    assert.equal(result.errors.length, 1);
  }
  const result = await importFixture([event()], 99);
  assert.equal(result.calls.length, 0);
});
