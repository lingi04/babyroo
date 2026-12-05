// Use an explicitly selected, migrated test database.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const url = process.env.BABYROO_RECOMMENDATION_TEST_DATABASE_URL;
test('concurrent admission, terminal replay, mixed-version spending and midnight rollover', {skip: !url}, async () => {
  const { PrismaClient } = require('../dist/generated/prisma/client');
  const { PrismaNeon } = require('@prisma/adapter-neon');
  const { PrismaRecommendationSessionRepository } = require('../dist/modules/recommendations/adapters/out/prisma-recommendation-session.repository');
  const { PrismaCreditRepository } = require('../dist/modules/credits/adapters/out/prisma-credit.repository');
  const previous = globalThis.babyrooPrismaClient;
  const db = previous ?? new PrismaClient({adapter: new PrismaNeon({connectionString: url})});
  globalThis.babyrooPrismaClient = db;
  const userId = randomUUID();
  const sessions = new PrismaRecommendationSessionRepository();
  const credits = new PrismaCreditRepository();
  const request = (cost, day = '2026-12-04') => ({
    userId, id: randomUUID(), requestKey: randomUUID(), requestHash: randomUUID(), expectedCost: cost,
    claimDay: cost === 0 ? day : undefined, createdAt: day + 'T23:59:59+09:00', status: 'running',
    selectedChildIds: [], selectedChildrenSnapshot: [], answers: {}, preferences: {}, results: [], creditCost: 0,
  });
  const success = row => sessions.update({...row, status: 'success', creditCost: row.expectedCost, results: [{eventId:'fixture', reasons:[]}]});
  try {
    await db.user.create({data:{id:userId,displayName:'Daily test'}});
    await db.creditAccount.create({data:{userId,available:10}});
    const attempts = await Promise.allSettled([sessions.create(request(0)),sessions.create(request(0))]);
    const winners = attempts.filter(row => row.status === 'fulfilled');
    assert.equal(winners.length,1);
    assert.equal(attempts.find(row => row.status === 'rejected').reason.code,'PRICE_CHANGED');
    const first = winners[0].value;
    await sessions.update({...first,status:'timeout'});
    const next = request(0);
    const free = await sessions.create(next);
    assert.equal((await sessions.create(next)).id,free.id);
    assert.equal(await success(first),null);
    await success(free);
    assert.equal(await success(free),null);
    const paid = await sessions.create(request(10));
    assert.equal((await credits.getBalance(userId)).available,0);
    await assert.rejects(credits.consume(userId,10,'legacy'),{code:'INSUFFICIENT_CREDITS'});
    await sessions.update({...paid,status:'failed'});
    assert.equal((await credits.getBalance(userId)).available,10);
    const final = await sessions.create(request(10));
    await Promise.all([success(final),success(final)]);
    assert.equal((await credits.listLedger(userId)).filter(row=>row.amount === -10).length,1);
    await sessions.create(request(0,'2026-12-05'));
  } finally {
    await db.user.deleteMany({where:{id:userId}});
    globalThis.babyrooPrismaClient = previous;
    if (!previous) await db.$disconnect();
  }
});

test('PostgreSQL applies a concurrent recommendation unlock and its ledger entry once', {skip: !url}, async () => {
  const { PrismaClient } = require('../dist/generated/prisma/client');
  const { PrismaNeon } = require('@prisma/adapter-neon');
  const { PrismaRecommendationSessionRepository } = require('../dist/modules/recommendations/adapters/out/prisma-recommendation-session.repository');
  const { PrismaCreditRepository } = require('../dist/modules/credits/adapters/out/prisma-credit.repository');
  const { RecommendationSessionService } = require('../dist/modules/recommendations/application/services/recommendation-session.service');
  const previous = globalThis.babyrooPrismaClient;
  const db = previous ?? new PrismaClient({adapter: new PrismaNeon({connectionString: url})});
  globalThis.babyrooPrismaClient = db;
  const userId = randomUUID();
  const repository = new PrismaRecommendationSessionRepository();
  const credits = new PrismaCreditRepository();
  const service = new RecommendationSessionService(repository, {}, {}, {}, credits);
  try {
    await db.user.create({ data: {id: userId, displayName: 'Unlock concurrency test'} });
    const row = await repository.create({
      userId, id: randomUUID(), offersExtraResults: true, createdAt: new Date().toISOString(),
      status: 'running', selectedChildIds: [], selectedChildrenSnapshot: [], answers: {}, preferences: {},
      results: [], creditCost: 0,
    });
    await repository.update({
      ...row, status: 'success', results: [1, 2, 3, 4].map(n => ({ eventId: 'event-' + n, reasons: [] })),
    });
    assert.equal(await db.creditAccount.findUnique({where: {userId}}), null);
    const outcomes = await Promise.all([service.unlock(userId, row.id), service.unlock(userId, row.id)]);
    assert.ok(outcomes.every(outcome => outcome.extraResultsUnlockedAt === outcomes[0].extraResultsUnlockedAt));
    const ledger = await credits.listLedger(userId);
    const unlocks = ledger.filter(entry => entry.reason === 'recommendation_unlock');
    assert.deepEqual(unlocks.map(({amount, metadata}) => ({amount, metadata})), [
      {amount: -5, metadata: {recommendationSessionId: row.id}},
    ]);
    assert.equal((await credits.getBalance(userId)).available, ledger.reduce((total, entry) => total + entry.amount, 0));
  } finally {
    await db.user.deleteMany({where: {id: userId}});
    globalThis.babyrooPrismaClient = previous;
    if (!previous) await db.$disconnect();
  }
});
