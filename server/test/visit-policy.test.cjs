const test = require('node:test');
const assert = require('node:assert/strict');
const { parseVisitPolicy, evaluateVisitPolicy } = require('../dist/modules/events/domain/visit-policy');
const { RuleBasedRecommender } = require('../dist/modules/recommendations/domain/rule-based-recommender');
const base = { id: 'museum', title: 'Museum', startsAt: '2026-12-01', endsAt: '2026-12-31',
  region: '서울', locality: '용산구', category: 'exhibition', priceType: 'free',
  reservationStatus: 'unknown', tags: [], summary: '', publicationStatus: 'published' };
function recommend(event, birthDate = '2021-12-31') {
  return new RuleBasedRecommender().recommend({ events: [event],
    children: [{ id: 'child', nickname: '아이', birthDate }], preferences: {},
    requestedAt: '2026-12-01T00:00:00Z' });
}

test('birth-cohort override does not erase an independent verified upper-month bound', () => {
  assert.equal(recommend({ ...base, ageMaxMonths: 24,
    visitPolicy: { version: 1, admission: { birthYearMax: 2021 } } }).length, 0);
});

test('ranking uses verified birth cohort instead of inaccurate completed-month approximation', () => {
  const event = { ...base, ageMinMonths: 60, visitPolicy: { version: 1, admission: { birthYearMax: 2021 } } };
  assert.equal(recommend(event).length, 1);
  assert.equal(recommend(event, '2022-01-01').length, 0);
});

test('target audience does not supply missing eligibility and unresolved rules create cautions', () => {
  const policy = { version: 1, targetAgeYears: { min: 5, max: 9 }, booking: 'required', guardianRequired: true };
  assert.equal(recommend({ ...base, visitPolicy: policy }).length, 0);
  const results = recommend({ ...base, ageMinMonths: 0, visitPolicy: policy });
  assert.match(results[0].caution, /입장 연령 제한은 아니에요/);
  assert.match(results[0].caution, /인원별 사전예약/);
  assert.match(results[0].caution, /보호자/);
});

test('malformed policy is fail-closed and conditional walk-in is not advertised as guaranteed', () => {
  assert.equal(recommend({ ...base, ageMinMonths: 0, visitPolicy: { version: 1, admission: { birthYearMax: '2021' } } }).length, 0);
  const results = recommend({ ...base, ageMinMonths: 0, reservationRequired: false,
    visitPolicy: { version: 1, booking: 'capacity_walk_in' } });
  assert.doesNotMatch(results[0].reasons.join(' '), /예약 없이 방문/);
  assert.match(results[0].caution, /잔여석/);
});

test('repository exposes validated notes and policy without treating target ages as hard bounds', async () => {
  const { mkdtempSync, writeFileSync, rmSync } = require('node:fs');
  const { join } = require('node:path');
  const dir = mkdtempSync(join(process.env.TMPDIR, 'visit-policy-test-'));
  const previous = process.env.EVENT_DATA_PATH;
  try {
    process.env.EVENT_DATA_PATH = join(dir, 'events.json');
    writeFileSync(process.env.EVENT_DATA_PATH, JSON.stringify({ events: [{
      id: 'notes', title: 'Museum', visit_notes: ['영유아도 예약해 주세요.'],
      visit_policy: { version: 1, targetAgeYears: { min: 5, max: 9 }, booking: 'required' },
    }] }));
    const { JsonEventRepository } = require('../dist/modules/events/adapters/out/json-event.repository');
    const event = await new JsonEventRepository().findById('notes');
    assert.deepEqual(event.visitNotes, ['영유아도 예약해 주세요.']);
    assert.equal(event.visitPolicy.booking, 'required');
    assert.equal(event.ageMinMonths, undefined);
  } finally {
    if (previous === undefined) delete process.env.EVENT_DATA_PATH; else process.env.EVENT_DATA_PATH = previous;
    rmSync(dir, { recursive: true, force: true });
  }
});

test('closed dates validate real calendar dates and supply visit cautions', () => {
  const { visitCautions } = require('../dist/modules/events/domain/visit-policy');
  const policy = parseVisitPolicy({ version: 1, closedDates: ['2026-12-07', '2028-02-29'] });
  assert.deepEqual(policy.closedDates, ['2026-12-07', '2028-02-29']);
  assert.match(visitCautions(policy).join(' '), /2026-12-07.*휴관/);
  for (const closedDates of ['2026-12-07', null, {}, [1], ['2026-02-29'], ['2026-04-31'],
    ['2026-1-01'], ['0000-01-01'], ['2026-12-07T00:00:00Z'], Array(367).fill('2026-12-07')]) {
    assert.equal(parseVisitPolicy({ version: 1, closedDates }).requiresReview, true, JSON.stringify(closedDates));
  }
  assert.deepEqual(parseVisitPolicy({ version: 1, closedDates: [] }).closedDates, []);
});

test('booking accepts only string enums, never coercible arrays or objects', () => {
  for (const booking of [['required'], ['capacity_walk_in'], [], {}, { toString: () => 'required' }, 1, null]) {
    assert.equal(parseVisitPolicy({ version: 1, booking }).requiresReview, true);
  }
  for (const booking of ['required', 'recommended', 'capacity_walk_in', 'separate_admission']) {
    assert.equal(parseVisitPolicy({ version: 1, booking }).booking, booking);
  }
});

test('birth-year admission is a hard rule, target age is not', () => {
  const policy = parseVisitPolicy({ version: 1, admission: { birthYearMax: 2021 }, targetAgeYears: { min: 5, max: 9 } });
  assert.equal(evaluateVisitPolicy(policy, ['2022-01-01']).status, 'ineligible');
  assert.equal(evaluateVisitPolicy(policy, ['2021-12-31']).status, 'eligible');
  const targetOnly = parseVisitPolicy({ version: 1, targetAgeYears: { min: 5, max: 9 } });
  assert.equal(evaluateVisitPolicy(targetOnly, ['2024-01-01']).status, 'needs_confirmation');
});
