import type { BabyrooEvent } from '../../events/domain/event.entity';
import { Child } from '../../users/domain/user.entity';

export const RECOMMENDATION_INTERESTS = [
  'interest_transport',
  'interest_animals',
  'interest_water',
  'interest_music',
  'interest_any',
] as const;

export type VisitDateRange = { start: string; end: string };
export type DepartureArea = { region: string; locality?: string };

export type RecommendationPreferences = Partial<{
  interest: (typeof RECOMMENDATION_INTERESTS)[number];
  startRegion: 'seoul' | 'gyeonggi' | 'other';
  departureAddress: string;
  departureArea: DepartureArea;
  resolvedVisitRange: VisitDateRange;
  visitWindow: 'soon' | 'this_weekend' | 'next_week' | 'flexible';
  weatherPlan: 'outdoor_if_suitable' | 'prefer_indoor' | 'prefer_outdoor';
  mobility: 'car' | 'transit' | 'nearby';
  vibe: 'quiet' | 'lively' | 'any';
  price: 'free' | 'low' | 'any';
  reservation: 'no_reservation' | 'reservation_ok' | 'any';
  duration: 'short' | 'any';
  place: 'indoor' | 'outdoor' | 'any';
  activity: 'experience' | 'exhibition' | 'any';
}>;

export type RecommendationAnswerMap = Record<string, string>;

export type RecommendationResult = {
  eventId: string;
  reasons: string[];
  caution?: string;
  eventSnapshot?: BabyrooEvent;
};

export type RecommendationSessionError = {
  code: 'timeout' | 'llm_unavailable' | 'insufficient_credits' | 'no_results' | 'unknown';
  message: string;
  retryable: boolean;
};

export type RecommendationSession = {
  id: string;
  userId: string;
  selectedChildIds: string[];
  selectedChildrenSnapshot: Child[];
  answers: RecommendationAnswerMap;
  preferences: RecommendationPreferences;
  results: RecommendationResult[];
  offersExtraResults?: boolean;
  extraResultsUnlockedAt?: string;
  expectedCost?: number;
  requestKey?: string;
  requestHash?: string;
  claimDay?: string;
  creditCost: number;
  status: 'running' | 'success' | 'failed' | 'timeout';
  error?: RecommendationSessionError;
  createdAt: string;
};

export type CreateRecommendationSessionInput = {
  expectedCost?: number;
  requestKey?: string;
  selectedChildIds?: string[];
  selectedChildren?: Child[];
  answers?: RecommendationAnswerMap;
  preferences?: RecommendationPreferences;
};
