import { ApplicationError, NotFoundError } from '../../../../common/application-error';
import { createId } from '../../../../common/id';
import { RECOMMENDATION_UNLOCK_CREDIT_COST, RECOMMENDATION_CREDIT_COST } from '../../../credits/domain/credit-pricing';
import { seoulDate } from '../../domain/recommendation-dates';
import { debitCreditAccount } from '../../../credits/adapters/out/prisma-credit.repository';
import { Injectable } from '@nestjs/common';
import { getPrismaClient } from '../../../../common/prisma-client';
import {
  Prisma,
  RecommendationSession as PrismaRecommendationSession,
} from '../../../../generated/prisma/client';
import { RecommendationSessionRepositoryPort } from '../../application/ports/out/recommendation-session-repository.port';
import {
  RecommendationAnswerMap,
  RecommendationPreferences,
  RecommendationResult,
  RecommendationSessionError,
  RecommendationSession,
} from '../../domain/recommendation.entity';
import { RECOMMENDATION_UNLOCK_REASON, requireUnlockableResults } from '../../domain/recommendation-unlock';
import { Child } from '../../../users/domain/user.entity';

@Injectable()
export class PrismaRecommendationSessionRepository implements RecommendationSessionRepositoryPort {
  private readonly prisma = getPrismaClient();

  claim(userId: string, day: string) {
    return this.prisma.recommendationSession.findUnique({
      where: { userId_claimDay: { userId, claimDay: day } },
      select: { id: true, status: true },
    });
  }

  undispatched(userId: string, before: Date) {
    return this.prisma.recommendationSession.findMany({
      where: {
        userId,
        status: 'running',
        expectedCost: { not: null },
        startedAt: null,
        createdAt: { lt: before },
      },
      select: { id: true },
      take: 50,
      orderBy: { createdAt: 'asc' },
    });
  }

  async start(userId: string, id: string) {
    const { count } = await this.prisma.recommendationSession.updateMany({
      where: { userId, id, status: 'running', startedAt: null },
      data: { startedAt: new Date() },
    });
    return count === 1;
  }

  async expired(userId: string, before: Date) {
    const rows = await this.prisma.recommendationSession.findMany({
      where: {
        userId,
        status: 'running',
        expectedCost: { not: null },
        createdAt: { lt: before },
      },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });
    return rows.map((row) => this.toDomainSession(row));
  }

  async create(session: RecommendationSession): Promise<RecommendationSession> {
    return this.prisma.$transaction(async (tx) => {
      if (session.requestKey) {
        await tx.$queryRaw`SELECT id FROM users WHERE id = ${session.userId} FOR NO KEY UPDATE`;
        const existing = await tx.recommendationSession.findUnique({
          where: {
            userId_requestKey: {
              userId: session.userId,
              requestKey: session.requestKey,
            },
          },
        });
        if (existing) {
          if (existing.requestHash !== session.requestHash)
            throw new ApplicationError('REQUEST_CONFLICT', 'Request key already used', 409);
          return this.toDomainSession(existing);
        }
        const claim = await tx.recommendationSession.findUnique({
          where: {
            userId_claimDay: {
              userId: session.userId,
              claimDay: seoulDate(session.createdAt),
            },
          },
        });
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
        if (session.expectedCost) {
          const held = await tx.creditAccount.updateMany({
            where: {
              userId: session.userId,
              available: { gte: session.expectedCost },
            },
            data: { available: { decrement: session.expectedCost } },
          });
          if (!held.count)
            throw new ApplicationError('INSUFFICIENT_CREDITS', 'Not enough credits', 402);
        }
      }
      const createdSession = await tx.recommendationSession.create({
        data: {
          offersExtraResults: session.offersExtraResults,
          expectedCost: session.expectedCost,
          claimDay: session.claimDay,
          requestKey: session.requestKey,
          requestHash: session.requestHash,
          id: session.id,
          userId: session.userId,
          selectedChildIds: session.selectedChildIds,
          selectedChildrenSnapshot:
            session.selectedChildrenSnapshot as unknown as Prisma.InputJsonValue,
          answers: session.answers as unknown as Prisma.InputJsonValue,
          preferences: session.preferences as unknown as Prisma.InputJsonValue,
          results: session.results as unknown as Prisma.InputJsonValue,
          creditCost: session.creditCost,
          status: session.status,
          error: session.error as unknown as Prisma.InputJsonValue,
          createdAt: new Date(session.createdAt),
        },
      });

      return this.toDomainSession(createdSession);
    });
  }

