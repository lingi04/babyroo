import { BabyrooEvent, seoulCalendarDate } from './events';

const bookingLabels = {
  required: '사전 예약 필수',
  recommended: '사전 예약 권장',
  capacity_walk_in: '잔여석에 한해 현장 입장',
  separate_admission: '별도 입장 조건 적용',
};

function record(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function nonnegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

export function visitInformation(event: BabyrooEvent, today = seoulCalendarDate()) {
  const raw = record(event.visitPolicy);
  const policy = raw?.version === 1 ? raw : undefined;
  const target = record(policy?.targetAgeYears);
  const min = target?.min;
  const max = target?.max;
  const birthYear = record(policy?.admission)?.birthYearMax;
  const booking = policy?.booking;
  const closures = Array.isArray(policy?.closedDates) ? policy.closedDates : [];
  const confirmations = Array.isArray(policy?.confirmationRequired) ? policy.confirmationRequired : [];
  const notes = Array.isArray(event.visitNotes) ? event.visitNotes : [];
  return {
    recommendedAge: nonnegativeInteger(min) && nonnegativeInteger(max) && min <= max
      ? (min === max ? `${min}세` : `${min}~${max}세`)
      : undefined,
    admission: nonnegativeInteger(birthYear) && birthYear > 0 && birthYear < 10000
      ? `${birthYear}년생 또는 그 이전 출생`
      : undefined,
    booking: typeof booking === 'string' && Object.prototype.hasOwnProperty.call(bookingLabels, booking)
      ? bookingLabels[booking as keyof typeof bookingLabels]
      : undefined,
    guardian: typeof policy?.guardianRequired === 'boolean'
      ? policy.guardianRequired
      : event.guardianRequired === true,
    reminders: [...new Set([
      ...closures.filter(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) &&
        d >= today && new Date(d).toJSON()?.slice(0, 10) === d).sort().map(d => `${d} 휴무`),
      ...confirmations,
      ...notes,
    ].flatMap(line => typeof line === 'string' && line.trim() ? [line.trim()] : []))],
  };
}

export function eventAmenities(event: BabyrooEvent) {
  return [
    { icon: 'stroller', label: '유모차', available: event.strollerFriendly,
      detail: event.strollerDetails, yes: '가능', no: '불가' },
    { icon: 'nursing', label: '수유실', available: event.nursingRoom,
      detail: event.nursingRoomDetails, yes: '있음', no: '없음' },
    { icon: 'parking', label: '주차', available: event.parking,
      detail: event.parkingDetails, yes: '가능', no: '불가' },
  ] as const;
}
