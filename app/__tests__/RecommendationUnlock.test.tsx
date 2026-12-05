import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { RecommendationSessionDetail } from '../App';
import { BabyrooApiError } from '../src/api/babyrooApi';
import type { BabyrooEvent } from '../src/data/events';
import type { RecommendationSession } from '../src/recommendation/types';

jest.mock('react-native-iap', () => ({
  getAvailablePurchases: jest.fn(),
  useIAP: jest.fn(),
}));

const events: BabyrooEvent[] = Array.from({length: 4}, (_, index) => ({
  id: 'event-' + index,
  csvSequence: index,
  title: '나들이 ' + index,
  address: '',
  venueName: '장소 ' + index,
  region: '서울',
  locality: '성동구',
  category: 'exhibition',
  source: 'test',
  startsAt: '2026-12-01',
  endsAt: '2026-12-31',
  priceType: 'free',
  reservationStatus: 'available',
  tags: [],
  summary: '',
  sourceUrl: '',
}));
const locked: RecommendationSession = {
  id: 'recommendation-1',
  userId: 'user-1',
  createdAt: '2026-12-01T00:00:00Z',
  preferences: {},
  selectedChildIds: [],
  status: 'success',
  results: events.slice(0, 3).map(event => ({ eventId: event.id, reasons: [] })),
  credit: { policy: 'on_success_with_results', cost: 0, consumed: false },
  extraResults: { count: 1, cost: 5, unlocked: false },
};

function detail(session: RecommendationSession, onUnlock: () => Promise<void>, onOpenCredits = jest.fn()) {
  return <RecommendationSessionDetail
    session={session} events={events} onUnlock={onUnlock} onOpenCredits={onOpenCredits}
    onOpenEvent={jest.fn()} onBack={jest.fn()} onRetry={jest.fn()} retryLabel="" retryDisabled={false}
    bottomInset={0} topInset={0} covered={false}
  />;
}

function findAction(renderer: ReactTestRenderer.ReactTestRenderer, label: string) {
  const button = renderer.root.findAllByProps({accessibilityLabel: label})
    .find(node => typeof node.props.onPress === 'function');
  if (!button) throw new Error('Missing action: ' + label);
  return button;
}

test('reveals an extra card in place and ignores duplicate presses while pending', async () => {
  let resolve!: () => void;
  const onUnlock = jest.fn(() => new Promise<void>(done => { resolve = done; }));
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => { renderer = ReactTestRenderer.create(detail(locked, onUnlock)); });
  expect(renderer.root.findAllByProps({ children: '나들이 3' })).toHaveLength(0);
  const button = findAction(renderer, '추천 1개 더 보기 · 5크레딧');
  await ReactTestRenderer.act(async () => { button.props.onPress(); button.props.onPress(); });
  expect(onUnlock).toHaveBeenCalledTimes(1);
  await ReactTestRenderer.act(async () => {
    resolve();
    renderer.update(detail({
      ...locked,
      results: [...locked.results, {eventId: events[3].id, reasons: []}],
      extraResults: { count: 1, cost: 5, unlocked: true },
    }, onUnlock));
  });
  expect(renderer.root.findAllByProps({ children: '나들이 3' }).length).toBeGreaterThan(0);
  expect(renderer.root.findAllByProps({ children: '추천 1개 더 보기 · 5크레딧' })).toHaveLength(0);
  await ReactTestRenderer.act(async () => renderer.unmount());
});

test('leaves original cards usable and offers top-up when credits are insufficient', async () => {
  const onUnlock = jest.fn().mockRejectedValue(new BabyrooApiError('insufficient', 402, 'INSUFFICIENT_CREDITS'));
  const onTopUp = jest.fn();
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => { renderer = ReactTestRenderer.create(detail(locked, onUnlock, onTopUp)); });
  const action = (label: string) => findAction(renderer, label);
  await ReactTestRenderer.act(async () => { await action('추천 1개 더 보기 · 5크레딧').props.onPress(); });
  expect(renderer.root.findAllByProps({children: '나들이 0'}).length).toBeGreaterThan(0);
  expect(renderer.root.findAllByProps({children: '나들이 3'})).toHaveLength(0);
  await ReactTestRenderer.act(async () => { action('크레딧 충전').props.onPress(); });
  expect(onTopUp).toHaveBeenCalledTimes(1);
  await ReactTestRenderer.act(async () => renderer.unmount());
});
