import { requireUnlockableResults } from '../../domain/recommendation-unlock';
import { GetCreditBalanceUseCase } from '../../../credits/application/ports/in/get-credit-balance.use-case';
import { createHash } from 'node:crypto';
import { ApplicationError } from '../../../../common/application-error';
import { RECOMMENDATION_CREDIT_COST } from '../../../credits/domain/credit-pricing';
import { addDays } from '../../domain/recommendation-dates';
import { hasSchoolInput, validatedSchool } from '../../../users/domain/child-school';
import { NotFoundError } from '../../../../common/application-error';
import { debugLog } from '../../../../common/debug-log';
import { createId } from '../../../../common/id';
import {
  GET_CURRENT_USER_USE_CASE,
  GetCurrentUserUseCase,
} from '../../../users/application/ports/in/get-current-user.use-case';
import { CheckRecommendationCreditUseCase } from '../../../credits/application/ports/in/check-recommendation-credit.use-case';
import {
  CreateRecommendationSessionInput,
  RECOMMENDATION_INTERESTS,
  RecommendationSession,
} from '../../domain/recommendation.entity';
import { resolveVisitDateRange, seoulDate } from '../../domain/recommendation-dates';
import { departureArea } from '../../domain/recommendation-departure';
import { CreateRecommendationSessionUseCase } from '../ports/in/create-recommendation-session.use-case';
import { GetRecommendationSessionUseCase } from '../ports/in/get-recommendation-session.use-case';
import { ListRecommendationSessionsUseCase } from '../ports/in/list-recommendation-sessions.use-case';
import {
  RECOMMENDATION_SESSION_REPOSITORY_PORT,
  RecommendationSessionRepositoryPort,
} from '../ports/out/recommendation-session-repository.port';
import { RecommendationJobDispatcherPort } from '../ports/out/recommendation-job-dispatcher.port';

