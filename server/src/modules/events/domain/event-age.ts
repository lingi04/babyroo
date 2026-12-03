import { BabyrooEvent, eventAgeBounds } from './event.entity';
import { completedMonths } from '../../recommendations/domain/recommendation-dates';

export function hasYearBounds(event: BabyrooEvent): boolean {
  return event.ageYearMin != null || event.ageYearMax != null;
}

export function hasNumericAge(event: BabyrooEvent): boolean {
  return hasYearBounds(event) || event.ageMinMonths != null || event.ageMaxMonths != null;
}

export function ageEligibility(
  event: BabyrooEvent, ageMonths: number, birthDate?: string, day?: string,
): 'match' | 'mismatch' | 'unknown' {
  const { min, max } = eventAgeBounds(event);
  if ((min != null && ageMonths < min) || (max != null && ageMonths > max)) return 'mismatch';
  if (!hasYearBounds(event) || event.ageYearBasis === 'international') return 'match';
  if (!birthDate || !day || !event.ageYearBasis || event.ageYearBasis === 'unspecified') return 'unknown';
  const age = Number(day.slice(0, 4)) - Number(birthDate.slice(0, 4)) +
    Number(event.ageYearBasis === 'korean_counting');
  if ((event.ageYearMin != null && age < event.ageYearMin) ||
      (event.ageYearMax != null && age > event.ageYearMax)) return 'mismatch';
  return 'match';
}

export function ageEligibilityOn(event: BabyrooEvent, birthDate: string, day: string) {
  return ageEligibility(event, completedMonths(birthDate, day), birthDate, day);
}
