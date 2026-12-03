import { ageEligibilityOn, hasNumericAge, hasYearBounds } from '../../events/domain/event-age';
import { eventAgeBounds, type BabyrooEvent } from '../../events/domain/event.entity';
import type { Child } from '../../users/domain/user.entity';
import type { RecommendationEngineInput } from '../application/ports/out/recommendation-engine.port';
import { addDays, ageThresholdDate, completedMonths, isDateOnly, resolveVisitDateRange, seoulDate } from './recommendation-dates';
import type { RecommendationResult, VisitDateRange } from './recommendation.entity';
import { listedClosedWeekdays, recommendationEventFacts } from './recommendation-event-facts';

export const SHARED_RESULT_LIMIT = 3;

const categories = new Set(['performance', 'experience', 'play_space', 'exhibition']);

type Attendance = {
  start: string;
  end: string;
  ageLimited: boolean;
  unknownAge?: boolean;
  unknownGrade?: boolean;
};

type SelectedChild = { label: string; child: Child };
type RankedEvent = {
  event: BabyrooEvent;
  facts: ReturnType<typeof recommendationEventFacts>;
  closedWeekdays: Set<number>;
};
export type RecommendationOption = {
  ranked: RankedEvent;
  children: SelectedChild[];
  attendance: Attendance;
};
type RecommendationPlan = {
  mode: 'shared' | 'individual';
  groups: Map<string, RecommendationOption[]>;
  today: string;
};
export type RecommendationPick = { option: RecommendationOption; fact?: string };

export class RuleBasedRecommender {
  recommend(input: RecommendationEngineInput): RecommendationResult[] {
    const plan = rankRecommendations(input);
    return renderRecommendationResults(deterministicPicks(plan));
  }
}

export function rankRecommendations(input: RecommendationEngineInput): RecommendationPlan {
  const { events, children, preferences, requestedAt } = input;
  const today = seoulDate(requestedAt);
  const visit = preferences.resolvedVisitRange ?? resolveVisitDateRange(preferences.visitWindow, today);
  const requestedStart = visit?.start ?? today;
  const ids = [...new Set(input.selectedChildIds ?? children.map(child => child.id))];
  const snapshot = new Map(children.map(child => [child.id, child]));
  const selected = ids.flatMap((id, index) => {
    const child = snapshot.get(id);
    return child && isDateOnly(child.birthDate) && child.birthDate <= today
      ? [{ label: 'child-' + (index + 1), child }]
      : [];
  });
  const region = preferences.startRegion === 'seoul' ? '서울'
    : preferences.startRegion === 'gyeonggi' ? '경기' : undefined;
  const shared: RecommendationOption[] = [];
  const individual = new Map(selected.map(({ label }) => [label, [] as RecommendationOption[]]));

  for (const event of events) {
    if (!categories.has(event.category) || event.reservationStatus === 'closed' ||
        (region && event.region !== region) ||
        (event.publicationStatus && event.publicationStatus !== 'published')) continue;
    if (!isDateOnly(event.startsAt) || !isDateOnly(event.endsAt)) continue;
    const start = event.startsAt > requestedStart ? event.startsAt : requestedStart;
    const end = visit && visit.end < event.endsAt ? visit.end : event.endsAt;
    if (start > end) continue;

    const closedWeekdays = listedClosedWeekdays(event);
    const calendar = openInterval({ start, end }, closedWeekdays);
    if (!calendar) continue;
    const ranked = { event, facts: recommendationEventFacts(event, preferences), closedWeekdays };
    if (ids.length === 0) {
      shared.push({ ranked, children: [], attendance: { ...calendar, ageLimited: false } });
      continue;
    }

    const eligible = selected.map(child => ({
      child,
      intervals: attendanceIntervals(event, child.child, calendar, closedWeekdays),
    })).filter(({ intervals }) => intervals.length);
    if (eligible.length === ids.length) {
      const common = eligible.reduce<Attendance[]>((ranges, { intervals }) =>
        ranges.flatMap(left => intervals.flatMap(right => {
          const start = left.start > right.start ? left.start : right.start;
          const end = left.end < right.end ? left.end : right.end;
          const open = openInterval({ start, end }, closedWeekdays);
          return open ? [{
            ...open,
            ageLimited: open.start !== calendar.start || open.end !== calendar.end,
            unknownAge: left.unknownAge || right.unknownAge,
            unknownGrade: left.unknownGrade || right.unknownGrade,
          }] : [];
        })), [{ ...calendar, ageLimited: false }]);
      if (common.length) {
        shared.push({ ranked, children: selected, attendance: common[0] });
        continue;
      }
    }
    for (const { child, intervals } of eligible) {
      individual.get(child.label)!.push({ ranked, children: [child], attendance: intervals[0] });
    }
  }

  if (shared.length > 0 || ids.length === 0) {
    return { mode: 'shared', groups: new Map([['all', shared.sort(compareOptions)]]), today };
  }
  for (const [label, options] of individual) {
    if (options.length === 0) individual.delete(label);
    else options.sort(compareOptions);
  }
  return { mode: 'individual', groups: individual, today };
}

