import { RecommendationSession } from '../../../domain/recommendation.entity';

export const RECOMMENDATION_SESSION_REPOSITORY_PORT = Symbol(
  'RECOMMENDATION_SESSION_REPOSITORY_PORT',
);

export interface RecommendationSessionRepositoryPort {
  claim(userId: string, day: string): Promise<{ id: string; status: string } | null>;
  undispatched(userId: string, before: Date): Promise<{ id: string }[]>;
  start(userId: string, id: string): Promise<boolean>;
  expired(userId: string, before: Date): Promise<RecommendationSession[]>;
  create(session: RecommendationSession): Promise<RecommendationSession>;
  update(
    session: RecommendationSession,
    debitInMemory: () => Promise<void>,
  ): Promise<RecommendationSession | null>;
  unlock(userId: string, sessionId: string): Promise<RecommendationSession>;
  listByUser(userId: string): Promise<RecommendationSession[]>;
  findById(userId: string, sessionId: string): Promise<RecommendationSession | null>;
}
