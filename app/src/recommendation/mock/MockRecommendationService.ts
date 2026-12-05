import { type BabyrooEvent, hasElementaryGradeRequirement, matchesEventAge, seoulCalendarDate } from '../../data/events';
import { schoolYearForDate, type Child } from '../../data/user';
import { buildRecommendationPrompt } from './recommendationPrompt';
import {
  defaultCandidateFilterPolicy,
  defaultRecommendationPolicy,
} from './recommendationPolicy';
import type { RecommendationService } from '../RecommendationService';
import { recommendationVisitRange } from '../visitDates';
import { parseRecommendationResponse } from './recommendationValidation';
import type {
  Candidate,
  CandidateFilterPolicy,
  Preferences,
  RecommendationChildContext,
  RecommendationErrorCode,
  RecommendationLocalContext,
  RecommendationPolicy,
  RecommendationRequest,
  RecommendationResponse,
  RecommendationResult,
} from '../types';

export type MockRecommendationServiceOptions = {
  delayMs?: number;
  forceErrorCode?: RecommendationErrorCode;
  getLocalContext: () => RecommendationLocalContext;
  candidateFilterPolicy?: CandidateFilterPolicy;
  recommendationPolicy?: RecommendationPolicy;
};

export class MockRecommendationService implements RecommendationService {
  private readonly delayMs: number;
  private readonly forceErrorCode?: RecommendationErrorCode;
  private readonly getLocalContext: () => RecommendationLocalContext;
  private readonly candidateFilterPolicy: CandidateFilterPolicy;
  private readonly recommendationPolicy: RecommendationPolicy;

  constructor({
    delayMs = 0,
    forceErrorCode,
    getLocalContext,
    candidateFilterPolicy = defaultCandidateFilterPolicy,
    recommendationPolicy = defaultRecommendationPolicy,
  }: MockRecommendationServiceOptions) {
    this.delayMs = delayMs;
    this.forceErrorCode = forceErrorCode;
    this.getLocalContext = getLocalContext;
    this.candidateFilterPolicy = candidateFilterPolicy;
    this.recommendationPolicy = recommendationPolicy;
  }

  async recommend(
    request: RecommendationRequest,
  ): Promise<RecommendationResponse> {
    await delay(this.delayMs);

    const context = this.getLocalContext();
    const children = context.selectedChildren.map(child =>
      childToContext(child),
    );
    const candidateInput = {
      children,
      events: context.events,
      filterPolicy: this.candidateFilterPolicy,
      preferences: request.preferences,
      recommendationPolicy: this.recommendationPolicy,
    };
    const seenTypes = new Set<string>();
    const shared = prepareCandidates(candidateInput, event => {
      const name = event.title + ' ' + event.venueName;
      const type = eventIsSeoulKidsCafe(event) ? 'seoul_kids_cafe' :
        /아쿠아리움|수족관|aquarium/i.test(name) ? 'aquarium' :
        /어린이\s*박물관|서울상상나라/.test(name) ? 'children_museum' : event.category;
      if (seenTypes.has(type)) return false;
      seenTypes.add(type);
      return true;
    });
    const individual = shared.length ? [] : children.flatMap(child => {
      const [first] = prepareCandidates({ ...candidateInput, children: [child] });
      return first ? [first] : [];
    });
    const candidates = shared.length ? shared : individual;
    const prompt = buildRecommendationPrompt({
      candidates,
      children,
      preferences: request.preferences,
      requestedAt: request.client.requestedAt,
      userHomeAddress: formatUserHomeAddress(context.user.homeAddress),
      userHomeRegion: context.user.homeRegion,
    });

    if (this.forceErrorCode) {
      return {
        status: 'failed',
        provider: 'mock',
        errorCode: this.forceErrorCode,
        errorMessage: recommendationErrorMessage(this.forceErrorCode),
        retryable: this.forceErrorCode !== 'not_configured',
        debug: request.debug ? { prompt } : undefined,
      };
    }

    if (candidates.length === 0) {
      return {
        status: 'failed',
        provider: 'mock',
        errorCode: 'no_candidates',
        errorMessage: recommendationErrorMessage('no_candidates'),
        retryable: true,
        debug: request.debug ? { prompt } : undefined,
      };
    }

    const grouped = new Map<string, RecommendationResult>();
    for (const candidate of candidates) {
      const next = candidateToMockResult(candidate, request.preferences);
      const previous = grouped.get(next.eventId);
      if (previous) {
        previous.reasons = [...new Set([...previous.reasons, ...next.reasons])];
        previous.caution = [...new Set([previous.caution, next.caution].filter(Boolean))].join(' ') || undefined;
      } else {
        grouped.set(next.eventId, next);
      }
    }
    const mockResults = [...grouped.values()].slice(0, this.recommendationPolicy.maxResults);
    const rawResponse = JSON.stringify({ results: mockResults });
    const parsed = parseRecommendationResponse(
      rawResponse,
      new Set(candidates.map(candidate => candidate.id)),
      { maxResults: this.recommendationPolicy.maxResults },
    );

    if (!parsed.ok) {
      return {
        status: 'failed',
        provider: 'mock',
        errorCode: 'invalid_response',
        errorMessage: parsed.errorMessage,
        retryable: true,
        debug: request.debug
          ? { prompt, rawResponse: parsed.rawResponse }
          : undefined,
      };
    }

    return {
      status: 'success',
      provider: 'mock',
      results: parsed.results,
      debug: request.debug
        ? {
            prompt,
            rawResponse: parsed.rawResponse,
            normalizedResponse: parsed.results,
          }
        : undefined,
    };
  }
}

