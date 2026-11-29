const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const { Prisma } = require('../src/generated/prisma/client');
const policy = { version: 1, booking: 'required', requiresReview: true };
const legacyInput = { title: 'Museum', sourceUrl: 'https://example.com' };

function fixture() {
  let stored = { id: 'museum', ...legacyInput, tags: [], visitNotes: ['기존 안내'], visitPolicy: policy,
    publicationStatus: 'draft', createdAt: new Date(), updatedAt: new Date() };
  const writes = [], audits = [];
  const apply = data => {
    const values = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
    if (values.visitPolicy === Prisma.DbNull) values.visitPolicy = null;
    stored = { ...stored, ...values };
    return stored;
  };
  const prisma = {
    event: {
      findUnique: async () => stored,
      create: async ({ data }) => { writes.push(data); return apply(data); },
      update: async ({ data }) => { writes.push(data); return apply(data); },
      count: async () => 1, findMany: async () => [stored],
    },
    $transaction: async promises => Promise.all(promises),
    eventAuditLog: { create: async ({ data }) => { audits.push(data); } },
  };
  const filename = path.join(__dirname, '../dist/modules/admin/application/services/admin-events.service.js');
  const realRequire = createRequire(filename);
  const exports = {};
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), {
    exports, require(name) {
      if (name.endsWith('/common/prisma-client')) return { getPrismaClient: () => prisma };
      return realRequire(name);
    },
  }, { filename });
  return { service: new exports.AdminEventsService(), writes, audits };
}

test('admin responses and audits include visit conditions for list, detail, create and update', async () => {
  const { service, writes, audits } = fixture();
  assert.deepEqual((await service.getById('museum')).visitNotes, ['기존 안내']);
  assert.equal((await service.list({})).events[0].visitPolicy, policy);
  const created = await service.create('admin', { ...legacyInput, visitNotes: ['새 안내'], visitPolicy: policy });
  assert.deepEqual(created.visitNotes, ['새 안내']);
  assert.equal(writes[0].visitPolicy, policy);
  assert.deepEqual(audits[0].after.visitNotes, ['새 안내']);
  const updated = await service.update('admin', 'museum', { ...legacyInput, visitNotes: ['수정 안내'], visitPolicy: { version: 1 } });
  assert.deepEqual(updated.visitNotes, ['수정 안내']);
  assert.equal(audits[1].before.visitPolicy, policy);
  assert.deepEqual(audits[1].after.visitPolicy, { version: 1 });
});

test('legacy admin omissions preserve visit conditions, explicit empty notes and null policy clear them', async () => {
  const { service, writes, audits } = fixture();
  const preserved = await service.update('admin', 'museum', legacyInput);
  assert.deepEqual(preserved.visitNotes, ['기존 안내']);
  assert.equal(preserved.visitPolicy, policy);
  assert.equal(writes[0].visitNotes, undefined);
  assert.equal(writes[0].visitPolicy, undefined);
  const cleared = await service.update('admin', 'museum', { ...legacyInput, visitNotes: [], visitPolicy: null });
  assert.equal(writes[1].visitPolicy, Prisma.DbNull);
  assert.deepEqual(cleared.visitNotes, []);
  assert.equal(cleared.visitPolicy, null);
  assert.equal(audits[1].after.visitPolicy, null);
  const created = await service.create('admin', { ...legacyInput, visitNotes: [], visitPolicy: null });
  assert.equal(writes[2].visitPolicy, Prisma.DbNull);
  assert.deepEqual(created.visitNotes, []);
});

test('admin can patch only visit conditions without resending required legacy fields', async () => {
  const { service, writes } = fixture();
  const response = await service.update('admin', 'museum', { visitNotes: [], visitPolicy: null });
  assert.equal(response.title, legacyInput.title);
  assert.equal(response.sourceUrl, legacyInput.sourceUrl);
  assert.deepEqual(response.visitNotes, []);
  assert.equal(writes[0].visitPolicy, Prisma.DbNull);
});

test('admin rejects malformed notes and policies before create/update writes', async () => {
  for (const invalid of [
    { visitNotes: null }, { visitNotes: 'note' }, { visitNotes: [''] }, { visitNotes: [1] },
    { visitPolicy: [] }, { visitPolicy: { version: 1, booking: ['required'] } },
    { visitPolicy: { version: 1, admission: { birthYearMax: '2021' } } },
    { visitPolicy: { version: 1, targetAgeYears: { min: 9, max: 5 } } },
  ]) {
    const { service, writes, audits } = fixture();
    await assert.rejects(service.create('admin', { ...legacyInput, ...invalid }), { status: 400 });
    await assert.rejects(service.update('admin', 'museum', { ...legacyInput, ...invalid }), { status: 400 });
    assert.equal(writes.length, 0);
    assert.equal(audits.length, 0);
  }
});