  async update(session: RecommendationSession): Promise<RecommendationSession | null> {
    return this.prisma.$transaction(async (tx) => {
      const [updatedSession] = await tx.recommendationSession.updateManyAndReturn({
        where: { id: session.id, userId: session.userId, status: 'running' },
        data: this.toPersistenceData(session),
      });
      if (!updatedSession) return null;

      if (updatedSession.expectedCost && session.status !== 'success') {
        await tx.creditAccount.update({
          where: { userId: session.userId },
          data: { available: { increment: updatedSession.expectedCost } },
        });
      } else if (updatedSession.expectedCost && session.creditCost > 0) {
        await tx.creditLedgerEntry.create({
          data: {
            id: createId('credit'),
            userId: session.userId,
            amount: -updatedSession.expectedCost,
            reason: 'recommendation_session',
            metadata: { recommendationSessionId: session.id },
          },
        });
      } else if (session.creditCost > 0) {
        await debitCreditAccount(tx, session.userId, session.creditCost, 'recommendation_session', {
          recommendationSessionId: session.id,
        });
      }
      return this.toDomainSession(updatedSession);
    });
  }

  async unlock(userId: string, sessionId: string): Promise<RecommendationSession> {
    return this.prisma.$transaction(async tx => {
      const where = { id: sessionId, userId };
      const current = await tx.recommendationSession.findFirst({ where });
      if (!current) throw new NotFoundError('Recommendation session not found');
      requireUnlockableResults(this.toDomainSession(current));
      if (current.extraResultsUnlockedAt) return this.toDomainSession(current);

      const [unlocked] = await tx.recommendationSession.updateManyAndReturn({
        where: { ...where, extraResultsUnlockedAt: null },
        data: { extraResultsUnlockedAt: new Date() },
      });
      if (!unlocked) {
        const committed = await tx.recommendationSession.findFirst({ where });
        if (!committed) throw new NotFoundError('Recommendation session not found');
        return this.toDomainSession(committed);
      }
      await debitCreditAccount(tx, userId, RECOMMENDATION_UNLOCK_CREDIT_COST, RECOMMENDATION_UNLOCK_REASON, {
        recommendationSessionId: sessionId,
      });
      return this.toDomainSession(unlocked);
    });
  }

  async listByUser(userId: string): Promise<RecommendationSession[]> {
    const sessions = await this.prisma.recommendationSession.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return sessions.map((session) => this.toDomainSession(session));
  }

  async findById(userId: string, sessionId: string): Promise<RecommendationSession | null> {
    const session = await this.prisma.recommendationSession.findFirst({
      where: {
        id: sessionId,
        userId,
      },
    });

    return session ? this.toDomainSession(session) : null;
  }

  private toDomainSession(session: PrismaRecommendationSession): RecommendationSession {
    return {
      id: session.id,
      userId: session.userId,
      offersExtraResults: session.offersExtraResults,
      extraResultsUnlockedAt: session.extraResultsUnlockedAt?.toISOString(),
      expectedCost: session.expectedCost ?? undefined,
      requestKey: session.requestKey ?? undefined,
      claimDay: session.claimDay ?? undefined,
      selectedChildIds: session.selectedChildIds,
      selectedChildrenSnapshot: session.selectedChildrenSnapshot as Child[],
      answers: session.answers as RecommendationAnswerMap,
      preferences: session.preferences as RecommendationPreferences,
      results: session.results as RecommendationResult[],
      creditCost: session.creditCost,
      status: this.toStatus(session.status),
      error: session.error as RecommendationSessionError | undefined,
      createdAt: session.createdAt.toISOString(),
    };
  }

  private toPersistenceData(session: RecommendationSession) {
    return {
      claimDay: session.status === 'success' ? undefined : null,
      userId: session.userId,
      selectedChildIds: session.selectedChildIds,
      selectedChildrenSnapshot:
        session.selectedChildrenSnapshot as unknown as Prisma.InputJsonValue,
      answers: session.answers as unknown as Prisma.InputJsonValue,
      preferences: session.preferences as unknown as Prisma.InputJsonValue,
      results: session.results as unknown as Prisma.InputJsonValue,
      creditCost: session.creditCost,
      status: session.status,
      error: session.error as unknown as Prisma.InputJsonValue,
      createdAt: new Date(session.createdAt),
    };
  }

  private toStatus(value: string): RecommendationSession['status'] {
    if (value === 'running' || value === 'success' || value === 'failed' || value === 'timeout') {
      return value;
    }

    return 'failed';
  }
}