function prepareCandidates({
  children,
  events,
  filterPolicy,
  preferences,
  recommendationPolicy,
}: {
  children: RecommendationChildContext[];
  events: BabyrooEvent[];
  filterPolicy: CandidateFilterPolicy;
  preferences: Preferences;
  recommendationPolicy: RecommendationPolicy;
}, distinctType: (event: BabyrooEvent) => boolean = () => true) {
  const today = seoulCalendarDate();
  const seoulToday = parseDate(today);
  const visitWindow = recommendationVisitRange(preferences.visitWindow, seoulToday);
  const availability = new Map<string, { unknownGrade: boolean; visitDay?: string }>();

  return events
    .filter(event => {
      if (filterPolicy.excludeEnded && event.endsAt < formatDate(new Date())) {
        return false;
      }

      if (
        filterPolicy.excludeReservationClosed &&
        event.reservationStatus === 'closed'
      ) {
        return false;
      }

      if (
        filterPolicy.excludeOutsideVisitWindow &&
        visitWindow &&
        !eventOverlapsDateRange(event, visitWindow)
      ) {
        return false;
      }

      const fit = eventFit(event, children, today, visitWindow);
      if (filterPolicy.excludeAgeMismatch && !fit) return false;
      availability.set(event.id, fit ?? { unknownGrade: hasElementaryGradeRequirement(event) });

      if (preferences.place === 'indoor' && event.indoor === false) {
        return false;
      }

      if (preferences.place === 'outdoor' && event.indoor === true) {
        return false;
      }

      if (preferences.price === 'free' && event.priceType !== 'free') {
        return false;
      }

      if (
        preferences.reservation === 'no_reservation' &&
        event.reservationRequired === true
      ) {
        return false;
      }

      return true;
    })
    .sort(
      (left, right) =>
        candidateScore(left, preferences) - candidateScore(right, preferences),
    )
    .filter(distinctType)
    .slice(0, recommendationPolicy.maxPromptCandidates)
    .map(event => ({ ...eventToCandidate(event), ...availability.get(event.id) }));
}

function candidateToMockResult(
  candidate: Candidate,
  preferences: Preferences,
): RecommendationResult {
  const reasons = ['선택한 조건과 비교해 추천 후보로 골랐어요.'];
  if (candidate.visitDay) {
    const [, month, day] = candidate.visitDay.split('-').map(Number);
    reasons.push(`방문 후보일은 ${month}월 ${day}일이에요.`);
  }

  if (
    preferences.weatherPlan === 'prefer_indoor' &&
    candidate.indoor === true
  ) {
    reasons.push('날씨와 상관없이 움직이기 쉬운 실내 행사예요.');
  }

  if (
    preferences.weatherPlan === 'outdoor_if_suitable' &&
    candidate.indoor === false
  ) {
    reasons.push('날씨가 괜찮다면 야외 활동으로 즐기기 좋아요.');
  }

  if (
    preferences.weatherPlan === 'prefer_outdoor' &&
    candidate.indoor === false
  ) {
    reasons.push('야외 활동을 선호하는 조건과 잘 맞아요.');
  }

  if (candidate.priceType === 'free') {
    reasons.push('무료 행사라 비용 부담이 낮아요.');
  }

  return {
    eventId: candidate.id,
    reasons,
    caution: [
      candidate.unknownGrade
        ? '참여 가능한 초등학교 학년을 확인해 주세요.'
        : null,
      (candidate.ageYearMin != null || candidate.ageYearMax != null) &&
        (!candidate.ageYearBasis || candidate.ageYearBasis === 'unspecified')
        ? '나이 기준 확인 필요. 신청 전 주최 측에 확인해 주세요.'
        : null,
      candidate.reservationStatus === 'unknown' || candidate.reservationRequired === true
        ? '예약 가능 여부는 원문에서 다시 확인해 주세요.'
        : null,
    ].filter(Boolean).join(' ') || undefined,
  };
}

