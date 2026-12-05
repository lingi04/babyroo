import { RemoteRecommendationService } from './RemoteRecommendationService';
import type { RecommendationRequest } from './types';

const baseRequest: RecommendationRequest = {
  sessionId: 'recommendation-test',
  userId: 'user-001',
  selectedChildIds: ['child-001'],
  selectedChildren: [
    {
      id: 'child-001',
      nickname: 'Roo',
      birthDate: '2024-06-17',
      gender: 'unknown',
    },
  ],
  answers: {
    visitDay: 'visit_soon',
  },
  preferences: {
    visitWindow: 'soon',
  },
  client: {
    locale: 'ko-KR',
    timezone: 'Asia/Seoul',
    requestedAt: '2026-08-11T00:00:00.000Z',
  },
  debug: true,
};

beforeEach(() => {
  jest.restoreAllMocks();
});

test('posts recommendation context to the Babyroo API with bearer auth', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({
      id: 'rec-001',
      userId: 'user-001',
      selectedChildIds: ['child-001'],
      selectedChildrenSnapshot: baseRequest.selectedChildren,
      preferences: baseRequest.preferences,
      results: [{ eventId: 'event-001', reasons: ['Good fit.'] }],
      creditCost: 1,
      status: 'success',
      createdAt: '2026-08-11T00:00:00.000Z',
    }),
  } as Response);

  const service = new RemoteRecommendationService({
    accessToken: 'dev.user-001',
    endpointUrl: '/recommendation-sessions',
  });

  const response = await service.recommend(baseRequest);

  expect(response).toEqual({
    status: 'success',
    provider: 'remote',
    results: [{ eventId: 'event-001', reasons: ['Good fit.'] }],
  });
  expect(fetchMock).toHaveBeenCalledWith(
    expect.stringContaining('/recommendation-sessions'),
    expect.objectContaining({
      method: 'POST',
      headers: expect.objectContaining({
        Authorization: 'Bearer dev.user-001',
      }),
      body: JSON.stringify({
        selectedChildIds: ['child-001'],
        selectedChildren: baseRequest.selectedChildren,
        answers: baseRequest.answers,
        preferences: baseRequest.preferences,
      }),
    }),
  );
});

test('polls a running recommendation session until it has results', async () => {
  const fetchMock = jest
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async input => {
      const url = String(input);

      if (url.endsWith('/recommendation-sessions')) {
        return {
          ok: true,
          json: async () => ({
            id: 'rec-running',
            userId: 'user-001',
            selectedChildIds: ['child-001'],
            selectedChildrenSnapshot: baseRequest.selectedChildren,
            preferences: baseRequest.preferences,
            results: [],
            creditCost: 0,
            status: 'running',
            createdAt: '2026-08-11T00:00:00.000Z',
          }),
        } as Response;
      }

      return {
        ok: true,
        json: async () => ({
          id: 'rec-running',
          userId: 'user-001',
          selectedChildIds: ['child-001'],
          selectedChildrenSnapshot: baseRequest.selectedChildren,
          preferences: baseRequest.preferences,
          results: [{ eventId: 'event-001', reasons: ['Good fit.'] }],
          creditCost: 1,
          status: 'success',
          createdAt: '2026-08-11T00:00:00.000Z',
        }),
      } as Response;
    });

  const service = new RemoteRecommendationService({
    accessToken: 'dev.user-001',
    pollIntervalMs: 0,
  });

  const response = await service.recommend(baseRequest);

  expect(response).toEqual({
    status: 'success',
    provider: 'remote',
    results: [{ eventId: 'event-001', reasons: ['Good fit.'] }],
  });
  expect(fetchMock).toHaveBeenCalledWith(
    expect.stringContaining('/recommendation-sessions/rec-running'),
    expect.objectContaining({
      method: 'GET',
    }),
  );
});

test('creates a loading recommendation session when the API accepts the request', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({
      id: 'rec-running',
      userId: 'user-001',
      selectedChildIds: ['child-001'],
      selectedChildrenSnapshot: baseRequest.selectedChildren,
      preferences: baseRequest.preferences,
      results: [],
      creditCost: 0,
      status: 'running',
      createdAt: '2026-08-11T00:00:00.000Z',
    }),
  } as Response);

  const service = new RemoteRecommendationService({
    accessToken: 'dev.user-001',
  });

  const session = await service.createSession(baseRequest);

  expect(session).toEqual(
    expect.objectContaining({
      id: 'rec-running',
      status: 'loading',
      results: [],
    }),
  );
});

