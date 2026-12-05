import { ApplicationError } from '../../../common/application-error';
import { RECOMMENDATION_UNLOCK_CREDIT_COST } from '../../credits/domain/credit-pricing';
import type { RecommendationSession } from './recommendation.entity';

export const INITIAL_RESULT_COUNT = 3;
export const RECOMMENDATION_UNLOCK_REASON = 'recommendation_unlock';

export function requireUnlockableResults(session: RecommendationSession): void {
  if (!session.offersExtraResults || session.status !== 'success' ||
    session.results.length <= INITIAL_RESULT_COUNT) {
    throw new ApplicationError('NO_EXTRA_RECOMMENDATIONS', '추가로 볼 수 있는 추천이 없어요.', 409);
  }
}

export function publicRecommendationSession(session: RecommendationSession) {
  const { offersExtraResults, extraResultsUnlockedAt, results, ...publicSession } = session;
  const available = offersExtraResults && session.status === 'success' &&
    results.length > INITIAL_RESULT_COUNT;
  const visible = available && !extraResultsUnlockedAt ? results.slice(0, INITIAL_RESULT_COUNT) : results;
  return {
    ...publicSession,
    results: visible.map(({ eventSnapshot, ...result }) => result),
    ...(offersExtraResults && { eventSnapshots: visible.flatMap(result => result.eventSnapshot ? [result.eventSnapshot] : []) }),
    ...(available && {
      extraResults: {
        count: results.length - INITIAL_RESULT_COUNT,
        cost: RECOMMENDATION_UNLOCK_CREDIT_COST,
        unlocked: Boolean(extraResultsUnlockedAt),
      },
    }),
  };
}