function candidateScore(event: BabyrooEvent, preferences: Preferences) {
  let score = 0;

  if (
    preferences.startRegion &&
    !eventMatchesRegion(event, preferences.startRegion)
  ) {
    score += 4;
  }

  if (preferences.weatherPlan === 'prefer_indoor' && event.indoor === false) {
    score += 3;
  }

  if (preferences.weatherPlan === 'prefer_outdoor' && event.indoor === true) {
    score += 2;
  }

  if (preferences.price === 'low' && event.priceType === 'paid') {
    score += 1;
  }

  if (preferences.vibe === 'quiet' && event.category === 'performance') {
    score += 2;
  }

  if (
    preferences.activity === 'experience' &&
    event.category !== 'experience'
  ) {
    score += 2;
  }

  if (
    preferences.activity === 'exhibition' &&
    event.category !== 'exhibition' &&
    event.category !== 'museum'
  ) {
    score += 2;
  }

  return score;
}

function eventFit(
  event: BabyrooEvent,
  children: RecommendationChildContext[],
  today: string,
  visitWindow: ReturnType<typeof recommendationVisitRange>,
): { unknownGrade: boolean; visitDay?: string } | undefined {
  const hasGrade = hasElementaryGradeRequirement(event);
  if (!children.length) return { unknownGrade: hasGrade };
  if (!visitWindow && children.some(child => {
    const age = child.birthDate ? calculateAgeMonths(child.birthDate, parseDate(today)) : child.ageMonths;
    return !matchesEventAge(event, age, child.birthDate, today);
  })) return undefined;
  const start = visitWindow ? formatDate(visitWindow.start) : today;
  const end = visitWindow ? formatDate(visitWindow.end) : event.endsAt;
  const visitStart = start > event.startsAt ? start : event.startsAt;
  const visitEnd = end < event.endsAt ? end : event.endsAt;
  if (visitStart > visitEnd) return undefined;

  const weekdays = '일월화수목금토';
  const notes = [event.summary, ...event.tags].join(' ');
  const closed = new Set<number>();
  const open = new Set<number>();
  const schedule = '([일월화수목금토](?:요일)?(?:\\s*[,·/및]\\s*[일월화수목금토](?:요일)?)*)';
  for (const [pattern, days] of [
    ['매주\\s*' + schedule + '\\s*(?:정기\\s*)?(?:휴관|휴무|운영하지 않)', closed],
    ['(?:휴관일|휴무일)\\s*[:：]?\\s*매주\\s*' + schedule, closed],
    ['매주\\s*' + schedule + '\\s*에?만\\s*(?:운영|진행)', open],
    ['수업시간\\s*[:：]?\\s*매주\\s*' + schedule + '\\s*\\d{1,2}:\\d{2}', open],
  ] as const) {
    for (const [, list] of notes.matchAll(new RegExp(pattern, 'g'))) {
      for (const day of list.replace(/요일/g, '').match(/[일월화수목금토]/g) ?? []) {
        days.add(weekdays.indexOf(day));
      }
    }
  }

  // Only a minimum-age threshold or a school-year transition can turn a
  // mismatching day into a candidate. Try the first week after each transition
  // to account for listed weekly closures without scanning permanent events.
  const starts = new Set([visitStart]);
  function addStart(date: Date) {
    if (!Number.isFinite(date.getTime()) || date.getUTCFullYear() > 9999) return;
    const day = date.toISOString().slice(0, 10);
    if (day >= visitStart && day <= visitEnd) starts.add(day);
  }
  for (const child of children) {
    if (child.schoolYear != null) {
      addStart(new Date(`${child.schoolYear}-03-01T00:00:00Z`));
      if (child.schoolYear < 9999) addStart(new Date(`${child.schoolYear + 1}-03-01T00:00:00Z`));
    }
    if (!child.birthDate) continue;
    const monthMinimum = Math.max(event.ageMinMonths ?? 0,
      event.ageYearBasis === 'international' ? (event.ageYearMin ?? 0) * 12 : 0);
    if (monthMinimum > 0) {
      const date = new Date(child.birthDate + 'T00:00:00Z');
      date.setUTCMonth(date.getUTCMonth() + monthMinimum);
      if (date.getUTCDate() !== Number(child.birthDate.slice(8, 10))) date.setUTCDate(1);
      addStart(date);
    }
    if (event.ageYearMin != null && (event.ageYearBasis === 'calendar_year' || event.ageYearBasis === 'korean_counting')) {
      const year = Number(child.birthDate.slice(0, 4)) + event.ageYearMin - Number(event.ageYearBasis === 'korean_counting');
      if (year <= 9999) addStart(new Date(`${String(year).padStart(4, '0')}-01-01T00:00:00Z`));
    }
  }

  const days = new Set<string>();
  for (const first of starts) {
    const cursor = new Date(first + 'T00:00:00Z');
    for (let offset = 0; offset < 7 && cursor.getUTCFullYear() <= 9999; offset++, cursor.setUTCDate(cursor.getUTCDate() + 1)) {
      const day = cursor.toISOString().slice(0, 10);
      const weekday = cursor.getUTCDay();
      if (day > visitEnd) break;
      if (!closed.has(weekday) && (!open.size || open.has(weekday))) days.add(day);
    }
  }
  for (const day of [...days].sort()) {
    let unknownGrade = false;
    const valid = children.every(child => {
      const ageMonths = child.birthDate ? calculateAgeMonths(child.birthDate, parseDate(day)) : child.ageMonths;
      if (!matchesEventAge(event, ageMonths, child.birthDate, day)) return false;
      if (!hasGrade) return true;
      const confirmed = child.schoolYear === schoolYearForDate(day);
      if (confirmed && (child.schoolStatus === 'pre_elementary' || child.schoolStatus === 'post_elementary')) return false;
      if (confirmed && child.schoolStatus === 'elementary' && child.elemGrade != null) {
        return child.elemGrade >= (event.elemGradeMin ?? 1) && child.elemGrade <= (event.elemGradeMax ?? 6);
      }
      unknownGrade = true;
      return true;
    });
    if (valid) return { unknownGrade, visitDay: day };
  }
  return undefined;
}