test('maps failed polled recommendation sessions to their stored error', async () => {
  jest.spyOn(globalThis, 'fetch').mockImplementation(async input => {
    const url = String(input);

    if (url.endsWith('/recommendation-sessions')) {
      return {
        ok: true,
        json: async () => ({
          id: 'rec-failed',
          userId: 'user-001',
          selectedChildIds: ['child-001'],
          selectedChildrenSnapshot: baseRequest.selectedChildren,
          preferences: baseRequest.preferences,
          results: [],
          creditCost: 0,
          status: 'running',
          createdAt: '2026-08-11T00:00:00.000Z',
        }),
      } as Response;
    }

    return {
      ok: true,
      json: async () => ({
        id: 'rec-failed',
        userId: 'user-001',
        selectedChildIds: ['child-001'],
        selectedChildrenSnapshot: baseRequest.selectedChildren,
        preferences: baseRequest.preferences,
        results: [],
        creditCost: 0,
        status: 'failed',
        error: {
          code: 'llm_unavailable',
          message: 'OpenAI recommendation request failed with 500.',
          retryable: true,
        },
        createdAt: '2026-08-11T00:00:00.000Z',
      }),
    } as Response;
  });

  const service = new RemoteRecommendationService({
    accessToken: 'dev.user-001',
    pollIntervalMs: 0,
  });

  const response = await service.recommend(baseRequest);

  expect(response).toEqual({
    status: 'failed',
    provider: 'remote',
    errorCode: 'llm_unavailable',
    errorMessage: 'OpenAI recommendation request failed with 500.',
    retryable: true,
  });
});

test('requires an API access token for remote recommendations', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch');
  const service = new RemoteRecommendationService();

  const response = await service.recommend(baseRequest);

  expect(response).toEqual({
    status: 'failed',
    provider: 'remote',
    errorCode: 'not_configured',
    errorMessage: 'Babyroo API access token is not configured.',
    retryable: false,
  });
  expect(fetchMock).not.toHaveBeenCalled();
});

test('maps empty API recommendation results to no_results', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({
      id: 'rec-empty',
      userId: 'user-001',
      selectedChildIds: ['child-001'],
      selectedChildrenSnapshot: baseRequest.selectedChildren,
      preferences: baseRequest.preferences,
      results: [],
      creditCost: 1,
      status: 'failed',
      createdAt: '2026-08-11T00:00:00.000Z',
    }),
  } as Response);

  const service = new RemoteRecommendationService({
    accessToken: 'dev.user-001',
  });

  const response = await service.recommend(baseRequest);

  expect(response).toEqual({
    status: 'failed',
    provider: 'remote',
    errorCode: 'no_results',
    errorMessage: 'Babyroo API did not return recommendation results.',
    retryable: true,
  });
});

test('maps timed out API recommendation requests to timeout', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: false,
    json: async () => ({
      statusCode: 504,
      code: 'RECOMMENDATION_ENGINE_FAILED',
      message: 'OpenAI recommendation request timed out after 120000ms.',
    }),
  } as Response);

  const service = new RemoteRecommendationService({
    accessToken: 'dev.user-001',
  });

  const response = await service.recommend(baseRequest);

  expect(response).toEqual({
    status: 'failed',
    provider: 'remote',
    errorCode: 'timeout',
    errorMessage: 'OpenAI recommendation request timed out after 120000ms.',
    retryable: true,
  });
});

test('maps recommendation engine API failures to llm_unavailable', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: false,
    json: async () => ({
      statusCode: 502,
      code: 'RECOMMENDATION_ENGINE_FAILED',
      message: 'OpenAI recommendation request failed with 500.',
    }),
  } as Response);

  const service = new RemoteRecommendationService({
    accessToken: 'dev.user-001',
  });

  const response = await service.recommend(baseRequest);

  expect(response).toEqual({
    status: 'failed',
    provider: 'remote',
    errorCode: 'llm_unavailable',
    errorMessage: 'OpenAI recommendation request failed with 500.',
    retryable: true,
  });
});

test('maps insufficient credit API failures to insufficient_credits', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: false,
    json: async () => ({
      statusCode: 402,
      code: 'INSUFFICIENT_CREDITS',
      message: 'Not enough recommendation credits',
    }),
  } as Response);

  const service = new RemoteRecommendationService({
    accessToken: 'dev.user-001',
  });

  const response = await service.recommend(baseRequest);

  expect(response).toEqual({
    status: 'failed',
    provider: 'remote',
    errorCode: 'insufficient_credits',
    errorMessage: 'Not enough recommendation credits',
    retryable: true,
  });
});

