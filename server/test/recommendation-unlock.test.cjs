const { test } = require('node:test');
const assert = require('node:assert/strict');
const { InMemoryCreditRepository } = require('../dist/modules/credits/adapters/out/in-memory-credit.repository');
const { RecommendationsController } = require('../dist/modules/recommendations/adapters/in/recommendations.controller');
const { InMemoryRecommendationSessionRepository } = require('../dist/modules/recommendations/adapters/out/in-memory-recommendation-session.repository');
const { RecommendationSessionService } = require('../dist/modules/recommendations/application/services/recommendation-session.service');
const { publicRecommendationSession } = require('../dist/modules/recommendations/domain/recommendation-unlock');

const owner = { id: 'owner' };
function setup() {
  const credits = new InMemoryCreditRepository();
  const repository = new InMemoryRecommendationSessionRepository(credits);
  const service = new RecommendationSessionService(repository, {}, {}, {}, credits);
  return { credits, repository, controller: new RecommendationsController(service, service, service, service) };
}
function saved(count, overrides) {
  const results = Array.from({ length: count }, (_, index) => ({
    eventId: 'venue-' + index, reasons: ['reason-' + index],
    eventSnapshot: { id: 'venue-' + index, title: 'title-' + index },
  }));
  return { id: 'rec', userId: owner.id, status: 'success', offersExtraResults: true,
    results, creditCost: 0, ...overrides };
}

test('projects zero to six results and preserves legacy histories', () => {
  for (let count = 0; count <= 6; count++) {
    const visible = publicRecommendationSession(saved(count));
    assert.equal(visible.results.length, Math.min(count, 3));
    assert.equal(visible.eventSnapshots.length, visible.results.length);
    assert.equal(visible.extraResults?.count, count > 3 ? count - 3 : undefined);
    assert.equal(visible.extraResults?.cost, count > 3 ? 5 : undefined);
    assert.doesNotMatch(JSON.stringify(visible), /venue-3|reason-3|title-3|eventSnapshot":/);
  }
  const legacy = publicRecommendationSession(saved(5, { offersExtraResults: false }));
  assert.equal(legacy.extraResults, undefined);
  assert.equal(legacy.results.length, 5);
});

test('concurrent reveal is owner-only, durable and charges exactly once', async () => {
  const { credits, repository, controller } = setup();
  await repository.create(saved(6));
  const before = (await credits.getBalance(owner.id)).available;
  await assert.rejects(controller.unlock({ id: 'other' }, 'rec'));
  const [detail, history] = await Promise.all([controller.getSession(owner, 'rec'), controller.listSessions(owner)]);
  assert.deepEqual(history, [detail]);
  assert.equal(detail.results.length, 3);
  const replies = await Promise.all(Array.from({ length: 6 }, () => controller.unlock(owner, 'rec')));
  assert.ok(replies.every(session => session.results.length === 6 && session.extraResults.unlocked));
  assert.equal((await credits.getBalance(owner.id)).available, before - 5);
  assert.equal((await controller.getSession(owner, 'rec')).eventSnapshots[5].title, 'title-5');
  const charges = (await credits.listLedger(owner.id)).filter(entry => entry.reason === 'recommendation_unlock');
  assert.deepEqual(charges.map(({amount, metadata}) => ({amount, metadata})), [{
    amount: -5, metadata: { recommendationSessionId: 'rec' },
  }]);
});

test('insufficient funds leave the extras locked and allow a later retry', async () => {
  const { credits, repository, controller } = setup();
  await repository.create(saved(4));
  await credits.consume(owner.id, (await credits.getBalance(owner.id)).available, 'fixture');
  await assert.rejects(controller.unlock(owner, 'rec'), { code: 'INSUFFICIENT_CREDITS' });
  assert.equal((await controller.getSession(owner, 'rec')).extraResults.unlocked, false);
  await credits.grant(owner.id, 5, 'fixture');
  assert.equal((await controller.unlock(owner, 'rec')).results.length, 4);
  assert.equal((await credits.getBalance(owner.id)).available, 0);
});