export class RecommendationSessionService
  implements
    CreateRecommendationSessionUseCase,
    ListRecommendationSessionsUseCase,
    GetRecommendationSessionUseCase
{
  constructor(
    private readonly sessions: RecommendationSessionRepositoryPort,
    private readonly getCurrentUserUseCase: GetCurrentUserUseCase,
    private readonly checkRecommendationCreditUseCase: CheckRecommendationCreditUseCase,
    private readonly recommendationJobDispatcher: RecommendationJobDispatcherPort,
    private readonly balances: GetCreditBalanceUseCase,
  ) {}

  async pricing(userId: string) {
    await this.releaseExpired(userId);
    this.requireDailyPricing();
    const balance = await this.balances.getBalance(userId);
    const day = seoulDate(new Date().toISOString());
    const claim = await this.sessions.claim(userId, day);
    return {
      available: balance.available,
      expectedCost: claim ? RECOMMENDATION_CREDIT_COST : 0,
      pendingSessionId: claim?.status === 'running' ? claim.id : null,
      nextResetAt: new Date(addDays(day, 1) + 'T00:00:00+09:00').toISOString(),
    };
  }

  private requireDailyPricing() {
    if (process.env.DAILY_RECOMMENDATION_ENABLED === 'false') {
      throw new ApplicationError(
        'DAILY_PRICING_DISABLED',
        '추천 이용 조건을 잠시 확인할 수 없어요.',
        503,
      );
    }
  }

  private async releaseExpired(userId: string) {
    const expired = await this.sessions.expired(userId, new Date(Date.now() - 5 * 60_000));
    for (const session of expired) {
      await this.sessions.update(
        {
          ...session,
          status: 'timeout',
          results: [],
          creditCost: 0,
          error: {
            code: 'timeout',
            retryable: true,
            message: 'Recommendation expired.',
          },
        },
        async () => {},
      );
    }
    const pending = await this.sessions.undispatched(userId, new Date(Date.now() - 30_000));
    for (const session of pending) {
      await this.recommendationJobDispatcher.dispatch({
        userId,
        sessionId: session.id,
      });
    }
  }

  async createSession(
    userId: string,
    input: CreateRecommendationSessionInput,
  ): Promise<RecommendationSession> {
    const createdAt = new Date().toISOString();
    debugLog('recommendations.create.start', {
      userId,
      selectedChildIdCount: input.selectedChildIds?.length,
      selectedChildSnapshotCount: input.selectedChildren?.length,
      answerCount: input.answers ? Object.keys(input.answers).length : 0,
    });
    const quoted = input.expectedCost !== undefined || input.requestKey !== undefined;
    if (quoted) {
      if (
        ![0, RECOMMENDATION_CREDIT_COST].includes(input.expectedCost as number) ||
        typeof input.requestKey !== 'string' ||
        !/^[a-zA-Z0-9_-]{1,128}$/.test(input.requestKey)
      ) {
        throw new ApplicationError('INVALID_QUOTE', 'Invalid recommendation quote', 400);
      }
      this.requireDailyPricing();
      await this.releaseExpired(userId);
      if (input.expectedCost) await this.balances.getBalance(userId);
    } else {
      await this.checkRecommendationCreditUseCase.checkRecommendationCredit(userId);
    }
    const user = await this.getCurrentUserUseCase.getRequiredUser(userId);
    const selectedChildIds =
      input.selectedChildIds && input.selectedChildIds.length > 0
        ? input.selectedChildIds
        : input.selectedChildren && input.selectedChildren.length > 0
        ? input.selectedChildren.map((child) => child.id)
        : user.activeChildIds.length > 0
        ? user.activeChildIds
        : user.children.map((child) => child.id);
    const selectedChildren =
      input.selectedChildren && input.selectedChildren.length > 0
        ? input.selectedChildren
        : user.children.filter((child) => selectedChildIds.includes(child.id));
    const {
      interest,
      departureArea: submittedArea,
      resolvedVisitRange: _submittedRange,
      ...preferences
    } = input.preferences ?? {};
    const area = departureArea(submittedArea?.region, submittedArea?.locality);
    const resolvedVisitRange = resolveVisitDateRange(preferences.visitWindow, seoulDate(createdAt));
    const uniqueIds = [...new Set(selectedChildIds)];
    const savedChildren = new Map(user.children.map((child) => [child.id, child]));
    const childrenById = new Map(
      selectedChildren.map((child) => {
        const saved = savedChildren.get(child.id);
        const school = hasSchoolInput(child)
          ? validatedSchool(child)
          : {
              schoolStatus: saved?.schoolStatus,
              elemGrade: saved?.elemGrade,
              schoolYear: saved?.schoolYear,
            };
        return [child.id, { ...child, ...school }];
      }),
    );
    const session: RecommendationSession = {
      ...(quoted && {
        expectedCost: input.expectedCost,
        requestKey: input.requestKey,
        requestHash: createHash('sha256')
          .update(
            JSON.stringify(input, (_key, value) =>
              value && typeof value === 'object' && !Array.isArray(value)
                ? Object.fromEntries(
                    Object.keys(value)
                      .sort()
                      .map((key) => [key, value[key]]),
                  )
                : value,
            ),
          )
          .digest('hex'),
        claimDay: input.expectedCost === 0 ? seoulDate(createdAt) : undefined,
      }),
      id: createId('rec'),
      userId,
      selectedChildIds: uniqueIds,
      selectedChildrenSnapshot: uniqueIds.flatMap((id) => {
        const child = childrenById.get(id);
        return child ? [child] : [];
      }),
      answers: input.answers ?? {},
      preferences: {
        ...preferences,
        ...(resolvedVisitRange ? { resolvedVisitRange } : {}),
        ...(area ? { departureArea: area } : {}),
        ...(interest && RECOMMENDATION_INTERESTS.includes(interest) ? { interest } : {}),
      },
      results: [],
      offersExtraResults: true,
      creditCost: 0,
      status: 'running',
      createdAt,
    };

    const createdSession = await this.sessions.create(session);
    if (createdSession.status !== 'running') return createdSession;
    await this.recommendationJobDispatcher.dispatch({
      userId,
      sessionId: createdSession.id,
    });
    debugLog('recommendations.create.success', {
      userId,
      sessionId: createdSession.id,
      status: createdSession.status,
      resultCount: createdSession.results.length,
    });
    return createdSession;
  }

  async unlock(userId: string, sessionId: string): Promise<RecommendationSession> {
    const session = await this.getSession(userId, sessionId);
    requireUnlockableResults(session);
    if (session.extraResultsUnlockedAt) return session;
    await this.balances.getBalance(userId);
    return this.sessions.unlock(userId, sessionId);
  }

  async listSessions(userId: string): Promise<RecommendationSession[]> {
    debugLog('recommendations.list.start', { userId });
    await this.releaseExpired(userId);
    return this.sessions.listByUser(userId);
  }

  async getSession(userId: string, sessionId: string): Promise<RecommendationSession> {
    debugLog('recommendations.get.start', { userId, sessionId });
    await this.releaseExpired(userId);
    const session = await this.sessions.findById(userId, sessionId);
    if (!session) {
      debugLog('recommendations.get.notFound', { userId, sessionId });
      throw new NotFoundError('Recommendation session not found');
    }
    debugLog('recommendations.get.success', { userId, sessionId });
    return session;
  }
}
