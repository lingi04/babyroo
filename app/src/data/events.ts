export type ReservationStatus = 'unknown' | 'available' | 'limited' | 'closed';

export type BabyrooEvent = {
  id: string;
  csvSequence: number;
  title: string;
  venueName: string;
  venueDetail?: string;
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
  elemGradeMin?: number;
  elemGradeMax?: number;
  indoor?: boolean;
  priceText?: string;
  priceType: 'free' | 'paid' | 'unknown';
  reservationRequired?: boolean;
  reservationStatus: ReservationStatus;
  guardianRequired?: boolean;
  tags: string[];
  summary: string;
  sourceUrl: string;
  crowdingArea?: { id: string; name: string; revision: string };
};

const eventsByCsvOrder: BabyrooEvent[] = [];

export const eventsNewestFirst = [...eventsByCsvOrder].reverse();

export function hasElementaryGradeRequirement(event: BabyrooEvent): boolean {
  return event.elemGradeMin != null || event.elemGradeMax != null;
}

export function matchesEventAge(event: BabyrooEvent, ageMonths: number): boolean {
  const years = Math.floor(ageMonths / 12);
  return (event.ageMinMonths == null || ageMonths >= event.ageMinMonths) &&
    (event.ageMaxMonths == null || ageMonths <= event.ageMaxMonths) &&
    (event.ageYearMin == null || years >= event.ageYearMin) &&
    (event.ageYearMax == null || years <= event.ageYearMax);
}