test('loads recommendation session history from the Babyroo API', async () => {
  const fetchMock = jest
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async input => {
      const url = String(input);

      if (url.includes('/recommendation-sessions')) {
        return {
          ok: true,
          json: async () => [
            {
              id: 'rec-001',
              userId: 'user-001',
              selectedChildIds: ['child-001'],
              selectedChildrenSnapshot: baseRequest.selectedChildren,
              preferences: baseRequest.preferences,
              results: [{ eventId: 'event-001', reasons: ['Good fit.'] }],
              creditCost: 1,
              status: 'success',
              createdAt: '2026-08-11T00:00:00.000Z',
            },
          ],
        } as Response;
      }

      return {
        ok: true,
        json: async () => ({
          id: 'event-001',
          csvSequence: 1,
          title: 'Test Event',
          venueName: 'Test Venue',
          locality: '강남구',
          region: '서울',
          category: 'experience',
          source: 'test',
          startsAt: '2026-08-11',
          endsAt: '2026-08-12',
          priceType: 'free',
          reservationStatus: 'available',
          tags: [],
          summary: 'A test event.',
          sourceUrl: 'https://example.com',
        }),
      } as Response;
    });

  const service = new RemoteRecommendationService({
    accessToken: 'dev.user-001',
  });

  const sessions = await service.listSessions();

  expect(fetchMock).toHaveBeenCalledWith(
    expect.stringContaining('/recommendation-sessions'),
    expect.objectContaining({
      method: 'GET',
      headers: expect.objectContaining({
        Authorization: 'Bearer dev.user-001',
      }),
    }),
  );
  expect(sessions).toEqual([
    expect.objectContaining({
      id: 'rec-001',
      status: 'success',
      selectedChildrenSnapshot: [
        expect.objectContaining({
          id: 'child-001',
          nickname: 'Roo',
        }),
      ],
      results: [{ eventId: 'event-001', reasons: ['Good fit.'] }],
      eventSnapshots: [
        expect.objectContaining({
          id: 'event-001',
          title: 'Test Event',
        }),
      ],
    }),
  ]);
});

test('loads running recommendation sessions as loading history cards', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => [
      {
        id: 'rec-running',
        userId: 'user-001',
        selectedChildIds: ['child-001'],
        selectedChildrenSnapshot: baseRequest.selectedChildren,
        preferences: baseRequest.preferences,
        results: [],
        creditCost: 0,
        status: 'running',
        createdAt: '2026-08-11T00:00:00.000Z',
      },
    ],
  } as Response);

  const service = new RemoteRecommendationService({
    accessToken: 'dev.user-001',
  });

  const sessions = await service.listSessions();

  expect(sessions).toEqual([
    expect.objectContaining({
      id: 'rec-running',
      status: 'loading',
      results: [],
    }),
  ]);
});

test('creates a loading card immediately after an empty 204 without another request', async () => {
  const json = jest.fn().mockRejectedValue(new Error('No body'));
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 204,
    headers: { get: () => 'rec-accepted' },
    json,
  } as unknown as Response);
  const service = new RemoteRecommendationService({ accessToken: 'dev.user-001' });
  await expect(service.createSession(baseRequest)).resolves.toMatchObject({
    id: 'rec-accepted', status: 'loading',
    selectedChildIds: baseRequest.selectedChildIds, results: [],
    credit: { consumed: false, cost: 0 },
  });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(json).not.toHaveBeenCalled();
});

test.each([402, 500])('rejects HTTP %s so the caller shows an error instead of a card', async status => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: false, status,
    json: async () => ({ message: 'Request rejected', statusCode: status }),
  } as Response);
  const service = new RemoteRecommendationService({ accessToken: 'dev.user-001' });
  await expect(service.createSession(baseRequest)).rejects.toMatchObject({ statusCode: status });
});

test('waits for server acknowledgement before resolving the loading card', async () => {
  let acknowledge!: (response: Response) => void;
  jest.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(resolve => {
    acknowledge = resolve;
  }));
  const service = new RemoteRecommendationService({ accessToken: 'dev.user-001' });
  const onCard = jest.fn();
  const pending = service.createSession(baseRequest).then(onCard);
  await Promise.resolve();
  expect(onCard).not.toHaveBeenCalled();
  acknowledge({
    ok: true, status: 204,
    headers: { get: () => 'rec-accepted' },
  } as unknown as Response);
  await pending;
  expect(onCard).toHaveBeenCalledWith(expect.objectContaining({ status: 'loading' }));
});

test('unlocks with bearer auth and renders saved cards without querying the catalog', async () => {
  const results = Array.from({length: 4}, (_, index) => ({
    eventId: 'saved-' + index, reasons: ['Saved reason'],
  }));
  const eventSnapshots = results.map(({eventId}) => ({id: eventId, title: eventId}));
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({
      id: 'rec-001', userId: 'user-001', selectedChildIds: ['child-001'],
      preferences: {}, results, eventSnapshots,
      creditCost: 0, status: 'success', createdAt: baseRequest.client.requestedAt,
      extraResults: {count: 1, cost: 5, unlocked: true},
    }),
  } as Response);
  const service = new RemoteRecommendationService({accessToken: 'dev.user-001'});
  await expect(service.unlockSession('rec-001')).resolves.toMatchObject({
    results, eventSnapshots, extraResults: {count: 1, cost: 5, unlocked: true},
  });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock).toHaveBeenCalledWith(
    expect.stringContaining('/recommendation-sessions/rec-001/unlock'),
    expect.objectContaining({method: 'POST', headers: expect.objectContaining({Authorization: 'Bearer dev.user-001'})}),
  );
});
