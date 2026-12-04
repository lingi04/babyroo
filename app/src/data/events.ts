export type ReservationStatus = 'unknown' | 'available' | 'limited' | 'closed';

export type BabyrooEvent = {
  id: string;
  csvSequence: number;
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

export function seoulCalendarDate(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Seoul', calendar: 'gregory', numberingSystem: 'latn',
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type)?.value).join('-');
}

export function matchesEventAge(event: BabyrooEvent, ageMonths: number, birthDate?: string, day = seoulCalendarDate()): boolean {
  if ((event.ageMinMonths != null && ageMonths < event.ageMinMonths) ||
      (event.ageMaxMonths != null && ageMonths > event.ageMaxMonths)) return false;
  const basis = event.ageYearBasis;
  if (!basis || basis === 'unspecified' || (basis !== 'international' && !birthDate)) return true;
  const years = basis === 'international' ? Math.floor(ageMonths / 12) :
    Number(day.slice(0, 4)) - Number(birthDate!.slice(0, 4)) + Number(basis === 'korean_counting');
  return (event.ageYearMin == null || years >= event.ageYearMin) &&
    (event.ageYearMax == null || years <= event.ageYearMax);
}
