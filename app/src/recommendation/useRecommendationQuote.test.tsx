import React from 'react';
import {act, create, type ReactTestRenderer} from 'react-test-renderer';
import {getJson} from '../api/babyrooApi';
import {useRecommendationQuote} from './useRecommendationQuote';

jest.mock('../api/babyrooApi', () => ({getJson: jest.fn()}));

test('refreshes at the server reset and withdraws the quote on a failed refresh', async () => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date('2026-12-04T14:59:59Z'));
  const quote = {available: 0, expectedCost: 10, pendingSessionId: null, nextResetAt: '2026-12-04T15:00:00Z'};
  jest.mocked(getJson).mockResolvedValueOnce(quote).mockResolvedValueOnce({
    ...quote, expectedCost: 0, nextResetAt: '2026-12-05T15:00:00Z',
  }).mockRejectedValueOnce(new Error('offline'));
  let current!: ReturnType<typeof useRecommendationQuote>;
  function Screen() {
    current = useRecommendationQuote('account-token', true);
    return null;
  }
  let renderer: ReactTestRenderer | undefined;
  try {
    await act(async () => { renderer = create(<Screen />); });
    expect(current.quote?.price.expectedCost).toBe(10);
    await act(async () => { jest.advanceTimersByTime(1000); });
    expect(current.quote?.price.expectedCost).toBe(0);
    await act(async () => { current.refresh(); });
    expect(current.failed).toBe(true);
    expect(current.quote).toBeUndefined();
  } finally {
    act(() => renderer?.unmount());
    jest.useRealTimers();
  }
});