function eventMatchesRegion(
  event: BabyrooEvent,
  region: Preferences['startRegion'],
) {
  if (region === 'seoul') {
    return event.region === '서울';
  }

  if (region === 'gyeonggi') {
    return event.region === '경기';
  }

  return event.region !== '서울' && event.region !== '경기';
}

function eventOverlapsDateRange(
  event: BabyrooEvent,
  range: { start: Date; end: Date },
) {
  const eventStart = parseDate(event.startsAt);
  const eventEnd = parseDate(event.endsAt);
  const rangeStart = parseDate(formatDate(range.start));
  const rangeEnd = parseDate(formatDate(range.end));

  return eventStart <= rangeEnd && eventEnd >= rangeStart;
}

function childToContext(child: Child): RecommendationChildContext {
  return {
    id: child.id,
    nickname: child.nickname,
    ageMonths: calculateAgeMonths(child.birthDate),
    birthDate: child.birthDate,
    schoolStatus: child.schoolStatus,
    elemGrade: child.elemGrade,
    schoolYear: child.schoolYear,
    gender: child.gender,
  };
}

function eventIsSeoulKidsCafe(event: BabyrooEvent) {
  return event.source === 'seoul_kids_cafe' || /서울형\s*키즈카페/.test(event.title + ' ' + event.venueName);
}

function formatUserHomeAddress(
  homeAddress: RecommendationLocalContext['user']['homeAddress'],
) {
  if (!homeAddress) {
    return undefined;
  }

  return [
    homeAddress.roadAddress || homeAddress.address,
    homeAddress.detailAddress,
  ]
    .filter(Boolean)
    .join(' ');
}

function eventToCandidate(event: BabyrooEvent): Candidate {
  return {
    id: event.id,
    title: event.title,
    venueName: event.venueName,
    region: event.region,
    locality: event.locality,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    ageMinMonths: event.ageMinMonths,
    ageMaxMonths: event.ageMaxMonths,
    ageYearMin: event.ageYearMin,
    ageYearMax: event.ageYearMax,
    ageYearBasis: event.ageYearBasis,
    elemGradeMin: event.elemGradeMin,
    elemGradeMax: event.elemGradeMax,
    indoor: event.indoor,
    priceType: event.priceType,
    reservationRequired: event.reservationRequired,
    reservationStatus: event.reservationStatus,
    category: event.category,
    tags: event.tags,
    summary: event.summary,
  };
}

function recommendationErrorMessage(errorCode: RecommendationErrorCode) {
  if (errorCode === 'no_candidates') {
    return '조건에 맞는 후보가 없어요.';
  }

  if (errorCode === 'timeout') {
    return '추천 시간이 조금 오래 걸리고 있어요.';
  }

  if (errorCode === 'not_configured') {
    return '추천 서비스가 아직 설정되지 않았어요.';
  }

  return '지금은 추천이 어려워요.';
}

function delay(delayMs: number) {
  if (delayMs <= 0) {
    return Promise.resolve();
  }

  return new Promise<void>(resolve => setTimeout(resolve, delayMs));
}

function parseDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);

  return new Date(year, month - 1, day);
}

function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function calculateAgeMonths(birthDateValue: string, today = new Date()) {
  const birthDate = parseDate(birthDateValue);
  let ageMonths =
    (today.getFullYear() - birthDate.getFullYear()) * 12 +
    (today.getMonth() - birthDate.getMonth());

  if (today.getDate() < birthDate.getDate()) {
    ageMonths -= 1;
  }

  return Math.max(ageMonths, 0);
}