function openInterval(
  { start, end }: VisitDateRange,
  closedWeekdays: Set<number>,
): VisitDateRange | undefined {
  if (closedWeekdays.size === 7) return undefined;
  while (start <= end && closedWeekdays.has(new Date(start).getUTCDay())) start = addDays(start, 1);
  while (start <= end && closedWeekdays.has(new Date(end).getUTCDay())) end = addDays(end, -1);
  return start <= end ? { start, end } : undefined;
}

function attendanceIntervals(
  event: BabyrooEvent, child: Child, calendar: VisitDateRange, closedWeekdays: Set<number>,
): Attendance[] {
  const hasGrade = event.elemGradeMin != null || event.elemGradeMax != null;
  if (!hasNumericAge(event) && !hasGrade) return [];
  const { min, max } = eventAgeBounds(event);
  if (min != null && max != null && min > max) return [];
  const boundaries = new Set([calendar.start]);
  const addBoundary = (day: string) => {
    if (day > calendar.start && day <= calendar.end) boundaries.add(day);
  };
  const span = completedMonths(child.birthDate, calendar.end);
  for (const limit of [min, max == null ? undefined : max + 1]) {
    if (limit != null && limit <= span) addBoundary(ageThresholdDate(child.birthDate, limit));
  }
  if (event.ageYearBasis === 'calendar_year' || event.ageYearBasis === 'korean_counting') {
    const origin = Number(child.birthDate.slice(0, 4)) - Number(event.ageYearBasis === 'korean_counting');
    for (const limit of [event.ageYearMin, event.ageYearMax == null ? undefined : event.ageYearMax + 1]) {
      if (limit != null && origin + limit <= 9999) addBoundary(String(origin + limit).padStart(4, '0') + '-01-01');
    }
  }
  const schoolStart = child.schoolYear == null ? undefined : String(child.schoolYear) + '-03-01';
  const schoolEnd = child.schoolYear == null ? undefined : String(child.schoolYear + 1) + '-03-01';
  if (hasGrade && schoolStart && schoolEnd) {
    addBoundary(schoolStart);
    addBoundary(schoolEnd);
  }
  const starts = [...boundaries].sort();
  return starts.flatMap((start, index) => {
    const age = ageEligibilityOn(event, child.birthDate, start);
    if (age === 'mismatch') return [];
    const schoolKnown = hasGrade && schoolStart != null && schoolEnd != null &&
      start >= schoolStart && start < schoolEnd;
    const knownGrade = schoolKnown && child.schoolStatus === 'elementary' ? child.elemGrade : null;
    if ((schoolKnown && (child.schoolStatus === 'pre_elementary' || child.schoolStatus === 'post_elementary')) ||
        (knownGrade != null && (knownGrade < (event.elemGradeMin ?? 1) || knownGrade > (event.elemGradeMax ?? 6)))) {
      return [];
    }
    const end = index + 1 < starts.length ? addDays(starts[index + 1], -1) : calendar.end;
    const open = openInterval({ start, end }, closedWeekdays);
    return open ? [{
      ...open, ageLimited: open.start !== calendar.start || open.end !== calendar.end,
      unknownAge: age === 'unknown', unknownGrade: hasGrade && knownGrade == null,
    }] : [];
  });
}

function compareOptions(a: RecommendationOption, b: RecommendationOption) {
  const left = a.ranked.facts;
  const right = b.ranked.facts;
  return right.practical - left.practical || right.interest - left.interest ||
    right.activity - left.activity || (b.ranked.event.csvSequence ?? 0) - (a.ranked.event.csvSequence ?? 0);
}

