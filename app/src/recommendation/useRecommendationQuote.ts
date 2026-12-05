import { useCallback, useEffect, useState } from 'react';
import { RECOMMENDATION_CREDIT_COST } from './recommendationPricing';
import { AppState } from 'react-native';
import { getJson } from '../api/babyrooApi';

type Pricing = {
  available: number;
  expectedCost: number;
  pendingSessionId: string | null;
  nextResetAt: string;
};

export function useRecommendationQuote(
  token: string | undefined,
  active: boolean,
) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    token: string;
    revision: number;
    price: Pricing;
    available: number;
  }>();
  const [failed, setFailed] = useState(false);
  const refresh = useCallback(() => setRevision(value => value + 1), []);
  useEffect(() => {
    if (!token || !active) {
      setResult(undefined);
      return;
    }
    let live = true;
    let timer: ReturnType<typeof setTimeout>;
    setFailed(false);
    getJson<Pricing>({
      accessToken: token,
      path: '/recommendation-sessions/pricing',
    })
      .then(price => {
        if (!live) return;
        if (
          ![0, RECOMMENDATION_CREDIT_COST].includes(price.expectedCost) ||
          !Number.isFinite(Date.parse(price.nextResetAt))
        ) {
          throw new Error('Invalid recommendation pricing');
        }
        setResult({ token, revision, price, available: price.available });
        const untilReset = Math.max(
          1000,
          Date.parse(price.nextResetAt) - Date.now(),
        );
        timer = setTimeout(
          refresh,
          price.pendingSessionId ? Math.min(10000, untilReset) : untilReset,
        );
      })
      .catch(() => {
        if (live) {
          setResult(undefined);
          setFailed(true);
        }
      });
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
    });
    return () => {
      live = false;
      clearTimeout(timer);
      subscription.remove();
    };
  }, [token, active, revision, refresh]);
  return {
    quote:
      result && result.token === token && result.revision === revision
        ? result
        : undefined,
    refresh,
    failed,
  };
}
