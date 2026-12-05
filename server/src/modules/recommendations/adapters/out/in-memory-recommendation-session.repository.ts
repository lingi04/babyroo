import { ApplicationError, NotFoundError } from '../../../../common/application-error';
import { InMemoryCreditRepository } from '../../../credits/adapters/out/in-memory-credit.repository';
import { RECOMMENDATION_UNLOCK_CREDIT_COST, RECOMMENDATION_CREDIT_COST } from '../../../credits/domain/credit-pricing';
import { RECOMMENDATION_UNLOCK_REASON, requireUnlockableResults } from '../../domain/recommendation-unlock';
import { seoulDate } from '../../domain/recommendation-dates';
import { CREDIT_REPOSITORY_PORT } from '../../../credits/application/ports/out/credit-repository.port';
import { Inject, Injectable } from '@nestjs/common';
import { RecommendationSessionRepositoryPort } from '../../application/ports/out/recommendation-session-repository.port';
import { RecommendationSession } from '../../domain/recommendation.entity';

@Injectable()
export class InMemoryRecommendationSessionRepository
  implements RecommendationSessionRepositoryPort
{
  constructor(
    @Inject(CREDIT_REPOSITORY_PORT)
    private readonly credits: InMemoryCreditRepository,
  ) {}

  async claim(userId: string, day: string) {
    return (
      [...this.sessions.values()].find((row) => row.userId === userId && row.claimDay === day) ??
      null
    );
  }

  private readonly started = new Set<string>();

  async undispatched(userId: string, before: Date) {
    return [...this.sessions.values()]
      .filter(
        (row) =>
          row.userId === userId &&
          row.expectedCost !== undefined &&
          row.status === 'running' &&
          !this.started.has(row.id) &&
          new Date(row.createdAt) < before,
      )
      .slice(0, 50);
  }

  async start(userId: string, id: string) {
    const row = this.sessions.get(id);
    if (!row || row.userId !== userId || row.status !== 'running' || this.started.has(id))
      return false;
    this.started.add(id);
    return true;
  }

  async expired(userId: string, before: Date) {
    return [...this.sessions.values()]
      .filter(
        (row) =>
          row.userId === userId &&
          row.expectedCost !== undefined &&
          row.status === 'running' &&
          new Date(row.createdAt) < before,
      )
      .slice(0, 50);
  }

  private readonly sessions = new Map<string, RecommendationSession>();
  private readonly completing = new Set<string>();

  async create(session: RecommendationSession): Promise<RecommendationSession> {
    if (session.requestKey) {
      const rows = [...this.sessions.values()].filter((row) => row.userId === session.userId);
      const previous = rows.find((row) => row.requestKey === session.requestKey);
      if (previous) {
        if (previous.requestHash !== session.requestHash)
          throw new ApplicationError('REQUEST_CONFLICT', 'Request key already used', 409);
        return previous;
      }
      const claim = rows.find((row) => row.claimDay === seoulDate(session.createdAt));
      if (
        claim?.status === 'running' ||
        session.expectedCost !== (claim ? RECOMMENDATION_CREDIT_COST : 0)
      ) {
        throw new ApplicationError(
          'PRICE_CHANGED',
          '추천 이용 조건이 변경됐어요. 다시 확인해 주세요.',
          409,
        );
      }
      if (session.expectedCost) this.credits.reserve(session.userId, session.expectedCost);
    }
    this.sessions.set(session.id, session);
    return session;
  }

  async update(
    session: RecommendationSession,
    debitInMemory: () => Promise<void>,
  ): Promise<RecommendationSession | null> {
    const current = this.sessions.get(session.id);
    if (
      current?.userId !== session.userId ||
      current.status !== 'running' ||
      this.completing.has(session.id)
    )
      return null;

    this.completing.add(session.id);
    try {
      if (current.expectedCost)
        this.credits.finishReservation(
          session.userId,
          current.expectedCost,
          session.status === 'success',
          session.id,
        );
      else if (session.creditCost > 0) await debitInMemory();
      if (session.status !== 'success') session = { ...session, claimDay: undefined };
      this.sessions.set(session.id, session);
      return session;
    } finally {
      this.completing.delete(session.id);
    }
  }

  async unlock(userId: string, sessionId: string): Promise<RecommendationSession> {
    const session = this.sessions.get(sessionId);
    if (!session || session.userId !== userId) throw new NotFoundError('Recommendation session not found');
    requireUnlockableResults(session);
    if (session.extraResultsUnlockedAt) return session;
    this.credits.debit(userId, RECOMMENDATION_UNLOCK_CREDIT_COST, RECOMMENDATION_UNLOCK_REASON, {
      recommendationSessionId: sessionId,
    });
    const unlocked = { ...session, extraResultsUnlockedAt: new Date().toISOString() };
    this.sessions.set(sessionId, unlocked);
    return unlocked;
  }

  async listByUser(userId: string): Promise<RecommendationSession[]> {
    return [...this.sessions.values()]
      .filter((session) => session.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async findById(userId: string, sessionId: string): Promise<RecommendationSession | null> {
    const session = this.sessions.get(sessionId);
    if (!session || session.userId !== userId) {
      return null;
    }
    return session;
  }
}