export function deterministicPicks(plan: RecommendationPlan): RecommendationPick[] {
  return Array.from(plan.groups.values()).flatMap(options =>
    options.slice(0, plan.mode === 'shared' ? SHARED_RESULT_LIMIT : 1).map(option => ({ option })),
  );
}

// Booking availability can change, so it is not a default benefit.
const reasonFactPriority = ['district', 'interest', 'duration', 'free', 'noReservation', 'activity', 'place'];

export function renderRecommendationResults(picks: RecommendationPick[]): RecommendationResult[] {
  const byEvent = new Map<string, RecommendationPick[]>();
  for (const pick of picks) {
    const id = pick.option.ranked.event.id;
    const group = byEvent.get(id) ?? [];
    group.push(pick);
    byEvent.set(id, group);
  }

  return Array.from(byEvent, ([eventId, group]) => {
    const { event, facts, closedWeekdays } = group[0].option.ranked;
    const attendanceReasons = group.flatMap(({ option }) => attendanceReason(option));
    const selectedFact = group.find(({ fact }) => fact && fact !== 'published' && fact !== 'place' &&
      Object.hasOwn(facts.facts, fact))?.fact;
    const reasonFact = selectedFact ?? reasonFactPriority.find(key => Object.hasOwn(facts.facts, key));
    const reasons = Array.from(new Set(attendanceReasons));
    if (reasonFact) reasons.unshift(facts.facts[reasonFact]);
    if (reasons.length === 0) reasons.push(facts.facts.published);

    const cautions = [];
    if (group.some(({ option }) => option.attendance.unknownGrade || option.children.length === 0) &&
        (event.elemGradeMin != null || event.elemGradeMax != null)) {
      const min = event.elemGradeMin ?? 1;
      const max = event.elemGradeMax ?? 6;
      const grade = min === 1 && max === 6 ? '초등학생' :
        min === max ? `초등학교 ${min}학년` : `초등학교 ${min}~${max}학년`;
      cautions.push(`${grade} 대상이에요. 참여 학년을 확인해 주세요.`);
    }
    if (hasYearBounds(event) && (!event.ageYearBasis || event.ageYearBasis === 'unspecified')) {
      cautions.push('나이 기준 확인 필요. 신청 전 주최 측에 참여 가능 여부를 확인해 주세요.');
    }
    if (attendanceReasons.length === 0 && cautions.length === 0) cautions.push('아이의 참여 가능 연령을 확인해 주세요.');
    if (closedWeekdays.size > 0) {
      const days = [...closedWeekdays].map(day => ['일', '월', '화', '수', '목', '금', '토'][day] + '요일');
      cautions.push('매주 ' + days.join(', ') + '은 운영하지 않는다고 안내돼 있어요.');
    }
    if (event.reservationStatus === 'unknown' && event.reservationRequired !== false) {
      cautions.push('원문에서 예약 가능 여부를 확인해 주세요.');
    }
    return { eventId, reasons, caution: cautions.join(' ') || undefined };
  });
}

function attendanceReason({ attendance, children, ranked }: RecommendationOption): string[] {
  if (children.length === 0) return [];
  const { start, end, ageLimited } = attendance;
  const dates = start === end ? koreanDate(start) : koreanDate(start) + '~' + koreanDate(end);
  if (attendance.unknownAge || attendance.unknownGrade) {
    return ageLimited ? [`참여 조건을 확인한 뒤 ${dates}에 방문해 보세요.`] : [];
  }
  const namesAndAges = children.map(({ child }) =>
    child.nickname + '(' + completedMonths(child.birthDate, start) + '개월)',
  );
  const eligibleChildren = namesAndAges.join(', ') + (children.length > 1 ? ' 모두' : '도');
  const visit = koreanDate(start) + ' 기준으로 ' + eligibleChildren +
    (hasNumericAge(ranked.event) ? ' 연령 조건을 충족해요.' : ' 학년 조건을 충족해요.');
  if (!ageLimited) return [visit];
  return [visit + ' 연령 기준으로 가능한 날짜는 ' + dates + '이에요.'];
}

function koreanDate(day: string): string {
  const [, month, date] = day.split('-').map(Number);
  return month + '월 ' + date + '일';
}
