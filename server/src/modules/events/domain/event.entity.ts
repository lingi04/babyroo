export type ReservationStatus = 'unknown' | 'available' | 'limited' | 'closed';
export type PublicationStatus = 'draft' | 'published' | 'hidden' | 'archived';

export type BabyrooEvent = {
  id: string;
  csvSequence?: number;
  title: string;
  venueName: string;
  venueDetail?: string;
  address?: string;
  operatingHoursText?: string;
  strollerDetails?: string;
  nursingRoomDetails?: string;
  parkingDetails?: string;
  strollerFriendly?: boolean;
  nursingRoom?: boolean;
  parking?: boolean;
  visitNotes?: string[];
  visitPolicy?: unknown;
  imageUrl?: string;
  locality: string;
  region: string;
  category: string;
  source: string;
  startsAt: string;
  endsAt: string;
  ageMinMonths?: number;
  ageMaxMonths?: number;
  ageYearMin?: number;
  ageYearMax?: number;
  ageYearBasis?: 'international' | 'korean_counting' | 'calendar_year' | 'unspecified' | null;
  elemGradeMin?: number;
  elemGradeMax?: number;
  indoor?: boolean;
  priceText?: string;
  priceType: 'free' | 'paid' | 'unknown';
  reservationRequired?: boolean;
  reservationStatus: ReservationStatus;
  publicationStatus?: PublicationStatus;
  guardianRequired?: boolean;
  tags: string[];
  summary: string;
  sourceUrl: string;
  crowdingArea?: { id: string; name: string; revision: string };
};

export type EventListQuery = {
  q?: string;
  region?: string;
  locality?: string;
  startsBefore?: string;
  endsAfter?: string;
  childAgeMonths?: string;
  childBirthDate?: string;
  eligibilityVersion?: string;
  priceType?: BabyrooEvent['priceType'];
  indoor?: string;
  reservationRequired?: string;
  reservationStatus?: ReservationStatus;
  category?: string;
  eventType?: string;
  limit?: string;
  offset?: string;
};

export type EventListResult = {
  count: number;
  events: BabyrooEvent[];
};

export type EventCountResult = {
  count: number;
};

/** Convert inclusive completed-year limits to inclusive completed-month bounds for matching. */
export function eventAgeBounds(event: BabyrooEvent): { min?: number; max?: number } {
  const lower = [event.ageMinMonths, event.ageYearBasis !== 'international' || event.ageYearMin == null ? undefined : event.ageYearMin * 12]
    .filter((bound): bound is number => bound != null);
  const upper = [event.ageMaxMonths, event.ageYearBasis !== 'international' || event.ageYearMax == null ? undefined : event.ageYearMax * 12 + 11]
    .filter((bound): bound is number => bound != null);
  return { min: lower.length ? Math.max(...lower) : undefined,
    max: upper.length ? Math.min(...upper) : undefined };
}
