import type { BabyrooEvent } from '../../data/events';
import type { RecommendationLocalContext, RecommendationRequest } from '../types';
import { MockRecommendationService } from './MockRecommendationService';

const event = {
  id: 'museum', csvSequence: 1, sourceUrl: 'https://example.com', title: 'Museum', venueName: 'Museum', region: '서울', locality: '용산구',
  startsAt: '2026-01-01', endsAt: '9999-12-31', priceType: 'free',
  reservationStatus: 'available', source: 'museum', category: 'exhibition', tags: [], summary: 'Summary',
} as BabyrooEvent;
const request = {
  sessionId: 'session', userId: 'user', selectedChildIds: ['child'], preferences: {}, debug: true,
  client: { locale: 'ko-KR', timezone: 'Asia/Seoul', requestedAt: '2026-12-01T00:00:00Z' },
} as RecommendationRequest;
function recommend(events: BabyrooEvent[]) {
  return new MockRecommendationService({
    getLocalContext: () => ({ events, user: { id: 'user', homeRegion: '서울' },
      selectedChildren: [{ id: 'child', nickname: '아이', birthDate: '2024-01-01', gender: 'unknown' }],
    } as RecommendationLocalContext),
  }).recommend(request);
}

test.each([
  { version: 1, admission: { birthYearMax: 2021 } },
  { version: 1, requiresReview: true },
  { version: 1, booking: 'required' },
  { version: 1, closedDates: ['2026-12-07'] },
  {}, [],
])('mock disables policy-bearing candidates until policy parity: %p', async visitPolicy => {
  const response = await recommend([{ ...event, ageMinMonths: 0, visitPolicy } as BabyrooEvent]);
  expect(response.status).toBe('failed');
  if (response.status === 'failed') expect(response.errorCode).toBe('no_candidates');
});

test('notes survive candidate prompt and recommendation caution; unknown age is not hard eligibility', async () => {
  const response = await recommend([{ ...event, visitNotes: ['영유아도 예약 확인'] }]);
  expect(response.status).toBe('success');
  expect(response.debug?.prompt).toContain('영유아도 예약 확인');
  if (response.status === 'success') {
    expect(response.results[0].caution).toContain('영유아도 예약 확인');
    expect(response.results[0].caution).toMatch(/연령.*확인/);
    expect(response.results[0].reasons.join(' ')).not.toMatch(/입장 가능|연령 조건.*충족/);
  }
});
