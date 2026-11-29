import { isValidVisitPolicy } from '../../../common/visit-policy-validation';

export type VisitPolicy = {
  version: 1;
  admission?: { birthYearMax: number };
  targetAgeYears?: { min: number; max: number };
  booking?: 'required' | 'recommended' | 'capacity_walk_in' | 'separate_admission';
  guardianRequired?: boolean;
  confirmationRequired?: string[];
  requiresReview?: boolean;
  closedDates?: string[];
};

/** Invalid stored conditions must never silently become unrestricted admission. */
export function parseVisitPolicy(value: unknown): VisitPolicy | undefined {
  if (value === null || value === undefined) return undefined;
  if (!isValidVisitPolicy(value)) return { version: 1, requiresReview: true,
    confirmationRequired: ['방문 조건 정보를 운영자에게 확인해 주세요.'] };
  return value as VisitPolicy;
}

export function visitCautions(policy?: VisitPolicy): string[] {
  if (!policy) return [];
  const cautions = [...(policy.confirmationRequired ?? [])];
  if (policy.closedDates?.length) cautions.push(`${policy.closedDates.join(', ')} 휴관일에는 방문할 수 없어요.`);
  if (policy.targetAgeYears) cautions.push(`${policy.targetAgeYears.min}~${policy.targetAgeYears.max}세 중심의 전시이며 입장 연령 제한은 아니에요.`);
  if (policy.guardianRequired) cautions.push('어린이는 성인 보호자와 함께 방문해야 해요.');
  if (policy.booking === 'required') cautions.push('인원별 사전예약과 원하는 회차의 잔여석을 확인해 주세요.');
  if (policy.booking === 'recommended' || policy.booking === 'capacity_walk_in')
    cautions.push('예약을 권장하며, 현장 입장은 잔여석이 있을 때만 가능해요.');
  if (policy.booking === 'separate_admission') cautions.push('프로그램 예약과 별도로 시설 입장 조건을 확인해 주세요.');
  return cautions;
}

export function evaluateVisitPolicy(policy: VisitPolicy | undefined, birthDates: string[]) {
  const cautions = visitCautions(policy);
  if (policy?.requiresReview) return { status: 'needs_confirmation' as const, blocked: true, cautions };
  if (policy?.admission && birthDates.some(date => /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      Number(date.slice(0, 4)) > policy.admission!.birthYearMax))
    return { status: 'ineligible' as const, blocked: true, cautions };
  return { status: policy?.admission && birthDates.length > 0 ? 'eligible' as const : 'needs_confirmation' as const,
    blocked: false, cautions };
}
