import {
  CreateRecommendationSessionInput,
  RecommendationSession,
} from '../../../domain/recommendation.entity';

export const CREATE_RECOMMENDATION_SESSION_USE_CASE = Symbol(
  'CREATE_RECOMMENDATION_SESSION_USE_CASE',
);

export interface CreateRecommendationSessionUseCase {
  pricing(userId: string): Promise<{
    available: number;
    expectedCost: number;
    pendingSessionId: string | null;
    nextResetAt: string;
  }>;
  createSession(
    userId: string,
    input: CreateRecommendationSessionInput,
  ): Promise<RecommendationSession>;
}
