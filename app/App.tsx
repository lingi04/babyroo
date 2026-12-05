import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildQuestionnaire,
  recommendationInterestQuestion,
} from './src/recommendation/questionnaire';
import { QuestionnaireCard } from './src/recommendation/QuestionnaireCard';
import { RECOMMENDATION_CREDIT_COST } from './src/recommendation/recommendationPricing';
import { useRecommendationQuote } from './src/recommendation/useRecommendationQuote';
import { RecommendationWelcome } from './src/recommendation/RecommendationWelcome';
import { CurrentCrowdingCard } from './src/crowding/CurrentCrowdingCard';
import { useFreshEvent } from './src/data/useFreshEvent';
import { eventAmenities, visitInformation } from './src/data/visitorGuide';
import { AppUpdateGate } from './src/appUpdate/AppUpdateGate';
import {
  type RecommendationCtaScrollState,
  updateRecommendationCtaScroll,
} from './src/mobileLayout/recommendationCtaScroll';
import {
  AccessibilityInfo,
  Alert,
  AppState,
  Animated,
  BackHandler,
  FlatList,
  Image,
  Linking,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Switch,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerAndroid,
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import {
  getAvailablePurchases as queryPlayPurchases,
  useIAP,
} from 'react-native-iap';
import {
  CreditPurchaseCoordinator,
  type CreditPurchaseStatuses,
} from './src/billing/CreditPurchaseCoordinator';
import { CreditPurchaseCard } from './src/billing/CreditPurchaseCard';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { BabyrooEvent, eventsNewestFirst, hasElementaryGradeRequirement, matchesEventAge, seoulCalendarDate } from './src/data/events';
import {
  bottomInsetPadding,
  detailContentBottomPadding,
  FLOATING_RECOMMENDATION_BOTTOM,
  MobileLayoutProvider,
  SwipeableTabs,
  TAB_SCREEN_BOTTOM_PADDING,
  tabScreenBottomPadding,
  useBottomSafeAreaInset,
  useTabSwipePressGuard,
} from './src/mobileLayout';
import {
  Preferences,
  RecommendationAnswerMap,
  RecommendationAnswerValue,
  RecommendationDebugInfo,
  RecommendationErrorCode,
  RecommendationQuestion,
  RecommendationQuestionId,
  RecommendationQuestionOption,
  RecommendationResult,
  RecommendationSession,
  RemoteRecommendationService,
} from './src/recommendation';
import { useLocalToday } from './src/recommendation/useLocalToday';
import {
  formatVisitRange,
  isPastRecommendationSession,
  recommendationSessionVisitRange,
} from './src/recommendation/visitDates';
import { AuthSession } from './src/auth/types';
import { AuthWelcome } from './src/auth/AuthWelcome';
import { useProfileSync } from './src/storage/useProfileSync';
import { useRecommendationNotifications } from './src/notifications/useRecommendationNotifications';
import {
  signInWithGoogle,
  signOutFromGoogle,
} from './src/auth/GoogleAuthService';
import {
  BabyrooEventListQuery,
  BabyrooCreditStatus,
  BabyrooApiError,
  createChildInBabyrooApi,
  deleteChildFromBabyrooApi,
  getCreditStatusFromBabyrooApi,
  getGooglePlayBillingReadiness,
  getCurrentUserFromBabyrooApi,
  listEventsFromBabyrooApi,
  loginWithBabyrooApi,
  updateChildInBabyrooApi,
  updateCurrentUserInBabyrooApi,
  verifyGooglePlayPurchaseInBabyrooApi,
} from './src/api/babyrooApi';
import {
  Child,
  ChildGender,
  ChildSchool,
  schoolYearForDate,
  createUserProfile,
  currentUser,
  getSelectedChildren,
  isUserProfileComplete,
  User,
  UserHomeAddress,
} from './src/data/user';
import {
  clearAuthSession,
  loadAuthSession,
  saveAuthSession,
} from './src/storage/authStorage';
import {
  clearSavedUser,
  dismissSchoolConfirmation,
  loadUser,
  saveUser,
  schoolConfirmationDismissed,
} from './src/storage/userStorage';
import {
  colors,
  layout,
  radius,
  shadows,
  spacing,
  typography,
} from './src/theme/tokens';

type Tab = 'home' | 'explore';
type PriceFilter = 'all' | 'free' | 'paid';
type PlaceFilter = 'all' | 'indoor' | 'outdoor';
type ReservationFilter = 'all' | 'required' | 'notRequired';
type DateFilter = 'active' | 'scheduled' | 'ongoing';
type RegionFilter = 'all' | 'seoul' | 'gyeonggi' | 'other';
type ExploreEventType = 'limitedEvent' | 'permanentVenue' | 'seoulKidsCafe';

type ExploreFilters = {
  ageFit: boolean;
  date: DateFilter;
  region: RegionFilter;
  exploreEventTypes: ExploreEventType[];
  place: PlaceFilter;
  price: PriceFilter;
  reservation: ReservationFilter;
};

const defaultExploreFilters: ExploreFilters = {
  ageFit: false,
  date: 'active',
  region: 'all',
  exploreEventTypes: ['limitedEvent', 'permanentVenue'],
  place: 'all',
  price: 'all',
  reservation: 'all',
};

const exploreEventTypeOptions: Array<{
  value: ExploreEventType;
  label: string;
  summaryLabel: string;
  widthWeight: number;
}> = [
  {
    value: 'limitedEvent',
    label: '이벤트',
    summaryLabel: '이벤트',
    widthWeight: 92,
  },
  {
    value: 'permanentVenue',
    label: '상설 전시',
    summaryLabel: '상설 전시',
    widthWeight: 106,
  },
  {
    value: 'seoulKidsCafe',
    label: '서울형 키즈카페',
    summaryLabel: '키즈카페',
    widthWeight: 144,
  },
];

const EXPLORE_HEADER_BOTTOM_WHITE_HEIGHT = 8;
const EXPLORE_HEADER_COMPACT_HEIGHT = 68 + spacing.md + EXPLORE_HEADER_BOTTOM_WHITE_HEIGHT;
const EXPLORE_RECOMMENDATION_BOTTOM = 64;
const AGE_YEAR_DISPLAY_THRESHOLD_MONTHS = 48;

const postcodeSearchHtml = `
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
    <style>
      html, body, #postcode {
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
      }
      body {
        background: #ffffff;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      .loading {
        color: #667085;
        font-size: 14px;
        font-weight: 700;
        padding: 24px;
      }
    </style>
  </head>
  <body>
    <div id="postcode"><div class="loading">주소 검색을 불러오고 있어요.</div></div>
    <script src="https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js"></script>
    <script>
      function sendSelectedAddress(data) {
        var payload = JSON.stringify({
          address: data.address,
          roadAddress: data.roadAddress,
          jibunAddress: data.jibunAddress,
          zonecode: data.zonecode,
          sido: data.sido,
          sigungu: data.sigungu,
          bname: data.bname,
          buildingName: data.buildingName
        });

        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(payload);
        }

        window.location.href = 'babyroo-postcode://selected?data=' + encodeURIComponent(payload);
      }

      new kakao.Postcode({
        width: '100%',
        height: '100%',
        oncomplete: function(data) {
          sendSelectedAddress(data);
        }
      }).embed(document.getElementById('postcode'));
    </script>
  </body>
</html>
`;

function buildWeatherPlanQuestion(
  visitDay: RecommendationAnswerValue | undefined,
): RecommendationQuestion {
  return {
    id: 'weather',
    prompt: `${formatVisitWindowForWeatherQuestion(
      visitDay,
    )} 날씨를 어떻게 반영할까요?`,
    options: [
      {
        label: '날씨 괜찮으면 야외도 좋아요',
        value: 'weather_outdoor_if_suitable',
      },
      { label: '날씨 상관없이 실내로 갈래요', value: 'weather_prefer_indoor' },
      { label: '날씨 상관없이 야외가 좋아요', value: 'weather_prefer_outdoor' },
    ],
  };
}

function coreRecommendationQuestions(
  answers: RecommendationAnswerMap,
  userHomeAddress?: UserHomeAddress,
  departureAddress?: UserHomeAddress,
) {
  const homeAddressRegionValue =
    userHomeAddress && regionAnswerValueFromAddress(userHomeAddress);
  const homeAddressOption: RecommendationQuestionOption[] =
    userHomeAddress && homeAddressRegionValue
      ? [
          {
            label: `${formatShortHomeAddress(userHomeAddress)} 기준`,
            value: homeAddressRegionValue,
          },
        ]
      : [];

  return [
    {
      id: 'startRegion',
      prompt: '출발지를 선택해주세요',
      options: [
        ...homeAddressOption,
        {
          label: departureAddress
            ? `${formatShortHomeAddress(departureAddress)} 기준`
            : '출발지 입력',
          value: 'departure_input',
        },
      ],
    },
    {
      id: 'visitDay',
      prompt: '언제쯤 갈 생각인가요?',
      options: [
        { label: '1-2일 안에', value: 'visit_soon' },
        { label: '이번 주말', value: 'visit_this_weekend' },
        { label: '다음 주', value: 'visit_next_week' },
        { label: '날짜는 유연해요', value: 'visit_flexible' },
      ],
    },
    buildWeatherPlanQuestion(answers.visitDay),
    {
      id: 'mobility',
      prompt: '차로 이동할 수 있나요?',
      options: [
        { label: '가능해요', value: 'mobility_car' },
        { label: '대중교통이 좋아요', value: 'mobility_transit' },
        { label: '가까운 곳만', value: 'mobility_nearby' },
      ],
    },
    {
      id: 'vibe',
      prompt: '오늘은 어떤 분위기가 좋으세요?',
      options: [
        { label: '한적한 곳', value: 'vibe_quiet' },
        { label: '활기찬 곳', value: 'vibe_lively' },
        { label: '상관없어요', value: 'vibe_any' },
      ],
    },
    {
      id: 'priceComfort',
      prompt: '입장료는 어느 정도 괜찮으세요?',
      options: [
        { label: '무료 위주', value: 'price_free' },
        { label: '저렴하면 괜찮아요', value: 'price_low' },
        { label: '유료도 괜찮아요', value: 'price_any' },
      ],
    },
    {
      id: 'reservationComfort',
      prompt: '예약이 필요한 행사도 괜찮으세요?',
      options: [
        { label: '예약 없이 가고 싶어요', value: 'reservation_none' },
        { label: '예약 가능하면 괜찮아요', value: 'reservation_ok' },
        { label: '상관없어요', value: 'reservation_any' },
      ],
    },
  ] satisfies RecommendationQuestion[];
}

const TAB_ORDER: Tab[] = ['home', 'explore'];

function App() {
  return (
    <MobileLayoutProvider>
      <BabyrooApp />
    </MobileLayoutProvider>
  );
}

type ExploreEventSnapshot = {
  queryKey: string;
  events: BabyrooEvent[];
};

type ExploreEventRequest = {
  queryKey: string;
  status: 'loading' | 'success' | 'failed';
  retrying: boolean;
};

const exploreLoadFailure = '행사 목록을 불러오지 못했어요';
const exploreSavedResults = '이전에 불러온 행사예요';

function BabyrooApp() {
  const bottomInset = useBottomSafeAreaInset();
  const { top: topInset } = useSafeAreaInsets();
  const [user, setUser] = useState<User>(currentUser);
  const latestUserRef = useRef(user);
  latestUserRef.current = user;
  const settingsCloseRef = useRef<(() => void) | null>(null);
  const [userLoaded, setUserLoaded] = useState(false);
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [browsingAsGuest, setBrowsingAsGuest] = useState(false);
  const [tab, setTab] = useState<Tab>('explore');
  const [exploreHeaderExpanded, setExploreHeaderExpanded] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<{
    event: BabyrooEvent;
    previouslyLoaded: boolean;
  } | null>(null);
  const [eventSnapshot, setEventSnapshot] = useState<ExploreEventSnapshot>();
  const events = eventSnapshot?.events ?? eventsNewestFirst;
  const [selectedRecommendationSession, setSelectedRecommendationSession] =
    useState<RecommendationSession | null>(null);
  const [notificationSession, setNotificationSession] =
    useState<RecommendationSession | null>(null);
  const [retryRequest, setRetryRequest] =
    useState<RecommendationSession | null>(null);
  const handleRetryStarted = useCallback(() => setRetryRequest(null), []);
  const [filterOpen, setFilterOpen] = useState(false);
  const [creditStatusOpen, setCreditStatusOpen] = useState(false);
  const pricing = useRecommendationQuote(authSession?.apiAccessToken,
    (tab === 'home' || !!selectedRecommendationSession) && !creditStatusOpen);
  const refreshPricing = pricing.refresh;
  const [retryPrice, setRetryPrice] = useState<number>();
  const [exploreFilters, setExploreFilters] = useState<ExploreFilters>(
    defaultExploreFilters,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const skipNextUserSaveRef = useRef(false);
  const selectionEditedRef = useRef(false);
  const { enqueue: updateUserProfileOnBabyrooApi, save: saveProfilePatch } = useProfileSync(authSession?.apiAccessToken);
  const apiLoginAttemptedRef = useRef(false);
  const apiUserHydrationAttemptedRef = useRef(false);
  const notificationAuthRef = useRef(authSession);
  notificationAuthRef.current = authSession;
  const unregisterNotifications = useRecommendationNotifications(authSession, async (sessionId, status) => {
    const accessToken = authSession?.apiAccessToken;
    if (!accessToken) return;
    const session = await new RemoteRecommendationService({ accessToken }).getSession(sessionId);
    if (notificationAuthRef.current?.apiAccessToken !== accessToken) return;
    if (!session) throw new Error('Recommendation not found');
    refreshPricing();
    setNotificationSession(current => latestRecommendationState(current, session));
    setSelectedEvent(null);
    setSettingsOpen(false);
    setFilterOpen(false);
    setCreditStatusOpen(false);
    setTab('home');
    setSelectedRecommendationSession(current =>
      status === 'success' && session.status === 'success'
        ? latestRecommendationState(current, session)
        : null,
    );
  });
  const renderTabScreen = (
    screenTab: Tab,
    navigateToTab: (tab: Tab) => void,
  ) => {
    if (screenTab === 'home') {
      return (
        <View style={styles.recommendationPane}>
          <View
            style={styles.fixedBrandHeader}
            testID="fixed-brand-header"
            pointerEvents={filterOpen ? 'none' : 'auto'}
            accessibilityElementsHidden={filterOpen}
            importantForAccessibility={
              filterOpen ? 'no-hide-descendants' : 'auto'
            }
          >
            <BrandHeader hidden={exploreHeaderExpanded} onOpenSettings={openSettings} />
          </View>
          {!authSession ? (
            <AuthRequiredScreen
              bottomInset={bottomInset}
              onSignIn={handleGoogleSignIn}
            />
          ) : (
            <HomeScreen
              active={tab === 'home'}
              notificationSession={notificationSession}
              pricing={pricing}
              retryPrice={retryPrice}
              retryRequest={retryRequest}
              onRetryStarted={handleRetryStarted}
              authSession={authSession}
              events={events}
              user={user}
              onChangeAuthSession={setAuthSession}
              onOpenCredits={() => setCreditStatusOpen(true)}
              onOpenRecommendationDetail={openRecommendationDetail}
              onOpenSettings={openSettings}
              bottomInset={bottomInset}
            />
          )}
        </View>
      );
    }

    if (screenTab === 'explore') {
      return (
        <ExploreScreen
          active={tab === 'explore' && !filterOpen && !selectedEvent && !selectedRecommendationSession}
          eventSnapshot={eventSnapshot}
          onLoadEvents={setEventSnapshot}
          user={user}
          filters={exploreFilters}
          onOpenEvent={openDetail}
          onOpenFilter={() => setFilterOpen(true)}
          onOpenRecommendation={() => {
            navigateToTab('home');
          }}
          onOpenSettings={openSettings}
          sharedBrandHeader={exploreHeaderExpanded}
          onHeaderExpandedChange={setExploreHeaderExpanded}
          onToggleEventType={eventType =>
            setExploreFilters(previousFilters => ({
              ...previousFilters,
              exploreEventTypes: toggleExploreEventType(
                previousFilters.exploreEventTypes,
                eventType,
              ),
            }))
          }
          bottomInset={bottomInset}
        />
      );
    }

    return null;
  };
  useEffect(() => {
    let mounted = true;

    Promise.all([loadUser(), loadAuthSession()])
      .then(([savedUser, savedAuthSession]) => {
        if (mounted) {
          setUser(savedUser);
          setAuthSession(savedAuthSession);
        }
      })
      .finally(() => {
        if (mounted) {
          setUserLoaded(true);
          setAuthLoaded(true);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);


  useEffect(() => {
    if (!selectionEditedRef.current) return;
    selectionEditedRef.current = false;
    updateUserProfileOnBabyrooApi({ activeChildIds: user.activeChildIds });
  }, [user.activeChildIds, updateUserProfileOnBabyrooApi]);

  useEffect(() => {
    if (userLoaded && authSession) {
      if (skipNextUserSaveRef.current) {
        skipNextUserSaveRef.current = false;
        return;
      }

      saveUser(user).catch(() => undefined);
    }
  }, [authSession, user, userLoaded]);

  useEffect(() => {
    if (
      !authLoaded ||
      !authSession ||
      authSession.apiAccessToken ||
      apiLoginAttemptedRef.current
    ) {
      return;
    }

    apiLoginAttemptedRef.current = true;

    loginWithBabyrooApi(authSession)
      .then(apiAuth => {
        const apiSession: AuthSession = {
          ...authSession,
          apiAccessToken: apiAuth.accessToken,
          apiUserId: apiAuth.user.id,
        };

        setAuthSession(apiSession);
        return Promise.all([
          saveAuthSession(apiSession),
          hydrateUserFromBabyrooApi(apiAuth.accessToken),
        ]);
      })
      .catch(error => {
        Alert.alert(
          '서버 연결 실패',
          error instanceof Error
            ? error.message
            : 'Babyroo 서버에 로그인하지 못했습니다.',
        );
      });
  }, [authLoaded, authSession]);

  useEffect(() => {
    if (
      !authLoaded ||
      !userLoaded ||
      !authSession ||
      !authSession.apiAccessToken ||
      apiUserHydrationAttemptedRef.current
    ) {
      return;
    }

    apiUserHydrationAttemptedRef.current = true;

    hydrateUserFromBabyrooApi(authSession.apiAccessToken).catch(() => {
      loginWithBabyrooApi(authSession)
        .then(apiAuth => {
          const apiSession: AuthSession = {
            ...authSession,
            apiAccessToken: apiAuth.accessToken,
            apiUserId: apiAuth.user.id,
          };

          setAuthSession(apiSession);
          return Promise.all([
            saveAuthSession(apiSession),
            hydrateUserFromBabyrooApi(apiAuth.accessToken),
          ]);
        })
        .catch(error => {
          console.warn('[Babyroo API] failed to hydrate current user', error);
        });
    });
  }, [authLoaded, authSession, userLoaded]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (creditStatusOpen) {
          setCreditStatusOpen(false);
          refreshPricing();
          return true;
        }
        if (filterOpen) {
          setFilterOpen(false);
          return true;
        }

        if (selectedEvent) {
          setSelectedEvent(null);
          return true;
        }

        if (selectedRecommendationSession) {
          setSelectedRecommendationSession(null);
          return true;
        }

        if (settingsOpen) {
          settingsCloseRef.current?.();
          return true;
        }

        if (tab !== 'explore') {
          setTab('explore');
          return true;
        }

        return false;
      },
    );

    return () => subscription.remove();
  }, [
    creditStatusOpen, refreshPricing, filterOpen,
    selectedEvent,
    selectedRecommendationSession,
    settingsOpen,
    tab,
  ]);

  useEffect(() => {
    const token = authSession?.apiAccessToken;
    if (!token || selectedRecommendationSession?.status !== 'loading') return;
    const service = new RemoteRecommendationService({accessToken: token});
    let live = true;
    const timer = setInterval(() => {
      service.getSession(selectedRecommendationSession.id).then(session => {
        if (live && session.status !== 'loading') {
          setSelectedRecommendationSession(current => current?.id === session.id
            ? latestRecommendationState(current, session) : current);
          setNotificationSession(current => latestRecommendationState(current, session));
          refreshPricing();
        }
      }).catch(() => {});
    }, 10000);
    return () => { live = false; clearInterval(timer); };
  }, [authSession?.apiAccessToken, selectedRecommendationSession, refreshPricing]);

  const openSessionId = selectedRecommendationSession?.id;
  const openSessionLocked = selectedRecommendationSession?.extraResults?.unlocked === false;
  useEffect(() => {
    const accessToken = authSession?.apiAccessToken;
    if (!openSessionId || !openSessionLocked || !accessToken || creditStatusOpen) return;

    let active = true;
    const service = new RemoteRecommendationService({ accessToken });
    const refresh = () => {
      service.getSession(openSessionId).then(session => {
        if (!active || notificationAuthRef.current?.apiAccessToken !== accessToken) return;
        setSelectedRecommendationSession(current => current?.id === session.id
          ? latestRecommendationState(current, session) : current);
        setNotificationSession(current => latestRecommendationState(current, session));
      }).catch(() => {});
    };
    refresh();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
    });
    return () => { active = false; subscription.remove(); };
  }, [authSession?.apiAccessToken, openSessionId, openSessionLocked, creditStatusOpen]);

  const unlockRecommendation = async (sessionId: string) => {
    const accessToken = authSession?.apiAccessToken;
    if (!accessToken) return;
    const session = await new RemoteRecommendationService({ accessToken }).unlockSession(sessionId);
    if (notificationAuthRef.current?.apiAccessToken !== accessToken) return;
    setSelectedRecommendationSession(current => current?.id === session.id
      ? latestRecommendationState(current, session) : current);
    setNotificationSession(current => latestRecommendationState(current, session));
    refreshPricing();
    AccessibilityInfo.announceForAccessibility('추가 추천을 열었어요.');
  };

  const openDetail = (event: BabyrooEvent, previouslyLoaded = false) => {
    setSelectedEvent({ event, previouslyLoaded });
    setFilterOpen(false);
    setSettingsOpen(false);
  };

  const closeDetail = () => setSelectedEvent(null);

  const openRecommendationDetail = (session: RecommendationSession) => {
    refreshPricing();
    setSelectedRecommendationSession(current => latestRecommendationState(current, session));
    setFilterOpen(false);
    setSettingsOpen(false);
  };

  const closeRecommendationDetail = () =>
    setSelectedRecommendationSession(null);

  const handleGoogleSignIn = async () => {
    const result = await signInWithGoogle();

    if (result.status === 'cancelled') {
      return;
    }

    if (result.status === 'failed') {
      Alert.alert('로그인 실패', result.message);
      return;
    }

    const nextUser =
      user.id === currentUser.id
        ? createUserProfile({
            id: `google-${result.session.providerUserId}`,
            displayName: '',
          })
        : user;

    let apiSession: AuthSession;

    try {
      const apiAuth = await loginWithBabyrooApi(result.session);
      apiSession = {
        ...result.session,
        apiAccessToken: apiAuth.accessToken,
        apiUserId: apiAuth.user.id,
      };
    } catch (error) {
      Alert.alert(
        '서버 연결 실패',
        error instanceof Error
          ? error.message
          : 'Babyroo 서버에 로그인하지 못했습니다.',
      );
      return;
    }

    const serverUser = await getCurrentUserFromBabyrooApi(
      apiSession.apiAccessToken!,
    ).catch(() => null);

    await saveAuthSession(apiSession);
    await saveUser(serverUser ?? nextUser);
    setAuthSession(apiSession);
    setBrowsingAsGuest(false);
    setUser(serverUser ?? nextUser);
  };

  const completeOnboarding = async (nextUser: User) => {
    const savedUser = await saveUserProfileToBabyrooApi(nextUser);
    await saveUser(savedUser);
    setUser(savedUser);
  };

  const signOut = async () => {
    notificationAuthRef.current = null;
    await unregisterNotifications().catch(() => undefined);
    await signOutFromGoogle().catch(() => undefined);
    await clearAuthSession().catch(() => undefined);
    await clearSavedUser().catch(() => undefined);
    skipNextUserSaveRef.current = true;
    apiLoginAttemptedRef.current = false;
    apiUserHydrationAttemptedRef.current = false;
    setAuthSession(null);
    setNotificationSession(null);
    setRetryRequest(null);
    setUser(cloneUser(currentUser));
    setBrowsingAsGuest(false);
    setSettingsOpen(false);
    setFilterOpen(false);
    setSelectedEvent(null);
    setSelectedRecommendationSession(null);
  };

  const openSettings = () => {
    if (!authSession) {
      setBrowsingAsGuest(false);
      return;
    }

    setFilterOpen(false);
    setSettingsOpen(true);
  };

  const closeSettings = () => setSettingsOpen(false);

  const promptedSchoolYear = useRef<string | null>(null);
  useEffect(() => {
    if (!authSession || (!settingsOpen && tab !== 'home')) return;
    const year = schoolYearForDate(seoulCalendarDate());
    const key = `${user.id}/${year}`;
    if (promptedSchoolYear.current === key ||
        !user.children.some(child => child.schoolYear != null && child.schoolYear !== year)) return;
    let active = true;
    schoolConfirmationDismissed(user.id, year).then(dismissed => {
      if (!active || dismissed) return;
      promptedSchoolYear.current = key;
      const dismiss = () => { void dismissSchoolConfirmation(user.id, year).catch(() => undefined); };
      Alert.alert('학교 정보 확인', `${year}학년도 학교 정보를 확인해 주세요.`, [
        { text: '나중에', style: 'cancel', onPress: dismiss },
        { text: '아이 설정', onPress: () => { dismiss(); setSettingsOpen(true); } },
      ]);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [authSession, settingsOpen, tab, user]);

  const hydrateUserFromBabyrooApi = async (accessToken: string) => {
    const serverUser = await getCurrentUserFromBabyrooApi(accessToken);
    await saveUser(serverUser);
    setUser(serverUser);
    return serverUser;
  };

  const saveUserProfileToBabyrooApi = async (nextUser: User) => {
    if (!authSession?.apiAccessToken) {
      return nextUser;
    }

    let serverUser = await updateCurrentUserInBabyrooApi({
      accessToken: authSession.apiAccessToken,
      user: {
        displayName: nextUser.displayName,
        homeAddress: nextUser.homeAddress,
        homeRegion: nextUser.homeRegion,
        preferredLocalities: nextUser.preferredLocalities,
      },
    });

    if (serverUser.children.length === 0 && nextUser.children.length > 0) {
      const child = nextUser.children[0];
      await createChildInBabyrooApi({
        accessToken: authSession.apiAccessToken,
        child: {
          birthDate: child.birthDate,
          gender: child.gender,
          nickname: child.nickname,
          schoolStatus: child.schoolStatus,
          elemGrade: child.elemGrade,
          schoolYear: child.schoolYear,
        },
      });
      serverUser = await getCurrentUserFromBabyrooApi(
        authSession.apiAccessToken,
      );
    }

    return serverUser;
  };


  const updateHomeRegion = (homeRegion: string) => {
    setUser(previousUser => ({ ...previousUser, homeRegion }));
    updateUserProfileOnBabyrooApi({ homeRegion });
  };

  const updateHomeAddress = (homeAddress?: UserHomeAddress) => {
    const homeRegion = homeAddress?.sido
      ? regionFromAddressSido(homeAddress.sido)
      : user.homeRegion;

    setUser(previousUser => ({
      ...previousUser,
      homeAddress,
      homeRegion,
    }));
    updateUserProfileOnBabyrooApi({ homeAddress, homeRegion });
  };

  const updateDisplayName = (displayName: string) => {
    setUser(previousUser => ({ ...previousUser, displayName }));
    updateUserProfileOnBabyrooApi({ displayName });
  };

  const addChild = async (child: Omit<Child, 'id'>) => {
    if (child.schoolStatus && authSession?.apiAccessToken) {
      const token = authSession.apiAccessToken;
      const created = await createChildInBabyrooApi({ accessToken: token, child });
      setUser(previous => ({
        ...previous,
        children: [...previous.children, created],
        activeChildIds: [...previous.activeChildIds, created.id],
      }));
      return created.id;
    }
    const id = `child-${Date.now()}`;

    setUser(previousUser => {
      return {
        ...previousUser,
        children: [...previousUser.children, { id, ...child }],
        activeChildIds: [...previousUser.activeChildIds, id],
      };
    });

    if (authSession?.apiAccessToken) {
      createChildInBabyrooApi({
        accessToken: authSession.apiAccessToken,
        child,
      })
        .then(() => getCurrentUserFromBabyrooApi(authSession.apiAccessToken!))
        .then(serverUser => {
          setUser(serverUser);
          return saveUser(serverUser);
        })
        .catch(error => {
          console.warn('[Babyroo API] failed to create child', error);
        });
    }

    return id;
  };

  const updateChild = async (
    childId: string,
    childPatch: Partial<Omit<Child, 'id'>>,
  ) => {
    const hasSchool = childPatch.schoolStatus !== undefined;
    if (hasSchool && authSession?.apiAccessToken) {
      try {
        const confirmed = await updateChildInBabyrooApi({
          accessToken: authSession.apiAccessToken, childId, childPatch,
        });
        childPatch = {
          schoolStatus: confirmed.schoolStatus, elemGrade: confirmed.elemGrade, schoolYear: confirmed.schoolYear,
        };
      } catch (error) {
        Alert.alert('학교 정보를 저장하지 못했어요', '다시 시도할 수 있어요.', [
          { text: '닫기', style: 'cancel' },
          { text: '다시 시도', onPress: () => void updateChild(childId, childPatch) },
        ]);
        return;
      }
    }
    setUser(previousUser => ({
      ...previousUser,
      children: previousUser.children.map(child =>
        child.id === childId ? { ...child, ...childPatch } : child,
      ),
    }));

    if (!hasSchool && authSession?.apiAccessToken) {
      updateChildInBabyrooApi({
        accessToken: authSession.apiAccessToken,
        childId,
        childPatch,
      }).catch(error => {
        console.warn('[Babyroo API] failed to update child', error);
      });
    }
  };

  const removeChild = (childId: string) => {
    setUser(previousUser => {
      if (previousUser.children.length <= 1) {
        return previousUser;
      }

      const children = previousUser.children.filter(
        child => child.id !== childId,
      );
      const activeChildIds = previousUser.activeChildIds.filter(
        id => id !== childId,
      );

      return {
        ...previousUser,
        children,
        activeChildIds:
          activeChildIds.length > 0 ? activeChildIds : [children[0].id],
      };
    });

    if (authSession?.apiAccessToken) {
      deleteChildFromBabyrooApi({
        accessToken: authSession.apiAccessToken,
        childId,
      }).catch(error => {
        console.warn('[Babyroo API] failed to delete child', error);
      });
    }
  };

  const toggleActiveChild = (childId: string, included?: boolean) => {
    selectionEditedRef.current = true;
    setUser(previousUser => {
      const wasIncluded = previousUser.activeChildIds.includes(childId);
      const nextIncluded = included ?? !wasIncluded;
      if (nextIncluded === wasIncluded) return previousUser;
      const activeChildIds = nextIncluded
        ? [...previousUser.activeChildIds, childId]
        : previousUser.activeChildIds.filter(id => id !== childId);
      if (activeChildIds.length === 0) return previousUser;
      return { ...previousUser, activeChildIds };
    });
  };

  const saveActiveChildren = async (activeChildIds: string[]) => {
    selectionEditedRef.current = false;
    const accountId = authSession?.providerUserId;
    const accessToken = authSession?.apiAccessToken;
    if (activeChildIds.length === 0 || activeChildIds.some(id => !latestUserRef.current.children.some(child => child.id === id))) {
      throw new Error('Invalid child selection');
    }
    if (accessToken) await saveProfilePatch({ activeChildIds });
    if (notificationAuthRef.current?.providerUserId !== accountId) throw new Error('Login session changed');
    await saveUser({ ...latestUserRef.current, activeChildIds });
    if (notificationAuthRef.current?.providerUserId !== accountId) throw new Error('Login session changed');
    setUser(previous => ({ ...previous, activeChildIds }));
  };

  const resetUser = () => {
    Alert.alert(
      '사용자 정보 초기화',
      '보호자 이름, 아이 정보, 추천 기준을 처음 상태로 되돌릴까요?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '초기화',
          style: 'destructive',
          onPress: async () => {
            await clearSavedUser().catch(() => undefined);
            skipNextUserSaveRef.current = true;
            setUser(
              authSession
                ? createUserProfile({
                    id: `google-${authSession.providerUserId}`,
                    displayName: '',
                  })
                : cloneUser(currentUser),
            );
            setSettingsOpen(false);
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      {!authLoaded || !userLoaded ? (
        <View style={styles.authScreen}>
          <Text style={styles.pageTitle}>Babyroo</Text>
          <Text style={styles.pageSubtitle}>앱을 준비하고 있어요.</Text>
        </View>
      ) : !authSession && !browsingAsGuest ? (
        <AuthScreen
          onBrowse={() => setBrowsingAsGuest(true)}
          onSignIn={handleGoogleSignIn}
        />
      ) : authSession && !isUserProfileComplete(user) ? (
        <OnboardingScreen
          authSession={authSession}
          initialUser={user}
          onComplete={completeOnboarding}
          onSignOut={signOut}
        />
      ) : settingsOpen ? (
        <SettingsScreen
          user={user}
          onBack={closeSettings}
          closeRequestRef={settingsCloseRef}
          onSaveChildren={saveActiveChildren}
          onAddChild={addChild}
          onRemoveChild={removeChild}
          onUpdateChild={updateChild}
          onUpdateDisplayName={updateDisplayName}
          onUpdateHomeAddress={updateHomeAddress}
          onSelectRegion={updateHomeRegion}
          onResetUser={resetUser}
          onSignOut={signOut}
        />
      ) : (
        <>
          <View
            style={styles.tabShell}
            testID="tab-shell"
            accessibilityElementsHidden={creditStatusOpen || Boolean(selectedRecommendationSession)}
            importantForAccessibility={creditStatusOpen || selectedRecommendationSession ? 'no-hide-descendants' : 'auto'}
          >
          <SwipeableTabs
            activeTab={tab}
            onChangeTab={setTab}
            renderBottomNavigation={({ activeTab, navigateToTab }) =>
              filterOpen ? null : (
                <BottomTabs
                  activeTab={activeTab}
                  bottomInset={bottomInset}
                  onChange={navigateToTab}
                />
              )
            }
            renderTab={(screenTab, { navigateToTab }) =>
              renderTabScreen(screenTab, navigateToTab)
            }
            tabOrder={TAB_ORDER}
          />
          {exploreHeaderExpanded && !selectedEvent && !selectedRecommendationSession && (
            <View
              testID="stationary-tab-header"
              style={[styles.fixedBrandHeader, styles.stationaryTabHeader]}
              pointerEvents={filterOpen ? 'none' : 'auto'}
              accessibilityElementsHidden={filterOpen}
              importantForAccessibility={filterOpen ? 'no-hide-descendants' : 'auto'}
            >
              <BrandHeader onOpenSettings={openSettings} />
            </View>
          )}
          </View>
          {filterOpen ? (
            <FilterSheet
              user={user}
              isSignedIn={Boolean(authSession)}
              onSignIn={handleGoogleSignIn}
              onOpenSettings={openSettings}
              onToggleChild={toggleActiveChild}
              filters={exploreFilters}
              bottomInset={bottomInset}
              onChangeFilters={setExploreFilters}
              onClose={() => setFilterOpen(false)}
            />
          ) : null}
          {selectedRecommendationSession ? (
            <RecommendationSessionDetail
              key={selectedRecommendationSession.id}
              onUnlock={() => unlockRecommendation(selectedRecommendationSession.id)}
              onOpenCredits={() => setCreditStatusOpen(true)}
              covered={creditStatusOpen || Boolean(selectedEvent)}
              bottomInset={bottomInset}
              events={events}
              session={selectedRecommendationSession}
              topInset={topInset}
              onBack={closeRecommendationDetail}
              onOpenEvent={openDetail}
              retryLabel={quoteAction(pricing)}
              retryDisabled={!pricing.quote && !pricing.failed}
              onRetry={() => {
                if (!pricing.quote) { refreshPricing(); return; }
                if (pricing.quote.price.pendingSessionId) {
                  new RemoteRecommendationService({accessToken: authSession?.apiAccessToken})
                    .getSession(pricing.quote.price.pendingSessionId).then(openRecommendationDetail).catch(pricing.refresh);
                  return;
                }
                if (pricing.quote.available < pricing.quote.price.expectedCost) { setCreditStatusOpen(true); return; }
                setRetryPrice(pricing.quote.price.expectedCost);
                setRetryRequest(selectedRecommendationSession);
                closeRecommendationDetail();
              }}
            />
          ) : null}
          {creditStatusOpen && authSession ? (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background, zIndex: 20 }]}>
              <CreditStatusScreen accessToken={authSession.apiAccessToken}
                onBack={() => { refreshPricing(); setCreditStatusOpen(false); }} />
            </View>
          ) : null}
          {selectedEvent ? (
            <EventDetail
              event={selectedEvent.event}
              previouslyLoaded={selectedEvent.previouslyLoaded}
              bottomInset={bottomInset}
              topInset={topInset}
              accessToken={authSession?.apiAccessToken}
              onSignIn={handleGoogleSignIn}
              onBack={closeDetail}
            />
          ) : null}
        </>
      )}
    </SafeAreaView>
  );
}

function AuthScreen({ onBrowse, onSignIn }: {
  onBrowse?: () => void;
  onSignIn: () => Promise<void>;
}) {
  const bottomInset = useBottomSafeAreaInset();
  return <AuthWelcome bottomPadding={bottomInset + 24} onBrowse={onBrowse} onSignIn={onSignIn} />;
}

function AuthRequiredScreen({ bottomInset, onSignIn }: {
  bottomInset: number;
  onSignIn: () => Promise<void>;
}) {
  return <AuthWelcome recommendation bottomPadding={bottomInset + TAB_SCREEN_BOTTOM_PADDING} onSignIn={onSignIn} />;
}

function BrandHeader({ onOpenSettings, hidden = false }: { onOpenSettings: () => void; hidden?: boolean }) {
  return (
    <View style={[styles.brandHeader, hidden && styles.coveredBrandHeader]} pointerEvents={hidden ? 'none' : 'auto'}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}>
      <Text style={styles.brandWordmark}>babyroo</Text>
      <HeaderActions compact onOpenSettings={onOpenSettings} />
    </View>
  );
}

const feedbackEmail = 'hans.tyranos@gmail.com';

async function openFeedbackEmail() {
  const subject = encodeURIComponent('베이비루 앱 의견');

  try {
    await Linking.openURL(`mailto:${feedbackEmail}?subject=${subject}`);
  } catch {
    Alert.alert('메일 앱을 열 수 없어요', feedbackEmail);
  }
}

function HeaderActions({
  compact = false,
  onOpenSettings,
}: {
  compact?: boolean;
  onOpenSettings: () => void;
}) {
  const buttonStyle = ({ pressed }: { pressed: boolean }) => [
    styles.mastheadIconButton,
    compact && styles.exploreCompactIconButton,
    pressed && styles.outlineControlPressed,
  ];
  const hitSlop = compact ? 2 : 3;

  return (
    <View style={[styles.headerActions, compact && styles.exploreHeaderActions]}>
      <Pressable
        style={buttonStyle}
        hitSlop={hitSlop}
        onPress={openFeedbackEmail}
        accessibilityLabel="의견 보내기"
        accessibilityRole="button"
      >
        <Image
          source={require('./assets/icons/header/mail.png')}
          style={[styles.mastheadIcon, compact && styles.exploreActionGlyph]}
          accessible={false}
        />
      </Pressable>
      <Pressable
        style={buttonStyle}
        hitSlop={hitSlop}
        onPress={onOpenSettings}
        accessibilityLabel="Open user settings"
        accessibilityRole="button"
      >
        <Image
          source={require('./assets/icons/header/settings.png')}
          style={[styles.mastheadIcon, compact && styles.exploreActionGlyph]}
          accessible={false}
        />
      </Pressable>
    </View>
  );
}

function OnboardingScreen({
  authSession,
  initialUser,
  onComplete,
  onSignOut,
}: {
  authSession: AuthSession;
  initialUser: User;
  onComplete: (user: User) => Promise<void>;
  onSignOut: () => Promise<void>;
}) {
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState(
    initialUser.displayName || authSession.displayName,
  );
  const [childNickname, setChildNickname] = useState(
    initialUser.children[0]?.nickname ?? '',
  );
  const [childBirthDate, setChildBirthDate] = useState(
    initialUser.children[0]?.birthDate ?? formatDateInput(defaultBirthDate()),
  );
  const [childGender, setChildGender] = useState<ChildGender>(
    initialUser.children[0]?.gender ?? 'unknown',
  );
  const [school, setSchool] = useState<ChildSchool>(initialUser.children[0] ?? {});
  const [homeRegion, setHomeRegion] = useState(initialUser.homeRegion);
  const [homeAddress, setHomeAddress] = useState<UserHomeAddress | undefined>(
    initialUser.homeAddress,
  );
  const [postcodeOpen, setPostcodeOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const canProceed =
    step === 0
      ? displayName.trim().length > 0
      : step === 1
      ? childNickname.trim().length > 0 && isValidDateInput(childBirthDate)
      : true;

  const goNext = async () => {
    if (!canProceed) {
      return;
    }

    if (step < 2) {
      setStep(previousStep => previousStep + 1);
      return;
    }

    const childId = initialUser.children[0]?.id ?? `child-${Date.now()}`;
    const nextUser: User = {
      ...initialUser,
      id: `google-${authSession.providerUserId}`,
      displayName: displayName.trim(),
      children: [
        {
          id: childId,
          nickname: childNickname.trim(),
          birthDate: childBirthDate,
          gender: childGender,
          schoolStatus: school.schoolStatus,
          elemGrade: school.elemGrade,
          schoolYear: school.schoolYear,
        },
      ],
      activeChildIds: [childId],
      homeRegion,
      homeAddress,
    };

    setSaving(true);
    await onComplete(nextUser).finally(() => setSaving(false));
  };

  return (
    <ScrollView contentContainerStyle={styles.onboardingScreen}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.eyebrow}>회원가입</Text>
          <Text style={styles.pageTitle}>추천 준비를 마칠게요</Text>
        </View>
        <Pressable
          style={styles.textButton}
          onPress={onSignOut}
          accessibilityLabel="Sign out"
        >
          <Text style={styles.linkText}>로그아웃</Text>
        </Pressable>
      </View>

      <Text style={styles.onboardingStepText}>Step {step + 1} / 3</Text>

      {step === 0 ? (
        <View style={styles.settingsCard}>
          <Text style={styles.settingsLabel}>사용자 닉네임</Text>
          <Text style={styles.settingsTitle}>
            앱에서 사용할 이름을 알려주세요
          </Text>
          <TextInput
            style={styles.textInput}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="예: 로아 아빠"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="nickname"
          />
        </View>
      ) : null}

      {step === 1 ? (
        <View style={styles.settingsCard}>
          <Text style={styles.settingsLabel}>자녀 정보</Text>
          <Text style={styles.settingsTitle}>
            첫 추천에 사용할 아이 정보를 입력해주세요
          </Text>
          <TextInput
            style={styles.textInput}
            value={childNickname}
            onChangeText={setChildNickname}
            placeholder="아이 이름 또는 별명"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="nickname"
          />
          <TextInput
            style={styles.textInput}
            value={childBirthDate}
            onChangeText={value => setChildBirthDate(formatBirthDateInput(value))}
            placeholder="YYYYMMDD / YYYY-MM-DD"
            placeholderTextColor={colors.muted}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <View style={styles.wrapRow}>
            {(['unknown', 'female', 'male'] as ChildGender[]).map(gender => (
              <Pressable
                key={gender}
                onPress={() => setChildGender(gender)}
                accessibilityLabel={`Select child gender ${gender}`}
              >
                <Chip
                  label={formatGender(gender)}
                  selected={gender === childGender}
                />
              </Pressable>
            ))}
          </View>
          <SchoolPicker value={school} onChange={setSchool} />
        </View>
      ) : null}

      {step === 2 ? (
        <View style={styles.settingsCard}>
          <Text style={styles.settingsLabel}>거주지</Text>
          <Text style={styles.settingsTitle}>
            추천에 우선 반영할 주소를 설정해주세요
          </Text>
          <AddressSummaryCard
            homeAddress={homeAddress}
            onOpenPostcode={() => setPostcodeOpen(true)}
          />
          {homeAddress ? (
            <TextInput
              style={styles.textInput}
              value={homeAddress.detailAddress ?? ''}
              onChangeText={detailAddress =>
                setHomeAddress({
                  ...homeAddress,
                  detailAddress,
                })
              }
              placeholder="상세 주소 예: 101동 1203호"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              textContentType="fullStreetAddress"
            />
          ) : null}
          <Text style={styles.settingsMeta}>
            주소 검색이 어렵다면 지역만 선택해도 추천을 시작할 수 있어요.
          </Text>
          <View style={styles.wrapRow}>
            {['서울', '경기', '기타 지역'].map(region => (
              <Pressable key={region} onPress={() => setHomeRegion(region)}>
                <Chip label={region} selected={region === homeRegion} />
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      <PostcodeModal
        visible={postcodeOpen}
        onClose={() => setPostcodeOpen(false)}
        onSelect={nextAddress => {
          const keepDetailAddress = addressesShareSameBase(
            homeAddress,
            nextAddress,
          );

          setHomeAddress({
            ...nextAddress,
            detailAddress: keepDetailAddress
              ? homeAddress?.detailAddress
              : undefined,
          });
          setHomeRegion(regionFromAddressSido(nextAddress.sido));
          setPostcodeOpen(false);
        }}
      />

      <View style={styles.onboardingActions}>
        {step > 0 ? (
          <Pressable
            style={[styles.secondaryButton, styles.onboardingActionButton]}
            onPress={() =>
              setStep(previousStep => Math.max(previousStep - 1, 0))
            }
            accessibilityLabel="Previous onboarding step"
          >
            <Text style={styles.secondaryButtonText}>이전</Text>
          </Pressable>
        ) : null}
        <Pressable
          style={[
            styles.primaryButton,
            styles.onboardingActionButton,
            (!canProceed || saving) && styles.buttonDisabled,
          ]}
          onPress={goNext}
          disabled={!canProceed || saving}
          accessibilityLabel="Continue onboarding"
        >
          <Text style={styles.primaryButtonText}>
            {step === 2 ? (saving ? '저장 중...' : '시작하기') : '다음'}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function quoteAction({quote, failed}: ReturnType<typeof useRecommendationQuote>) {
  if (!quote) return failed ? '이용 조건 다시 확인하기' : '이용 조건 확인 중...';
  if (quote.price.pendingSessionId) return '진행 중인 추천 보기';
  if (quote.price.expectedCost === 0) return '오늘 무료로 추천받기';
  return quote.available < quote.price.expectedCost ? '크레딧 충전하기' : `${quote.price.expectedCost} 크레딧으로 추천받기`;
}

function HomeScreen({
  pricing, retryPrice,
  active,
  notificationSession,
  retryRequest,
  onRetryStarted,
  authSession,
  events,
  user,
  onChangeAuthSession,
  onOpenCredits,
  onOpenRecommendationDetail,
  onOpenSettings,
  bottomInset,
}: {
  pricing: ReturnType<typeof useRecommendationQuote>;
  retryPrice?: number;
  active: boolean;
  notificationSession: RecommendationSession | null;
  retryRequest: RecommendationSession | null;
  onRetryStarted: () => void;
  authSession: AuthSession;
  events: BabyrooEvent[];
  user: User;
  onChangeAuthSession: (session: AuthSession) => void;
  onOpenCredits: () => void;
  onOpenRecommendationDetail: (session: RecommendationSession) => void;
  onOpenSettings: () => void;
  bottomInset: number;
}) {
  const today = useLocalToday();
  const questionScroll = useRef<ScrollView>(null);
  const selectedChildren = sortChildrenByAge(getSelectedChildren(user));
  const [recommendationSessions, setRecommendationSessions] = useState<
    RecommendationSession[]
  >([]);
  const [selectedRecommendationSessionId, setSelectedRecommendationSessionId] =
    useState<string | null>(null);
  const [recommendationAnswers, setRecommendationAnswers] =
    useState<RecommendationAnswerMap>({});
  const recommendationHistoryLoadedRef = useRef<string | null>(null);
  const [recommendationFlowStep, setRecommendationFlowStep] = useState<
    'idle' | 'interview' | 'confirming'
  >('idle');
  const [creatingRecommendationSession, setCreatingRecommendationSession] =
    useState(false);
  const submissionLock = useRef(false);
  const [recommendationQuestionIndex, setRecommendationQuestionIndex] =
    useState(0);
  const [returnToConfirmationAfterAnswer, setReturnToConfirmationAfterAnswer] =
    useState(false);
  const submissionIdentity = useRef<{fingerprint: string; key: string} | null>(null);
  const [departureAddress, setDepartureAddress] = useState<
    UserHomeAddress | undefined
  >();
  const [departureAddressModalOpen, setDepartureAddressModalOpen] =
    useState(false);
  const recommendationQuestions = useMemo(
    () =>
      buildQuestionnaire(
        buildRecommendationQuestions(
          events,
          selectedChildren,
          recommendationAnswers,
          user.homeAddress,
          departureAddress,
        ),
        selectedChildren.length
          ? Math.min(
              ...selectedChildren.map(child =>
                calculateAgeMonths(child.birthDate),
              ),
            )
          : null,
      ),
    [
      departureAddress,
      events,
      recommendationAnswers,
      selectedChildren,
      user.homeAddress,
    ],
  );
  const currentRecommendationQuestion =
    recommendationQuestions[recommendationQuestionIndex];
  useEffect(() => {
    if (recommendationFlowStep !== 'idle') {
      questionScroll.current?.scrollTo({ y: 0, animated: false });
    }
  }, [recommendationQuestionIndex, recommendationFlowStep]);
  const latestRecommendationSession = recommendationSessions[0];
  const selectedRecommendationSession =
    recommendationSessions.find(
      session => session.id === selectedRecommendationSessionId,
    ) ?? latestRecommendationSession;
  const visibleRecommendationSessions = recommendationSessions.filter(
    session =>
      session.status === 'loading' ||
      session.status === 'failed' ||
      (session.status === 'success' && session.results.length > 0),
  );
  useEffect(() => {
    if (!notificationSession) return;
    setRecommendationSessions(previous => {
      const exists = previous.some(
        session => session.id === notificationSession.id,
      );
      return exists
        ? previous.map(session =>
            session.id === notificationSession.id ? latestRecommendationState(session, notificationSession) : session,
          )
        : [notificationSession, ...previous];
    });
  }, [notificationSession]);
  const recommendationCtaLabel = quoteAction(pricing);
  const quote = pricing.quote;
  const loadingRecommendationSessionIds = recommendationSessions
    .filter(session => session.status === 'loading')
    .map(session => session.id)
    .join('|');

  useEffect(() => {
    if (
      !authSession.apiAccessToken ||
      recommendationHistoryLoadedRef.current === authSession.apiAccessToken
    ) {
      return;
    }

    recommendationHistoryLoadedRef.current = authSession.apiAccessToken;

    new RemoteRecommendationService({
      accessToken: authSession.apiAccessToken,
    })
      .listSessions()
      .then(sessions => {
        setRecommendationSessions(previousSessions => [
          ...previousSessions.filter(
            session => !sessions.some(item => item.id === session.id),
          ),
          ...sessions.map(session => latestRecommendationState(
            previousSessions.find(previous => previous.id === session.id),
            session,
          )),
        ]);
        setSelectedRecommendationSessionId(
          previousId =>
            previousId ?? (sessions.length > 0 ? sessions[0].id : null),
        );
      })
      .catch(error => {
        console.warn(
          '[Babyroo API] failed to load recommendation sessions',
          error,
        );
      });
  }, [authSession.apiAccessToken]);

  useEffect(() => {
    if (!authSession.apiAccessToken || loadingRecommendationSessionIds === '') {
      return;
    }

    let cancelled = false;
    const service = new RemoteRecommendationService({
      accessToken: authSession.apiAccessToken,
    });

    const refreshLoadingSessions = async () => {
      const loadingIds = loadingRecommendationSessionIds.split('|');
      const settledSessions = await Promise.allSettled(
        loadingIds.map(sessionId => service.getSession(sessionId)),
      );

      if (cancelled) {
        return;
      }

      const refreshedSessions = settledSessions
        .map(result => (result.status === 'fulfilled' ? result.value : null))
        .filter(
          (session): session is RecommendationSession => session !== null,
        );

      if (refreshedSessions.length === 0) {
        return;
      }

      setRecommendationSessions(previousSessions =>
        previousSessions.map(session => {
          const refreshedSession = refreshedSessions.find(
            candidate => candidate.id === session.id,
          );

          return refreshedSession ? latestRecommendationState(session, refreshedSession) : session;
        }),
      );
    };

    refreshLoadingSessions().catch(error => {
      console.warn(
        '[Babyroo API] failed to refresh recommendation session',
        error,
      );
    });
    const interval = setInterval(refreshLoadingSessions, 10000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [authSession.apiAccessToken, loadingRecommendationSessionIds]);

  const startRecommendationInterview = () => {
    if (!quote) { pricing.refresh(); return; }
    if (quote.price.pendingSessionId) {
      new RemoteRecommendationService({accessToken: authSession.apiAccessToken})
        .getSession(quote.price.pendingSessionId).then(onOpenRecommendationDetail).catch(pricing.refresh);
      return;
    }
    if (quote.available < quote.price.expectedCost) {
      onOpenCredits();
      return;
    }

    setRecommendationAnswers({});
    setDepartureAddress(undefined);
    setRecommendationQuestionIndex(0);
    setReturnToConfirmationAfterAnswer(false);
    setRecommendationFlowStep('interview');
  };

  const requestRecommendation = async (
    answers: RecommendationAnswerMap,
    source?: RecommendationSession,
  ) => {
    if (!quote || quote.price.pendingSessionId || (source && retryPrice !== quote.price.expectedCost)) {
      pricing.refresh();
      Alert.alert('추천 이용 조건을 다시 확인해 주세요.');
      return;
    }
    if (quote.available < quote.price.expectedCost) { onOpenCredits(); return; }
    if (submissionLock.current) {
      return;
    }
    submissionLock.current = true;
    setCreatingRecommendationSession(true);
    let apiSession = authSession;

    if (!apiSession.apiAccessToken) {
      try {
        const apiAuth = await loginWithBabyrooApi(authSession);
        apiSession = {
          ...authSession,
          apiAccessToken: apiAuth.accessToken,
          apiUserId: apiAuth.user.id,
        };
        onChangeAuthSession(apiSession);
        await saveAuthSession(apiSession);
      } catch (error) {
        Alert.alert(
          '서버 연결 실패',
          error instanceof Error
            ? error.message
            : 'Babyroo 서버에 로그인하지 못했습니다.',
        );
        setCreatingRecommendationSession(false);
        submissionLock.current = false;
        return;
      }
    }

    const requestChildren = source
      ? source.selectedChildrenSnapshot?.length
        ? source.selectedChildrenSnapshot
        : user.children.filter(child => source.selectedChildIds.includes(child.id))
      : selectedChildren;
    if (
      source && source.selectedChildIds.some(
        id => !requestChildren.some(child => child.id === id),
      )
    ) {
      Alert.alert(
        '아이 정보를 확인해 주세요',
        '이 요청의 아이 정보를 다시 확인할 수 없어요. 아이를 선택하고 새 추천을 시작해 주세요.',
      );
      submissionLock.current = false;
      setCreatingRecommendationSession(false);
      return;
    }
    const preferences = source?.preferences ??
      answersToPreferences(
        answers,
        answers.startRegion === 'departure_input' ? departureAddress : user.homeAddress,
      );
    const { resolvedVisitRange: _priorVisitRange, ...requestPreferences } = preferences;
    const requestedAt = new Date().toISOString();

    const recommendationService = new RemoteRecommendationService({
      accessToken: apiSession.apiAccessToken,
      selectedChildren: requestChildren,
    });

    try {
      const fingerprint = JSON.stringify([user.id, source?.id, requestChildren, answers, requestPreferences, quote.price.expectedCost]);
      if (submissionIdentity.current?.fingerprint !== fingerprint) {
        submissionIdentity.current = {fingerprint, key: `rec-${Date.now()}-${Math.random().toString(36).slice(2)}`};
      }
      const createdSession = await recommendationService.createSession({
        expectedCost: quote.price.expectedCost,
        sessionId: submissionIdentity.current.key,
        userId: user.id,
        selectedChildIds: source?.selectedChildIds ??
          requestChildren.map(child => child.id),
        selectedChildren: requestChildren,
        answers,
        preferences: requestPreferences,
        client: {
          locale: 'ko-KR',
          timezone: 'Asia/Seoul',
          requestedAt,
        },
        debug: __DEV__,
      });

      submissionIdentity.current = null;
      setRecommendationSessions(previousSessions => [
        createdSession,
        ...previousSessions.filter(session => session.id !== createdSession.id),
      ]);
      setSelectedRecommendationSessionId(createdSession.id);
      setRecommendationFlowStep('idle');
    } catch (error) {
      if (
        error instanceof BabyrooApiError &&
        error.code === 'INSUFFICIENT_CREDITS'
      ) {
        Alert.alert(
          '크레딧이 부족해요',
          '크레딧을 충전한 뒤 다시 추천을 받아보세요.',
          [{ text: '확인', onPress: onOpenCredits }],
        );
        return;
      }

      Alert.alert(
        '추천 요청 실패',
        error instanceof Error
          ? error.message
          : '추천 요청을 서버에 저장하지 못했습니다.',
      );
    } finally {
      pricing.refresh();
      submissionLock.current = false;
      setCreatingRecommendationSession(false);
    }
  };
  const retryHandler = useRef(requestRecommendation);
  retryHandler.current = requestRecommendation;
  useEffect(() => {
    if (!retryRequest) return;
    onRetryStarted();
    retryHandler.current(
      recommendationSessionAnswers(retryRequest), retryRequest,
    ).catch(() => console.warn('[Babyroo] Could not retry recommendation.'));
  }, [retryRequest, onRetryStarted]);

  const answerRecommendationQuestion = (
    questionId: RecommendationQuestionId,
    value: RecommendationAnswerMap[RecommendationQuestionId],
  ) => {
    if (questionId === 'startRegion' && value === 'departure_input') {
      setDepartureAddressModalOpen(true);
      return;
    }

    if (questionId === 'startRegion' && user.homeAddress) {
      setDepartureAddress(user.homeAddress);
    }

    commitRecommendationAnswer(questionId, value);
  };

  const commitRecommendationAnswer = (
    questionId: RecommendationQuestionId,
    value: RecommendationAnswerMap[RecommendationQuestionId],
  ) => {
    const nextAnswers = {
      ...recommendationAnswers,
      [questionId]: value,
    };
    const nextIndex = recommendationQuestionIndex + 1;

    setRecommendationAnswers(nextAnswers);

    if (returnToConfirmationAfterAnswer) {
      setReturnToConfirmationAfterAnswer(false);
      setRecommendationFlowStep('confirming');
      return;
    }

    if (nextIndex >= recommendationQuestions.length) {
      setRecommendationFlowStep('confirming');
      return;
    }

    setRecommendationQuestionIndex(nextIndex);
  };

  const submitDepartureAddress = (nextDepartureAddress: UserHomeAddress) => {
    setDepartureAddress(nextDepartureAddress);
    setDepartureAddressModalOpen(false);
    commitRecommendationAnswer('startRegion', 'departure_input');
  };

  const editRecommendationAnswer = (questionId: RecommendationQuestionId) => {
    const nextQuestionIndex = recommendationQuestions.findIndex(
      question => question.id === questionId,
    );

    if (nextQuestionIndex < 0) {
      return;
    }

    setRecommendationQuestionIndex(nextQuestionIndex);
    setReturnToConfirmationAfterAnswer(true);
    setRecommendationFlowStep('interview');
  };

  return (
    <>
      <ScrollView
        ref={questionScroll}
        contentContainerStyle={[
          styles.screenWithTabs,
          { paddingTop: 0 },
          tabScreenBottomPadding(bottomInset),
        ]}
      >
        <View
          style={[styles.recommendationSetupCard, styles.questionnaireSurface]}
        >
          {recommendationFlowStep === 'interview' &&
          currentRecommendationQuestion ? (
            <QuestionnaireCard
              key={currentRecommendationQuestion.id}
              active={active}
              answers={recommendationAnswers}
              question={currentRecommendationQuestion}
              questionIndex={recommendationQuestionIndex}
              questionCount={recommendationQuestions.length}
              onAnswer={answerRecommendationQuestion}
              onBack={() =>
                setRecommendationQuestionIndex(previousIndex =>
                  Math.max(previousIndex - 1, 0),
                )
              }
              onClose={() => setRecommendationFlowStep('idle')}
            />
          ) : recommendationFlowStep === 'confirming' ? (
            <RecommendationConfirmationCard
              answers={recommendationAnswers}
              label={recommendationCtaLabel}
              creating={creatingRecommendationSession || (!quote && !pricing.failed)}
              questions={recommendationQuestions}
              onConfirm={() => !quote || quote.price.pendingSessionId ? startRecommendationInterview() : requestRecommendation(recommendationAnswers)}
              onClose={() => setRecommendationFlowStep('idle')}
              onEditAnswer={editRecommendationAnswer}
            />
          ) : (
            <RecommendationWelcome
              children={selectedChildren.map(child => ({
                id: child.id,
                name: child.nickname,
                age: formatChildAge(child),
              }))}
              hint={quote && !quote.price.pendingSessionId && quote.price.expectedCost > 0 ? '내일 다시 무료로 이용할 수 있어요.' : undefined}
              label={recommendationCtaLabel}
              loading={!quote && !pricing.failed}
              onStart={startRecommendationInterview}
              onEditChildren={onOpenSettings}
              onCredits={onOpenCredits}
            />
          )}
        </View>

        {recommendationFlowStep === 'idle' && (
          <View style={styles.recommendationHistorySection}>
            <View style={styles.recommendationHistoryHeading}>
              <Text style={styles.welcomeHistoryHeading}>지난 추천</Text>
            </View>
            {visibleRecommendationSessions.length > 0 ? (
              <View style={styles.recommendationHistoryList}>
                {visibleRecommendationSessions.map((session, index) => (
                  <RecommendationSessionCard
                    key={session.id}
                    events={events}
                    session={session}
                    today={today}
                    separated={index > 0}
                    onPress={() => {
                      setSelectedRecommendationSessionId(session.id);
                      onOpenRecommendationDetail(session);
                    }}
                  />
                ))}
              </View>
            ) : (
              <View style={styles.recommendationHistoryEmpty}>
                <Text style={styles.emptyStateTitle}>
                  아직 추천 기록이 없어요
                </Text>
                <Text style={styles.emptyStateText}>
                  추천을 받으면 조건과 결과가 여기에 쌓입니다.
                </Text>
              </View>
            )}
          </View>
        )}

        {recommendationFlowStep !==
        'idle' ? null : selectedRecommendationSession?.status === 'success' &&
          selectedRecommendationSession.results.length === 0 ? (
          <View style={styles.recommendationEmptyState}>
            <Text style={styles.emptyStateTitle}>
              조건에 맞는 추천이 없어요
            </Text>
            <Text style={styles.emptyStateText}>
              일정이나 장소 조건을 넓혀서 다시 추천받아 보세요.
            </Text>
          </View>
        ) : null}
      </ScrollView>
      <DepartureAddressModal
        initialAddress={departureAddress}
        visible={departureAddressModalOpen}
        onClose={() => setDepartureAddressModalOpen(false)}
        onSubmit={submitDepartureAddress}
      />
    </>
  );
}

function DepartureAddressModal({
  initialAddress,
  visible,
  onClose,
  onSubmit,
}: {
  initialAddress?: UserHomeAddress;
  visible: boolean;
  onClose: () => void;
  onSubmit: (homeAddress: UserHomeAddress) => void;
}) {
  const [draftAddress, setDraftAddress] = useState<UserHomeAddress | undefined>(
    initialAddress,
  );
  const [postcodeOpen, setPostcodeOpen] = useState(false);

  useEffect(() => {
    if (visible) {
      setDraftAddress(initialAddress);
    }
  }, [initialAddress, visible]);

  const canSubmitDepartureAddress = Boolean(draftAddress?.address.trim());
  const canEditDepartureAddressDetail = Boolean(draftAddress?.address.trim());

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.postcodeModalRoot}>
        <View style={styles.postcodeModalHeader}>
          <View>
            <Text style={styles.settingsLabel}>출발지</Text>
            <Text style={styles.postcodeModalTitle}>주소 입력</Text>
          </View>
          <Pressable
            style={styles.iconButton}
            onPress={onClose}
            accessibilityLabel="Close departure address input"
          >
            <Text style={styles.iconButtonText}>×</Text>
          </Pressable>
        </View>

        <View style={styles.departureAddressBody}>
          <AddressSummaryCard
            homeAddress={draftAddress}
            onOpenPostcode={() => setPostcodeOpen(true)}
          />
          <TextInput
            style={[
              styles.textInput,
              !canEditDepartureAddressDetail && styles.textInputDisabled,
            ]}
            value={draftAddress?.detailAddress ?? ''}
            onChangeText={detailAddress =>
              setDraftAddress(previousAddress => ({
                ...previousAddress,
                address: previousAddress?.address ?? '',
                detailAddress,
              }))
            }
            editable={canEditDepartureAddressDetail}
            placeholder={
              canEditDepartureAddressDetail
                ? '상세 주소 예: 101동 1203호'
                : '주소 검색 후 상세 주소를 입력할 수 있어요'
            }
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            textContentType="fullStreetAddress"
          />
          <Text style={styles.settingsMeta}>
            입력한 출발지는 이번 추천 조건에만 사용돼요.
          </Text>
          <Pressable
            style={[
              styles.primaryButton,
              styles.departureAddressSubmitButton,
              !canSubmitDepartureAddress && styles.buttonDisabled,
            ]}
            onPress={() => {
              if (draftAddress && canSubmitDepartureAddress) {
                onSubmit(draftAddress);
              }
            }}
            accessibilityLabel="Use departure address"
          >
            <Text style={styles.primaryButtonText}>이 주소로 출발</Text>
          </Pressable>
        </View>

        <PostcodeModal
          visible={postcodeOpen}
          onClose={() => setPostcodeOpen(false)}
          onSelect={nextAddress => {
            const keepDetailAddress = addressesShareSameBase(
              draftAddress,
              nextAddress,
            );

            setDraftAddress({
              ...nextAddress,
              detailAddress: keepDetailAddress
                ? draftAddress?.detailAddress
                : undefined,
            });
            setPostcodeOpen(false);
          }}
        />
      </SafeAreaView>
    </Modal>
  );
}

function RecommendationAnswerSummary({
  answers,
  questions,
  onEditAnswer,
}: {
  answers: RecommendationAnswerMap;
  questions: RecommendationQuestion[];
  onEditAnswer?: (questionId: RecommendationQuestionId) => void;
}) {
  const answeredQuestions = questions.filter(question =>
    Boolean(answers[question.id]),
  );

  if (answeredQuestions.length === 0) {
    return null;
  }

  return (
    <View
      style={[
        styles.recommendationAnswerSummary,
        onEditAnswer && styles.recommendationAnswerSummaryEditable,
      ]}
    >
      <Text
        style={[
          styles.fieldLabel,
          styles.recommendationAnswerSummaryLabel,
          onEditAnswer && styles.recommendationContextLabel,
        ]}
      >
        선택한 답변
      </Text>
      <View style={styles.recommendationAnswerList}>
        {answeredQuestions.map((question, index) => (
          <Pressable
            key={question.id}
            style={({ pressed }) => [
              styles.recommendationAnswerItem,
              onEditAnswer && styles.recommendationAnswerItemEditable,
              onEditAnswer && index > 0 && styles.recommendationAnswerDivider,
              onEditAnswer && pressed && styles.outlineControlPressed,
            ]}
            onPress={onEditAnswer ? () => onEditAnswer(question.id) : undefined}
            accessible={Boolean(onEditAnswer)}
            accessibilityRole={onEditAnswer ? 'button' : undefined}
            accessibilityLabel={onEditAnswer
              ? `Edit answer ${recommendationQuestionLabel(question)}`
              : undefined}
          >
            <Text
              style={[
                styles.recommendationAnswerQuestion,
                onEditAnswer && styles.recommendationAnswerQuestionEditable,
              ]}
            >
              {recommendationQuestionLabel(question)}
            </Text>
            <Text
              style={[
                styles.recommendationAnswerValue,
                onEditAnswer && styles.recommendationAnswerValueEditable,
              ]}
            >
              {recommendationAnswerLabel(question, answers[question.id])}
            </Text>
            {onEditAnswer ? (
              <Text style={styles.recommendationAnswerEdit} accessible={false}>
                ›
              </Text>
            ) : null}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function RecommendationConfirmationCard({
  label,
  answers,
  creating,
  onConfirm,
  onClose,
  onEditAnswer,
  questions,
}: {
  answers: RecommendationAnswerMap;
  label: string;
  creating: boolean;
  onConfirm: () => void;
  onClose: () => void;
  onEditAnswer: (questionId: RecommendationQuestionId) => void;
  questions: RecommendationQuestion[];
}) {
  return (
    <View>
      <View style={styles.recommendationQuestionHeader}>
        <View style={styles.recommendationQuestionTitleGroup}>
          <Text style={styles.settingsTitle}>이 조건으로 추천 받을까요?</Text>
        </View>
        <Pressable
          style={styles.recommendationQuestionCloseButton}
          onPress={onClose}
          accessibilityLabel="Close recommendation confirmation"
        >
          <Text style={styles.recommendationContextAction}>닫기</Text>
        </Pressable>
      </View>
      <Text style={styles.settingsMeta}>
        하루 첫 추천은 무료예요. 추가 추천은 완료 시 10 크레딧을 사용해요.
      </Text>
      <RecommendationAnswerSummary
        answers={answers}
        questions={questions}
        onEditAnswer={onEditAnswer}
      />
      <Pressable
        style={({ pressed }) => [
          styles.recommendationPrimaryButton,
          pressed && styles.recommendationPrimaryPressed,
          creating && styles.buttonDisabled,
        ]}
        onPress={onConfirm}
        disabled={creating}
        accessibilityLabel={label}
        accessibilityRole="button"
        accessibilityState={{ disabled: creating, busy: creating }}
      >
        <Text style={styles.recommendationPrimaryButtonText}>
          {creating
            ? '추천 요청 생성 중...'
            : label}
        </Text>
      </Pressable>
    </View>
  );
}

function RecommendationSessionCard({
  events,
  onPress,
  separated,
  session,
  today,
}: {
  events: BabyrooEvent[];
  onPress: () => void;
  separated: boolean;
  session: RecommendationSession;
  today: Date;
}) {
  const isLoading = session.status === 'loading';
  const isSuccess = session.status === 'success';
  const range = recommendationSessionVisitRange(session);
  const isPast = isPastRecommendationSession(session, today);
  const createdAt = new Date(session.createdAt);
  const title = `${
    createdAt.getMonth() + 1
  }월 ${createdAt.getDate()}일의 나들이`;
  const firstEventId = session.results[0]?.eventId;
  const thumbnailUri =
    session.eventSnapshots?.find(event => event.id === firstEventId)
      ?.imageUrl || events.find(event => event.id === firstEventId)?.imageUrl;
  const [failedThumbnail, setFailedThumbnail] = useState<string>();
  const conditions = [
    formatRecommendationSessionChildSummary(session),
    session.preferences.place === 'indoor' ||
    session.preferences.weatherPlan === 'prefer_indoor'
      ? '실내'
      : session.preferences.place === 'outdoor' ||
        session.preferences.weatherPlan === 'prefer_outdoor'
      ? '야외'
      : undefined,
    session.preferences.price === 'free'
      ? '무료'
      : session.preferences.price === 'low'
      ? '저렴한 입장료'
      : undefined,
    session.preferences.reservation === 'no_reservation'
      ? '예약 없이'
      : session.preferences.reservation === 'reservation_ok'
      ? '예약 가능'
      : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
  const visitLabel = range
    ? `방문 예정 ${formatVisitRange(range)}`
    : '방문일 미정';
  const recordedCost = session.credit.cost === 0 ? '무료' : `${session.credit.cost} 크레딧`;
  const resultCount = isSuccess ? ` · 후보 ${session.results.length}곳 · ${recordedCost}` : '';

  return (
    <Pressable
      style={({ pressed }) => [
        styles.recommendationHistoryItem,
        separated && styles.recommendationHistoryDivider,
        (pressed || isLoading) && styles.recommendationHistoryItemMuted,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: isLoading, busy: isLoading }}
      disabled={isLoading}
      accessibilityLabel={`${title}, ${conditions}, ${visitLabel}${resultCount}`}
    >
      <View style={styles.welcomeHistoryThumbnail} accessible={false}>
        {thumbnailUri && failedThumbnail !== thumbnailUri ? (
          <Image
            source={{ uri: thumbnailUri }}
            style={styles.welcomeHistoryImage}
            onError={() => setFailedThumbnail(thumbnailUri)}
          />
        ) : (
          <Image
            source={require('./assets/recommendation-interests.png')}
            style={styles.welcomeHistoryFallback}
          />
        )}
      </View>
      <View style={styles.recommendationHistoryBody}>
        <View style={styles.recommendationHistoryHeader}>
          <Text style={styles.recommendationHistoryTitle}>{title}</Text>
          {isPast ? (
            <View style={styles.recommendationHistoryBadge}>
              <Text style={styles.recommendationHistoryBadgeText}>
                지난 일정
              </Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.recommendationHistoryMeta}>{conditions}{isSuccess ? ` · ${recordedCost}` : ''}</Text>
        {session.status !== 'success' && (
          <Text style={styles.recommendationHistoryPreview} numberOfLines={2}>
            {isLoading
              ? '장소를 찾고 있어요'
              : session.status === 'failed'
              ? recommendationErrorMessage(session.error?.code ?? 'unknown')
                  .title
              : formatRecommendationSessionEventPreview(session, events)}
          </Text>
        )}
      </View>
      {isLoading ? null : (
        <View
          style={styles.recommendationHistoryChevron}
          importantForAccessibility="no"
        />
      )}
    </Pressable>
  );
}

function RecommendationFailureState({
  label, disabled,
  errorCode,
  onRetry,
  retryable,
}: {
  label: string;
  disabled: boolean;
  errorCode: RecommendationErrorCode;
  onRetry: () => void;
  retryable: boolean;
}) {
  const message = recommendationErrorMessage(errorCode);

  return (
    <View style={styles.recommendationEmptyState}>
      <Text style={styles.emptyStateTitle}>추천을 완료하지 못했어요</Text>
      <Text style={styles.emptyStateText}>{message.body}</Text>
      <Text style={styles.emptyStateText}>
        이번 요청에는 크레딧이 사용되지 않았어요.
      </Text>
      {retryable ? (
        <>
          <Pressable
            style={[styles.primaryButton, styles.failureRetryButton]}
            onPress={onRetry}
            accessibilityRole="button"
            disabled={disabled}
            accessibilityLabel={`다시 시도, ${label}`}
          >
            <Text style={styles.primaryButtonText}>다시 시도</Text>
          </Pressable>
          <Text style={[styles.emptyStateText, styles.failureCreditNotice]}>
            {label}
          </Text>
        </>
      ) : null}
    </View>
  );
}

export function CreditStatusScreen({
  accessToken,
  onBack,
}: {
  accessToken?: string;
  onBack: () => void;
}) {
  // Remount the billing lifecycle and visible balances when the account changes.
  return (
    <CreditStatusContent
      key={accessToken ?? 'signed-out'}
      accessToken={accessToken}
      onBack={onBack}
    />
  );
}

function CreditStatusContent({
  accessToken,
  onBack,
}: {
  accessToken?: string;
  onBack: () => void;
}) {
  const [status, setStatus] = useState<BabyrooCreditStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [billingBusy, setBillingBusy] = useState(false);
  const [purchaseStatuses, setPurchaseStatuses] =
    useState<CreditPurchaseStatuses>({});
  const coordinatorRef = useRef<CreditPurchaseCoordinator | null>(null);
  const packagesRef = useRef(status?.packages);
  packagesRef.current = status?.packages;
  const applyCreditPurchase = useCallback(
    (purchase: {
      balance: BabyrooCreditStatus['balance'];
      ledgerEntry: BabyrooCreditStatus['ledger'][number];
    }) => {
      setStatus(previousStatus =>
        previousStatus
          ? {
              ...previousStatus,
              balance: purchase.balance,
              ledger: previousStatus.ledger.some(
                entry => entry.id === purchase.ledgerEntry.id,
              )
                ? previousStatus.ledger
                : [purchase.ledgerEntry, ...previousStatus.ledger],
            }
          : previousStatus,
      );
    },
    [],
  );

  const {
    connected: billingConnected,
    products: billingProducts,
    fetchProducts,
    requestPurchase,
    finishTransaction,
  } = useIAP({
    onPurchaseSuccess: purchase => {
      coordinatorRef.current?.purchaseSucceeded(purchase).catch(() => undefined);
    },
    onPurchaseError: error => {
      coordinatorRef.current?.purchaseFailed(error).catch(() => undefined);
    },
  });

  const billingMethodsRef = useRef({ requestPurchase, finishTransaction });
  billingMethodsRef.current = { requestPurchase, finishTransaction };

  useEffect(() => {
    if (!accessToken || Platform.OS !== 'android') {
      return;
    }
    setBillingBusy(false);
    const coordinator = new CreditPurchaseCoordinator({
      productIds: () => (packagesRef.current ?? []).map(googlePlayProductId),
      readiness: () => getGooglePlayBillingReadiness(accessToken),
      queryPurchases: () => queryPlayPurchases(),
      requestPurchase: productId =>
        billingMethodsRef.current.requestPurchase({
          request: { google: { skus: [productId] } },
          type: 'in-app',
        }),
      verify: purchase =>
        verifyGooglePlayPurchaseInBabyrooApi({
          accessToken,
          purchase: {
            productId: purchase.productId,
            purchaseToken: purchase.purchaseToken!,
            packageName:
              'packageNameAndroid' in purchase
                ? purchase.packageNameAndroid ?? undefined
                : undefined,
          },
        }),
      finish: purchase =>
        billingMethodsRef.current.finishTransaction({
          purchase,
          isConsumable: true,
        }),
      apply: applyCreditPurchase,
      busy: setBillingBusy,
      statusChanged: setPurchaseStatuses,
      notify: notice =>
        Alert.alert(notice.title, notice.message, [{ text: '확인' }]),
    });
    coordinatorRef.current = coordinator;
    return () => {
      coordinator.dispose();
      if (coordinatorRef.current === coordinator) {
        coordinatorRef.current = null;
      }
    };
  }, [accessToken, applyCreditPurchase]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        onBack();
        return true;
      },
    );

    return () => subscription.remove();
  }, [onBack]);

  const loadStatus = useCallback(async () => {
    if (!accessToken) {
      setStatus(null);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      setStatus(await getCreditStatusFromBabyrooApi(accessToken));
    } catch (error) {
      Alert.alert(
        '크레딧 조회 실패',
        error instanceof Error
          ? error.message
          : '크레딧 정보를 불러오지 못했습니다.',
      );
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    loadStatus().catch(() => undefined);
  }, [loadStatus]);

  useEffect(() => {
    if (
      Platform.OS !== 'android' ||
      !billingConnected ||
      !status?.packages.length
    ) {
      return;
    }

    fetchProducts({
      skus: status.packages.map(
        creditPackage => googlePlayProductId(creditPackage),
      ),
      type: 'in-app',
    }).catch(() => undefined);
    coordinatorRef.current?.restore().catch(() => undefined);
  }, [billingConnected, fetchProducts, status?.packages]);

  useEffect(() => {
    if (Platform.OS !== 'android' || !billingConnected) {
      return;
    }
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        coordinatorRef.current?.restore().catch(() => undefined);
      }
    });
    return () => subscription.remove();
  }, [billingConnected]);

  const billingProductById = useMemo(
    () =>
      new Map(
        billingProducts.map(product => [
          product.id,
          {
            price: product.displayPrice,
          },
        ]),
      ),
    [billingProducts],
  );

  const purchasePackage = async (packageId: string) => {
    if (!accessToken || billingBusy) {
      return;
    }

    const creditPackage = status?.packages.find(
      candidate => candidate.id === packageId,
    );

    if (!creditPackage) {
      return;
    }

    if (Platform.OS !== 'android') {
      Alert.alert(
        '크레딧 충전 안내',
        '현재 크레딧 결제는 Android Google Play에서 사용할 수 있습니다.',
      );
      return;
    }

    if (!billingConnected) {
      Alert.alert(
        '크레딧 충전 준비 중',
        'Google Play 결제 연결을 준비하고 있습니다. 잠시 후 다시 시도해주세요.',
      );
      return;
    }

    const productId = googlePlayProductId(creditPackage);
    if (purchaseStatuses[productId]) {
      await coordinatorRef.current?.recheck(productId);
    } else {
      await coordinatorRef.current?.start(productId);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.settingsScreen}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.pageTitle}>크레딧 현황</Text>
        </View>
        <Pressable
          style={styles.iconButton}
          onPress={onBack}
          accessibilityLabel="크레딧 현황 닫기"
          accessibilityRole="button"
        >
          <Text style={styles.iconButtonText}>×</Text>
        </Pressable>
      </View>

      <View style={styles.creditBalanceCard}>
        <Text style={styles.settingsLabel}>보유 크레딧</Text>
        <Text
          style={styles.creditBalanceValue}
          accessibilityLabel={
            loading ? '보유 크레딧 불러오는 중' : `보유 크레딧 ${status?.balance.available ?? 0}`
          }
        >
          {loading ? '–' : status?.balance.available ?? 0}
          <Text style={styles.creditBalanceUnit}> 크레딧</Text>
        </Text>
        <Text style={styles.settingsMeta}>
          매일 첫 추천은 무료예요. 추가 추천은 완료 시 {RECOMMENDATION_CREDIT_COST} 크레딧을 사용해요.
        </Text>
      </View>

      <View style={styles.settingsSection}>
        <Text style={styles.sectionTitle}>크레딧 충전</Text>
        {status?.packages
          .filter(creditPackage => googlePlayProductId(creditPackage) !== 'family_12')
          .map(creditPackage => {
            const billingProduct = billingProductById.get(
              googlePlayProductId(creditPackage),
            );

            return (
              <CreditPurchaseCard
                key={creditPackage.id}
                label={creditPackage.label}
                price={billingProduct?.price ?? formatKrw(creditPackage.priceKrw)}
                recommendationCount={Math.floor(
                  creditPackage.credits / RECOMMENDATION_CREDIT_COST,
                )}
                status={purchaseStatuses[googlePlayProductId(creditPackage)]}
                checking={billingBusy}
                onPress={() => purchasePackage(creditPackage.id)}
              />
            );
          })}
      </View>

      <View style={styles.settingsSection}>
        <Text style={styles.sectionTitle}>크레딧 내역</Text>
        {status && status.ledger.length > 0 ? (
          status.ledger.map((entry, index) => (
            <View
              key={entry.id}
              style={[
                styles.creditLedgerItem,
                index > 0 && styles.creditLedgerDivider,
              ]}
            >
              <View style={styles.creditLedgerDetails}>
                <Text style={styles.creditLedgerReason}>
                  {formatCreditReason(entry.reason)}
                </Text>
                <Text style={styles.creditLedgerDate}>
                  {formatRecommendationSessionTime(entry.createdAt)}
                  {entry.reason === 'google_play_credit_purchase' ? ' · Google Play' : ''}
                </Text>
              </View>
              <Text
                style={[
                  styles.creditLedgerAmount,
                  entry.amount > 0 && styles.creditLedgerAmountPositive,
                ]}
              >
                {entry.amount > 0 ? '+' : entry.amount < 0 ? '−' : ''}
                {Math.abs(entry.amount)}
                <Text style={styles.creditLedgerUnit}> 크레딧</Text>
              </Text>
            </View>
          ))
        ) : (
          <View style={styles.recommendationHistoryEmpty}>
            <Text style={styles.emptyStateTitle}>
              아직 크레딧 내역이 없어요
            </Text>
            <Text style={styles.emptyStateText}>
              크레딧을 충전하거나 추천을 완료하면 여기에 기록됩니다.
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function RecommendationDebugPrompt({
  debug,
}: {
  debug: RecommendationDebugInfo;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.recommendationDebugPrompt}>
      <Pressable
        style={styles.recommendationDebugHeader}
        onPress={() => setExpanded(previousExpanded => !previousExpanded)}
        accessibilityLabel="Toggle recommendation debug"
      >
        <Text style={styles.recommendationDebugTitle}>
          Recommendation Debug
        </Text>
        <Text style={styles.recommendationDebugToggle}>
          {expanded ? '접기' : '펼치기'}
        </Text>
      </Pressable>

      {expanded ? (
        <>
          {debug.prompt ? (
            <>
              <Text style={styles.recommendationDebugLabel}>DEBUG PROMPT</Text>
              <Text style={styles.recommendationDebugText} selectable>
                {debug.prompt}
              </Text>
            </>
          ) : null}
          {debug.rawResponse ? (
            <>
              <Text style={styles.recommendationDebugLabel}>
                DEBUG RAW RESPONSE
              </Text>
              <Text style={styles.recommendationDebugText} selectable>
                {debug.rawResponse}
              </Text>
            </>
          ) : null}
          {debug.normalizedResponse ? (
            <>
              <Text style={styles.recommendationDebugLabel}>
                DEBUG NORMALIZED RESULT
              </Text>
              <Text style={styles.recommendationDebugText} selectable>
                {JSON.stringify(debug.normalizedResponse, null, 2)}
              </Text>
            </>
          ) : null}
        </>
      ) : (
        <Text style={styles.recommendationDebugCollapsedText}>
          프롬프트와 응답 원문은 펼쳐서 확인할 수 있어요.
        </Text>
      )}
    </View>
  );
}

function ExploreScreen({
  active,
  eventSnapshot,
  onLoadEvents,
  user,
  filters,
  onOpenEvent,
  onOpenFilter,
  onOpenRecommendation,
  onOpenSettings,
  sharedBrandHeader,
  onHeaderExpandedChange,
  onToggleEventType,
  bottomInset,
}: {
  active: boolean;
  eventSnapshot?: ExploreEventSnapshot;
  onLoadEvents: (snapshot: ExploreEventSnapshot) => void;
  user: User;
  filters: ExploreFilters;
  onOpenEvent: (event: BabyrooEvent, previouslyLoaded: boolean) => void;
  onOpenFilter: () => void;
  onOpenRecommendation: () => void;
  onOpenSettings: () => void;
  sharedBrandHeader: boolean;
  onHeaderExpandedChange: (expanded: boolean) => void;
  onToggleEventType: (eventType: ExploreEventType) => void;
  bottomInset: number;
}) {
  const { width, fontScale } = useWindowDimensions();
  const eventTypeAvailableWidth = Math.max(0, width - 48);
  const selectedChildren = sortChildrenByAge(getSelectedChildren(user));
  const searchQuery = '';
  const exploreScrollY = useRef(new Animated.Value(0)).current;
  const exploreListRef = useRef<FlatList<BabyrooEvent>>(null);
  const [backToTopVisible, setBackToTopVisible] = useState(false);
  // Momentum can otherwise move or unmount the target before a tap is released.
  const [backToTopPressBottom, setBackToTopPressBottom] = useState<
    number | null
  >(null);
  const [recommendationCtaHeight, setRecommendationCtaHeight] = useState(0);
  const recommendationCtaScrollRef = useRef<RecommendationCtaScrollState>({
    visible: false,
    anchorOffset: 0,
  });
  const [request, setRequest] = useState<ExploreEventRequest>();
  const [retryCount, setRetryCount] = useState(0);
  const retryRequestedFor = useRef<ExploreEventRequest | null>(null);
  const lastAnnouncedRequest = useRef<ExploreEventRequest | null>(null);
  const [recommendationCtaVisible, setRecommendationCtaVisible] =
    useState(false);
  const [compactHeaderTouchable, setCompactHeaderTouchable] = useState(false);
  const [fullHeight, setFullHeight] = useState(160);
  const [compactHeight, setCompactHeight] = useState(
    EXPLORE_HEADER_COMPACT_HEIGHT,
  );
  const collapseDistance = Math.max(1, fullHeight - compactHeight);
  const lastScrollOffset = useRef(0);
  const updateHeaderTarget = useCallback(
    (offset: number) => {
      setCompactHeaderTouchable(
        wasCompact => offset >= collapseDistance * (wasCompact ? 0.45 : 0.65),
      );
    },
    [collapseDistance],
  );
  useEffect(() => {
    updateHeaderTarget(lastScrollOffset.current);
  }, [updateHeaderTarget]);
  const backToTopBottom =
    backToTopPressBottom ??
    bottomInset +
      (recommendationCtaVisible
        ? EXPLORE_RECOMMENDATION_BOTTOM + recommendationCtaHeight + spacing.md
        : FLOATING_RECOMMENDATION_BOTTOM);
  const activeFilterLabels = getOptionalExploreFilterLabels(filters);
  const exploreEventTypeSummary = formatExploreEventTypeSummary(
    filters.exploreEventTypes,
  );
  const exploreIntentSummary = formatExploreIntentSummary(
    filters.ageFit ? selectedChildren : [],
    activeFilterLabels,
    exploreEventTypeSummary,
  );
  const eventListQueryKey = useMemo(
    () =>
      JSON.stringify(
        buildExploreEventListQuery(searchQuery, filters, selectedChildren),
      ),
    [filters, searchQuery, selectedChildren],
  );
  const currentRequest = request?.queryKey === eventListQueryKey ? request : undefined;
  const status = currentRequest?.status ?? 'loading';
  const retrying = Boolean(currentRequest && (
    currentRequest === retryRequestedFor.current ||
    (status === 'loading' && currentRequest.retrying)
  ));
  const matchingSnapshot = eventSnapshot?.queryKey === eventListQueryKey ? eventSnapshot : undefined;
  const filteredEvents = useMemo(
    () => matchingSnapshot ? filterEvents(matchingSnapshot.events, searchQuery, filters, selectedChildren) : [],
    [matchingSnapshot, filters, searchQuery, selectedChildren],
  );
  const hasPreviousResults = filteredEvents.length > 0 && status !== 'success';

  useEffect(() => {
    let mounted = true;
    const isRetry = retryRequestedFor.current?.queryKey === eventListQueryKey;
    retryRequestedFor.current = null;
    const eventListQuery = JSON.parse(
      eventListQueryKey,
    ) as BabyrooEventListQuery;

    setRequest({ queryKey: eventListQueryKey, status: 'loading', retrying: isRetry });
    listEventsFromBabyrooApi(eventListQuery)
      .then(apiEvents => {
        if (mounted) {
          onLoadEvents({ queryKey: eventListQueryKey, events: apiEvents });
          setRequest({ queryKey: eventListQueryKey, status: 'success', retrying: isRetry });
        }
      })
      .catch(error => {
        if (mounted) {
          console.warn(
            '[Babyroo Explore] failed to load events from API',
            error,
          );
          setRequest({ queryKey: eventListQueryKey, status: 'failed', retrying: isRetry });
        }
      });

    return () => {
      mounted = false;
    };
  }, [eventListQueryKey, onLoadEvents, retryCount]);

  useEffect(() => {
    if (!active || !currentRequest || currentRequest === lastAnnouncedRequest.current) {
      return;
    }
    const announcement = status === 'failed'
      ? (hasPreviousResults ? exploreSavedResults : exploreLoadFailure)
      : status === 'success' && currentRequest.retrying
        ? '행사 목록을 불러왔어요'
        : undefined;
    if (announcement) {
      lastAnnouncedRequest.current = currentRequest;
      AccessibilityInfo.announceForAccessibility(announcement);
    }
  }, [active, currentRequest, hasPreviousResults, status]);

  const retryEvents = () => {
    if (!currentRequest || currentRequest.status !== 'failed' || retrying ||
        retryRequestedFor.current === currentRequest) {
      return;
    }
    retryRequestedFor.current = currentRequest;
    setRetryCount(count => count + 1);
  };
  const showRecovery = status === 'failed' || retrying;

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollOffsetY = event.nativeEvent.contentOffset.y;
    onHeaderExpandedChange(scrollOffsetY <= 0);
    const viewportHeight = event.nativeEvent.layoutMeasurement.height;
    const maxOffset = Math.max(
      0,
      event.nativeEvent.contentSize.height - viewportHeight,
    );
    const clampedOffset = Math.max(0, Math.min(scrollOffsetY, maxOffset));
    setBackToTopVisible(viewportHeight > 0 && clampedOffset > viewportHeight);
    lastScrollOffset.current = scrollOffsetY;
    updateHeaderTarget(scrollOffsetY);

    const previousCtaState = recommendationCtaScrollRef.current;
    const nextCtaState = updateRecommendationCtaScroll(
      previousCtaState,
      scrollOffsetY,
      event.nativeEvent.contentSize.height -
        event.nativeEvent.layoutMeasurement.height,
    );
    recommendationCtaScrollRef.current = nextCtaState;

    if (nextCtaState.visible !== previousCtaState.visible) {
      setRecommendationCtaVisible(nextCtaState.visible);
    }
  };
  const headerHeight = exploreScrollY.interpolate({
    inputRange: [0, collapseDistance],
    outputRange: [Math.max(fullHeight, compactHeight), compactHeight],
    extrapolate: 'clamp',
  });
  const fullOpacity = exploreScrollY.interpolate({
    inputRange: [0, collapseDistance * 0.65],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const compactOpacity = exploreScrollY.interpolate({
    inputRange: [collapseDistance * 0.4, collapseDistance],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.exploreRoot}>
      <Animated.View
        style={[styles.exploreFixedHeader, { height: headerHeight }]}
      >
        <Animated.View
          testID="explore-compact-header"
          pointerEvents={compactHeaderTouchable ? 'auto' : 'none'}
          accessibilityElementsHidden={!compactHeaderTouchable}
          importantForAccessibility={
            compactHeaderTouchable ? 'auto' : 'no-hide-descendants'
          }
          onLayout={event =>
            setCompactHeight(
              event.nativeEvent.layout.height + spacing.md + EXPLORE_HEADER_BOTTOM_WHITE_HEIGHT,
            )
          }
          style={[styles.exploreCompactHeader, { opacity: compactOpacity }]}
        >
          <View accessible={false} style={styles.exploreMonogram}>
            <Text allowFontScaling={false} style={styles.exploreMonogramText}>b</Text>
          </View>
          <Pressable
            style={styles.exploreCompactSummary}
            onPress={() =>
              exploreListRef.current?.scrollToOffset({
                offset: 0,
                animated: true,
              })
            }
            accessibilityRole="button"
            accessibilityLabel={`${exploreIntentSummary.title}, ${exploreIntentSummary.meta}, 탐색 조건 펼치기`}
          >
            <Text style={styles.exploreCompactTitle}>
              {exploreIntentSummary.title}
            </Text>
            <Text style={styles.exploreCompactMeta}>
              {exploreIntentSummary.meta}
            </Text>
          </Pressable>
          <HeaderActions compact onOpenSettings={onOpenSettings} />
        </Animated.View>

        <Animated.View
          testID="explore-expanded-header"
          pointerEvents={compactHeaderTouchable ? 'none' : 'auto'}
          accessibilityElementsHidden={compactHeaderTouchable}
          importantForAccessibility={
            compactHeaderTouchable ? 'no-hide-descendants' : 'auto'
          }
          style={[styles.exploreFullHeader, { opacity: fullOpacity }]}
          onLayout={event => setFullHeight(event.nativeEvent.layout.height)}
        >
          <BrandHeader hidden={sharedBrandHeader} onOpenSettings={onOpenSettings} />
          <View style={styles.eventTypeSelector}>
            {exploreEventTypeOptions.map(option => {
              const selected = filters.exploreEventTypes.includes(option.value);

              return (
                <Pressable
                  key={option.value}
                  style={[
                    styles.eventTypeOption,
                    {
                      flexBasis:
                        (eventTypeAvailableWidth * option.widthWeight) / 342,
                    },
                  ]}
                  onPress={() => onToggleEventType(option.value)}
                  accessibilityRole="button"
                  accessibilityLabel={`Toggle explore event type ${option.label}`}
                  accessibilityState={{ selected }}
                >
                  <View
                    style={[
                      styles.eventTypeOptionContent,
                      selected && styles.eventTypeOptionSelected,
                    ]}
                  >
                    {selected && (
                      <Text allowFontScaling={false} accessible={false} style={styles.categoryCheck}>
                        ✓
                      </Text>
                    )}
                    <Text
                      style={[
                        styles.eventTypeLabel,
                        selected && styles.eventTypeLabelSelected,
                      ]}
                      numberOfLines={fontScale > 1 ? undefined : 2}
                      lineBreakStrategyIOS="hangul-word"
                      textBreakStrategy="highQuality"
                    >
                      {option.label}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
          <Pressable
            style={styles.exploreFilterEntry}
            onPress={onOpenFilter}
            accessibilityRole="button"
            testID="explore-filter-entry"
            accessibilityLabel={`필터 변경, ${exploreIntentSummary.filterText}`}
          >
            <Text style={styles.exploreFilterLabel}>필터</Text>
            <Text style={styles.exploreFilterSummary}>
              {exploreIntentSummary.filterText}
            </Text>
            <Text accessible={false} style={styles.exploreFilterLabel}>
              ›
            </Text>
          </Pressable>
          <View
            testID="explore-filter-white-strip"
            style={styles.exploreFilterWhiteStrip}
          />
        </Animated.View>
      </Animated.View>

      <Animated.FlatList
        ref={exploreListRef}
        style={[
          styles.exploreList,
          {
            marginBottom: 56 + bottomInset,
          },
        ]}
        data={filteredEvents}
        keyExtractor={event => event.id}
        renderItem={({ item, index }) => (
          <EventCard
            event={item}
            tone={index}
            onPress={() => onOpenEvent(item, hasPreviousResults)}
          />
        )}
        contentContainerStyle={[
          styles.exploreListContent,
          {
            paddingTop: Math.max(fullHeight, compactHeight) + 16,
          },
          { paddingBottom: recommendationCtaVisible ? recommendationCtaHeight + 8 : 16 },
        ]}
        ListHeaderComponent={showRecovery && hasPreviousResults ? (
          <ExploreLoadRecovery withPreviousResults retrying={retrying} onRetry={retryEvents} />
        ) : null}
        ListEmptyComponent={showRecovery ? (
          <ExploreLoadRecovery retrying={retrying} onRetry={retryEvents} />
        ) : (
          <View style={styles.noResultsCard}>
            <Text style={styles.noResultsTitle}>
              {status === 'success'
                ? '조건에 맞는 행사가 없어요'
                : '행사 데이터를 불러오고 있어요'}
            </Text>
            <Text style={styles.noResultsText}>
              {status === 'success'
                ? '검색어를 줄이거나 필터를 넓혀서 다시 찾아보세요.'
                : 'Babyroo 서버에서 최신 행사 목록을 가져오는 중입니다.'}
            </Text>
          </View>
        )}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: exploreScrollY } } }],
          { useNativeDriver: false, listener: handleScroll },
        )}
        removeClippedSubviews
        scrollEventThrottle={16}
        updateCellsBatchingPeriod={50}
        windowSize={7}
      />

      <Pressable
        style={[
          styles.floatingRecommendationCta,
          { bottom: EXPLORE_RECOMMENDATION_BOTTOM + bottomInset },
          !recommendationCtaVisible && styles.hiddenFloatingRecommendationCta,
        ]}
        onLayout={event =>
          setRecommendationCtaHeight(event.nativeEvent.layout.height)
        }
        pointerEvents={recommendationCtaVisible ? 'auto' : 'none'}
        accessibilityElementsHidden={!recommendationCtaVisible}
        importantForAccessibility={
          recommendationCtaVisible ? 'auto' : 'no-hide-descendants'
        }
        onPress={onOpenRecommendation}
        accessibilityLabel="Open recommendation page"
      >
        <View style={styles.floatingRecommendationCopy}>
          <Text style={styles.floatingRecommendationTitle}>
            고르기 어렵다면
          </Text>
          <Text style={styles.floatingRecommendationText}>
            아이에게 맞는 후보만 추천받기
          </Text>
        </View>
        <Text style={styles.floatingRecommendationBadge}>추천 1회</Text>
      </Pressable>

      {backToTopVisible || backToTopPressBottom !== null ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="맨 위로"
          onPressIn={() => setBackToTopPressBottom(backToTopBottom)}
          onPressOut={() => setBackToTopPressBottom(null)}
          onPress={() =>
            exploreListRef.current?.scrollToOffset({
              offset: 0,
              animated: true,
            })
          }
          style={({ pressed }) => [
            styles.exploreBackToTop,
            {
              bottom: backToTopBottom,
            },
            pressed && styles.exploreBackToTopPressed,
          ]}
        >
          <View style={styles.backToTopArrow} accessible={false}>
            <View style={styles.backToTopArrowStem} />
            <View style={styles.backToTopArrowHead} />
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

function ChildFilterSignInPrompt({
  signingIn,
  visible,
  onClose,
  onSignIn,
}: {
  signingIn: boolean;
  visible: boolean;
  onClose: () => void;
  onSignIn: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.signInPromptOverlay}>
        <Pressable
          style={styles.signInPromptDim}
          onPress={onClose}
          accessibilityLabel="Close child filter sign in prompt"
        />
        <View style={styles.signInPromptCard}>
          <Text style={styles.signInPromptTitle}>아이 정보 추가</Text>
          <Text style={styles.signInPromptBody}>
            월령에 맞는 곳만 골라보려면 로그인이 필요해요.
          </Text>
          <Pressable
            style={[styles.primaryButton, signingIn && styles.buttonDisabled]}
            onPress={onSignIn}
            disabled={signingIn}
            accessibilityLabel="Continue with Google for child filter"
          >
            <Text style={styles.primaryButtonText}>
              {signingIn ? '진행 중...' : 'Google로 계속하기'}
            </Text>
          </Pressable>
          <Pressable
            style={styles.signInPromptLaterButton}
            onPress={onClose}
            accessibilityLabel="Close child filter sign in prompt"
          >
            <Text style={styles.linkText}>나중에</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function ExploreLoadRecovery({
  withPreviousResults = false,
  retrying,
  onRetry,
}: {
  withPreviousResults?: boolean;
  retrying: boolean;
  onRetry: () => void;
}) {
  return (
    <View style={styles.noResultsCard}>
      <Text style={styles.noResultsTitle} accessibilityRole="header">
        {withPreviousResults ? exploreSavedResults : exploreLoadFailure}
      </Text>
      {withPreviousResults ? null : (
        <Text style={styles.noResultsText}>
          {retrying ? '같은 조건으로 다시 요청했어요.' : '잠시 후 다시 시도해 주세요.'}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="다시 시도"
        accessibilityState={{ disabled: retrying, busy: retrying }}
        disabled={retrying}
        onPress={onRetry}
        style={({ pressed }) => [
          styles.exploreRetryButton,
          (pressed || retrying) && styles.buttonDisabled,
        ]}
      >
        <Text style={styles.exploreRetryText}>
          {retrying ? '다시 불러오는 중…' : '다시 시도'}
        </Text>
      </Pressable>
    </View>
  );
}

export function EventDetail({
  event: initialEvent,
  previouslyLoaded = false,
  bottomInset,
  topInset,
  accessToken,
  onSignIn,
  onBack,
}: {
  event: BabyrooEvent;
  previouslyLoaded?: boolean;
  bottomInset: number;
  topInset: number;
  accessToken?: string;
  onSignIn?: () => Promise<void>;
  onBack: () => void;
}) {
  const [failedImageUrl, setFailedImageUrl] = useState<string>();
  const event = useFreshEvent(initialEvent);
  const crowdingArea = event.crowdingArea;
  const { width, fontScale } = useWindowDimensions();
  const [detailWidth, setDetailWidth] = useState(width);
  const heroWidth = Math.max(0, detailWidth - spacing.xl * 2);
  const heroSize = { width: heroWidth, height: heroWidth / 2.3 };
  const singleColumn = width < 350 || fontScale >= 1.4;
  const location = [event.region, event.locality].filter(Boolean).join(' ');
  const isPermanent = event.startsAt === '1970-01-01' && event.endsAt === '9999-12-31';
  const dates = isPermanent ? '' : [event.startsAt, event.endsAt].filter(Boolean).join(' – ');
  const hasAge = hasElementaryGradeRequirement(event) || event.ageYearMin != null ||
    event.ageYearMax != null || event.ageMinMonths != null || event.ageMaxMonths != null;
  const visit = visitInformation(event);
  const reservation = event.reservationStatus === 'closed' ? '예약 마감'
    : event.reservationStatus === 'limited' ? '예약 필요 · 제한'
    : visit.booking ?? (event.reservationRequired == null ? '' :
      event.reservationRequired ? '예약 필요' : '예약 불필요');
  const age = hasAge ? formatAge(event) : '';
  const admission = [age === '월령제한 없음' && visit.admission ? '' : age, visit.admission]
    .filter(Boolean).join(' · ');
  const detailedPrice = event.priceText?.trim();
  const guideRows = [
    { icon: 'clock', label: '운영 시간', value: event.operatingHoursText?.trim() },
    { icon: 'price', label: '상세 요금',
      value: event.priceType === 'paid' && detailedPrice !== '유료' ? detailedPrice : undefined },
    { icon: 'people', label: '보호자 동반', value: visit.guardian ? '필수' : undefined },
    { icon: 'venue', label: '주소', value: event.address?.trim() },
    { icon: 'venue', label: '상세위치', value: event.venueDetail?.trim() },
    ...eventAmenities(event).map(({ icon, label, available, detail, yes, no }) => ({
      icon, label, value: [available === true ? yes : available === false ? no : '', detail?.trim()]
        .filter(Boolean).join(' · '),
    })),
  ] as const;
  const openSourceUrl = () => {
    Linking.openURL(event.sourceUrl).catch(() => {
      Alert.alert('페이지를 열 수 없어요', '잠시 후 다시 시도해 주세요.');
    });
  };

  return (
    <View
      style={[styles.detailRoot, { paddingTop: topInset }]}
      onLayout={layoutEvent =>
        setDetailWidth(layoutEvent.nativeEvent.layout.width)
      }
    >
      <View style={styles.detailHeader}>
        <Pressable
          style={styles.backButton}
          onPress={onBack}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Image source={detailIcons.back} style={styles.detailBackIcon} />
        </Pressable>
        <Text style={styles.detailHeaderTitle} accessibilityRole="header">
          장소 상세
        </Text>
      </View>
      <ScrollView
        contentContainerStyle={[
          styles.detailContent,
          detailContentBottomPadding(bottomInset),
        ]}
      >
        {previouslyLoaded ? (
          <View style={styles.noResultsCard}>
            <Text style={styles.noResultsTitle}>{exploreSavedResults}</Text>
            <Text style={styles.noResultsText}>
              예약 가능 여부가 달라졌을 수 있어요. 방문 전 원문을 확인해 주세요.
            </Text>
          </View>
        ) : null}
        <View style={[styles.detailHero, heroSize]}>
          {event.imageUrl && failedImageUrl !== event.imageUrl ? (
            <Image
              source={{ uri: event.imageUrl }}
              resizeMode="cover"
              style={[styles.detailHeroImage, heroSize]}
              accessibilityIgnoresInvertColors
              onError={() => setFailedImageUrl(event.imageUrl)}
            />
          ) : (
            <EventThumbnailFallback
              event={event}
              tone={event.csvSequence}
              showSourceLabel={false}
            />
          )}
        </View>

        <View style={styles.detailPanel}>
          <View style={styles.detailPills}>
            <View style={styles.detailCategory}>
              <Text style={styles.detailCategoryText}>
                {thumbnailCategoryLabel(event)}
              </Text>
            </View>
          </View>
          <Text style={styles.detailTitle} accessibilityRole="header">
            {event.title}
          </Text>
          <Text style={styles.detailMeta}>
            {[location, dates].filter(Boolean).join(' · ')}
          </Text>

          <View style={styles.factGrid}>
            <Fact
              label={visit.admission || hasElementaryGradeRequirement(event) || event.ageYearMin != null || event.ageYearMax != null ? '참여 대상' : '월령'}
              value={admission}
              icon="age"
              fullWidth={singleColumn}
            />
            <Fact
              label="가격"
              value={eventPriceSummary(event) ?? formatPriceType(event.priceType)}
              icon="price"
              fullWidth={singleColumn}
            />
            <Fact
              label="예약"
              value={reservation}
              icon="reservation"
              fullWidth={singleColumn}
            />
            <Fact
              label="장소"
              value={event.venueName}
              icon="venue"
              fullWidth={singleColumn}
            />
          </View>

          {visit.recommendedAge ? (
            <GuideRow icon="age" label="권장 연령" value={visit.recommendedAge} />
          ) : null}

          {crowdingArea ? (
            <CurrentCrowdingCard
              eventId={event.id}
              area={crowdingArea}
              accessToken={accessToken}
              onSignIn={onSignIn ?? (async () => undefined)}
            />
          ) : null}

          <View style={styles.detailSection}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              행사 소개
            </Text>
            <Text style={styles.detailDescription}>{event.summary}</Text>
          </View>

          {guideRows.some(row => row.value) || visit.reminders.length ? (
            <View style={styles.detailSection}>
              <Text style={styles.sectionTitle} accessibilityRole="header">이용 안내</Text>
              {guideRows.map(({ icon, label, value }) => value ? (
                <GuideRow key={label} icon={icon} label={label} value={value} />
              ) : null)}
              {visit.reminders.length ? (
                <View style={styles.detailSection}>
                  <Text style={styles.detailInfoLabel} accessibilityRole="header">방문 전 확인</Text>
                  {visit.reminders.map(note => (
                    <Text key={note} style={styles.detailDescription}>• {note}</Text>
                  ))}
                </View>
              ) : null}
            </View>
          ) : null}

          {event.tags.length > 0 ? (
            <View style={styles.detailSection}>
              <Text style={styles.sectionTitle} accessibilityRole="header">
                태그
              </Text>
              <View style={styles.detailTags}>
                {event.tags.slice(0, 6).map(tag => (
                  <Chip key={tag} label={tag} />
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View
        style={[styles.ctaBar, bottomInsetPadding(bottomInset, spacing.xl)]}
      >
        <Pressable
          style={[styles.primaryButton, styles.detailSourceButton]}
          onPress={openSourceUrl}
          accessibilityLabel="Open source or reservation page"
          accessibilityRole="link"
        >
          <Text style={styles.primaryButtonText}>원문 / 예약 페이지 열기</Text>
        </Pressable>
      </View>
    </View>
  );
}

function latestRecommendationState(
  current: RecommendationSession | null | undefined,
  next: RecommendationSession,
): RecommendationSession {
  if (current?.id === next.id && current.userId === next.userId &&
    (current.extraResults?.unlocked && !next.extraResults?.unlocked ||
      current.status !== 'loading' && next.status === 'loading')) {
    return current;
  }
  return next;
}

export function RecommendationSessionDetail({
  retryLabel, retryDisabled,
  bottomInset,
  covered,
  events,
  onBack,
  onOpenEvent,
  onOpenCredits,
  onUnlock,
  onRetry,
  session,
  topInset,
}: {
  bottomInset: number;
  retryLabel: string;
  retryDisabled: boolean;
  covered: boolean;
  events: BabyrooEvent[];
  onBack: () => void;
  onOpenEvent: (event: BabyrooEvent) => void;
  onOpenCredits: () => void;
  onUnlock: () => Promise<void>;
  onRetry: () => void;
  session: RecommendationSession;
  topInset: number;
}) {
  const [conditionsExpanded, setConditionsExpanded] = useState(false);
  const purchasePending = useRef(false);
  const [unlockPending, setUnlockPending] = useState(false);
  const [unlockError, setUnlockError] = useState<'insufficient' | 'retry'>();
  const extra = session.extraResults;
  const unlockLabel = extra ? `추천 ${extra.count}개 더 보기 · ${extra.cost}크레딧` : '';
  const unlockActionLabel = unlockPending ? '추가 추천을 여는 중…' : unlockLabel;

  async function unlock() {
    if (purchasePending.current) return;
    purchasePending.current = true;
    setUnlockPending(true);
    setUnlockError(undefined);
    try {
      await onUnlock();
    } catch (error) {
      setUnlockError(error instanceof BabyrooApiError && error.code === 'INSUFFICIENT_CREDITS'
        ? 'insufficient' : 'retry');
    } finally {
      purchasePending.current = false;
      setUnlockPending(false);
    }
  }

  const today = useLocalToday();
  const visitRange = recommendationSessionVisitRange(session);
  const answers = recommendationSessionAnswers(session);
  const isPast = isPastRecommendationSession(session, today);
  const availableEvents = [...(session.eventSnapshots ?? []), ...events];
  const recommendations = session.results.flatMap(result => {
    const event = availableEvents.find(item => item.id === result.eventId);
    return event ? [{ event, result }] : [];
  });

  return (
    <View
      style={styles.detailRoot}
      accessibilityElementsHidden={covered}
      importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
    >
      <ScrollView
        contentContainerStyle={[
          styles.recommendationDetailContent,
          { paddingTop: spacing.xl + topInset },
          detailContentBottomPadding(bottomInset),
        ]}
      >
        <View style={styles.recommendationDetailHeader}>
          <Pressable
            style={styles.recommendationDetailBackButton}
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back to recommendations"
          >
            <Text style={styles.recommendationDetailBackText}>‹</Text>
          </Pressable>
          <Text style={styles.recommendationDetailTitle} accessibilityRole="header">
            {session.status === 'loading' ? '추천 진행 중' : session.status === 'failed' ? '추천 요청 실패' : '추천 결과'}
          </Text>
        </View>

        {visitRange ? (
          <View style={styles.recommendationDetailVisit}>
            <Text style={styles.recommendationHistoryMeta}>
              {`방문 예정 ${formatVisitRange(visitRange)}`}
            </Text>
            {isPast ? (
              <View style={styles.recommendationHistoryBadge}>
                <Text style={styles.recommendationHistoryBadgeText}>
                  이 추천의 방문 예정일이 지났어요.
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {session.status === 'loading' ? (
          <Text style={styles.emptyStateText}>추천할 장소를 찾고 있어요. 완료되면 지난 추천에서 확인할 수 있어요.</Text>
        ) : session.status === 'failed' ? (
          <RecommendationFailureState label={retryLabel} disabled={retryDisabled}
            errorCode={session.error?.code ?? 'unknown'}
            retryable={session.error?.retryable ?? true}
            onRetry={onRetry}
          />
        ) : recommendations.length > 0 ? (
          recommendations.map(({ event, result }, index) => (
            <EventCard
              key={event.id}
              event={event}
              result={result}
              tone={index}
              onPress={() => onOpenEvent(event)}
            />
          ))
        ) : (
          <View style={styles.recommendationEmptyState}>
            <Text style={styles.emptyStateTitle}>
              추천 후보를 다시 확인할 수 없어요
            </Text>
            <Text style={styles.emptyStateText}>
              행사 데이터가 갱신되면서 저장된 후보가 사라졌을 수 있어요.
            </Text>
          </View>
        )}

        {session.status === 'success' && extra && !extra.unlocked ? (
          <View style={styles.recommendationUnlock}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={unlockActionLabel}
              accessibilityState={{ busy: unlockPending, disabled: unlockPending }}
              disabled={unlockPending}
              onPress={unlock}
              style={[styles.primaryButton, styles.recommendationUnlockButton, unlockPending && styles.buttonDisabled]}
            >
              <Text style={[styles.primaryButtonText, styles.recommendationUnlockLabel]}>
                {unlockActionLabel}
              </Text>
            </Pressable>
            {unlockError ? (
              <Text style={styles.recommendationHistoryMeta} accessibilityLiveRegion="polite">
                {unlockError === 'insufficient'
                  ? '크레딧이 부족해요. 충전한 뒤 다시 시도해 주세요.'
                  : '추가 추천을 열지 못했어요. 다시 시도해 주세요.'}
              </Text>
            ) : null}
            {unlockError === 'insufficient' ? (
              <Pressable
                accessibilityLabel="크레딧 충전"
                accessibilityRole="button"
                onPress={onOpenCredits}
                style={styles.recommendationUnlockTopUp}
              >
                <Text style={styles.recommendationConditionsTitle}>크레딧 충전</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        <View style={styles.recommendationConditions}>
          <Pressable
            style={({ pressed }) => [
              styles.recommendationConditionsToggle,
              pressed && styles.outlineControlPressed,
            ]}
            accessibilityRole="button"
            accessibilityState={{ expanded: conditionsExpanded }}
            accessibilityLabel="선택한 조건 보기"
            onPress={() => setConditionsExpanded(expanded => !expanded)}
          >
            <Text style={styles.recommendationConditionsTitle}>선택한 조건 보기</Text>
            <Text
              accessible={false}
              style={[
                styles.recommendationConditionsChevron,
                conditionsExpanded && styles.recommendationConditionsChevronExpanded,
              ]}
            >
              ›
            </Text>
          </Pressable>
          {conditionsExpanded ? (
            <>
              <Text style={styles.recommendationConditionsMeta}>
                {formatRecommendationSessionTime(session.createdAt)}{session.status === 'failed' ? '에 요청' : '에 저장된 추천'}
              </Text>
              <Text style={styles.recommendationConditionsMeta}>
                {formatRecommendationSessionChildSummary(session)} 기준
              </Text>
              <RecommendationAnswerSummary
                answers={answers}
                questions={recommendationHistoryQuestions(session, answers)}
              />
            </>
          ) : null}
        </View>
        {__DEV__ && session.debug ? (
          <RecommendationDebugPrompt debug={session.debug} />
        ) : null}
      </ScrollView>
    </View>
  );
}

function SettingsScreen({
  user,
  onBack,
  closeRequestRef,
  onSaveChildren,
  onAddChild,
  onRemoveChild,
  onUpdateChild,
  onUpdateDisplayName,
  onUpdateHomeAddress,
  onSelectRegion,
  onResetUser,
  onSignOut,
}: {
  user: User;
  onBack: () => void;
  closeRequestRef: React.MutableRefObject<(() => void) | null>;
  onSaveChildren: (ids: string[]) => Promise<void>;
  onAddChild: (child: Omit<Child, 'id'>) => Promise<string>;
  onRemoveChild: (childId: string) => void;
  onUpdateChild: (
    childId: string,
    childPatch: Partial<Omit<Child, 'id'>>,
  ) => void;
  onUpdateDisplayName: (displayName: string) => void;
  onUpdateHomeAddress: (homeAddress?: UserHomeAddress) => void;
  onSelectRegion: (region: string) => void;
  onResetUser: () => void;
  onSignOut: () => Promise<void>;
}) {
  const [draftChildIds, setDraftChildIds] = useState(user.activeChildIds);
  const [savingSelection, setSavingSelection] = useState(false);
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const savingSelectionRef = useRef(false);
  const mountedRef = useRef(true);
  const previousChildIds = useRef(user.children.map(child => child.id));
  const previousSavedChildIds = useRef(user.activeChildIds);
  const selectionChanged =
    draftChildIds.length !== user.activeChildIds.length ||
    draftChildIds.some(id => !user.activeChildIds.includes(id));
  const selectedChildren = user.children.filter(child =>
    draftChildIds.includes(child.id),
  );
  useEffect(() => {
    const validIds = new Set(user.children.map(child => child.id));
    const addedIds = user.activeChildIds.filter(
      id => validIds.has(id) && !previousChildIds.current.includes(id),
    );
    previousChildIds.current = [...validIds];
    const previousSaved = previousSavedChildIds.current;
    previousSavedChildIds.current = user.activeChildIds;
    setDraftChildIds(previous => {
      // Refresh untouched drafts after hydration while retaining real edits.
      if (previous.length === previousSaved.length && previous.every(id => previousSaved.includes(id))) {
        return user.activeChildIds;
      }
      const next = [
        ...new Set([...previous.filter(id => validIds.has(id)), ...addedIds]),
      ];
      const reconciled =
        next.length > 0
          ? next
          : user.activeChildIds.filter(id => validIds.has(id));
      return reconciled.length === previous.length &&
        reconciled.every(id => previous.includes(id))
        ? previous
        : reconciled;
    });
  }, [user.children, user.activeChildIds]);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const toggleDraftChild = (id: string, included: boolean) => {
    if (savingSelectionRef.current) return;
    setSelectionError(null);
    setDraftChildIds(previous => {
      if (included === previous.includes(id)) return previous;
      const next = included
        ? [...previous, id]
        : previous.filter(childId => childId !== id);
      return next.length > 0 ? next : previous;
    });
  };
  const saveSelection = async () => {
    if (
      savingSelectionRef.current ||
      !selectionChanged ||
      draftChildIds.length === 0
    )
      return;
    savingSelectionRef.current = true;
    setSavingSelection(true);
    setSelectionError(null);
    try {
      await onSaveChildren([...draftChildIds]);
    } catch {
      if (mountedRef.current)
        setSelectionError('선택을 저장하지 못했어요. 다시 시도해 주세요.');
    } finally {
      savingSelectionRef.current = false;
      if (mountedRef.current) setSavingSelection(false);
    }
  };
  const childrenByAge = sortChildrenByAge(user.children);
  const regions = ['서울', '경기', '기타 지역'];
  const [displayNameDraft, setDisplayNameDraft] = useState(user.displayName);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [datePickerTarget, setDatePickerTarget] = useState<string | null>(null);
  const [editingChildId, setEditingChildId] = useState<string | null>(null);
  const [newChildDraft, setNewChildDraft] = useState<Omit<Child, 'id'> | null>(
    null,
  );
  const [postcodeOpen, setPostcodeOpen] = useState(false);
  const displayNameInputRef = useRef<TextInput>(null);
  const newChildDraftDatePickerTarget = 'new-child-draft';
  const canSaveNewChild =
    newChildDraft != null &&
    newChildDraft.nickname.trim().length > 0 &&
    isValidDateInput(newChildDraft.birthDate);

  const commitDisplayName = () => {
    const nextDisplayName = displayNameDraft.trim();

    if (nextDisplayName) {
      onUpdateDisplayName(nextDisplayName);
    } else {
      setDisplayNameDraft(user.displayName);
    }
  };

  const requestLeave = (leave: () => void) => {
    if (savingSelectionRef.current) return;
    if (!selectionChanged) {
      leave();
      return;
    }
    Alert.alert(
      '아이 선택 변경사항',
      '아이 선택 변경사항이 저장되지 않았어요.',
      [
        { text: '계속 편집', style: 'cancel' },
        { text: '변경사항 버리기', style: 'destructive', onPress: leave },
      ],
    );
  };
  const handleBack = () =>
    requestLeave(() => {
      commitDisplayName();
      onBack();
    });
  useEffect(() => {
    closeRequestRef.current = handleBack;
    return () => {
      closeRequestRef.current = null;
    };
  });

  const handleAddChild = () => {
    setNewChildDraft({
      nickname: '',
      birthDate: formatDateInput(defaultBirthDate()),
      gender: 'unknown',
    });
    setEditingChildId(null);
  };

  const handleSaveNewChild = async () => {
    if (savingSelectionRef.current || !canSaveNewChild || !newChildDraft) {
      return;
    }

    try {
      const newChildId = await onAddChild({
        ...newChildDraft,
        nickname: newChildDraft.nickname.trim(),
      });
      setNewChildDraft(null);
      setEditingChildId(newChildId);
    } catch {
      Alert.alert('아이 정보를 저장하지 못했어요', '입력한 정보를 확인하고 다시 저장해 주세요.');
    }
  };

  const setBirthDate = (target: string, selectedDate: Date) => {
    const birthDate = formatDateInput(selectedDate);

    if (target === newChildDraftDatePickerTarget) {
      setNewChildDraft(previousDraft =>
        previousDraft ? { ...previousDraft, birthDate } : previousDraft,
      );
      return;
    }

    onUpdateChild(target, { birthDate });
  };

  const handleBirthDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    if (Platform.OS === 'android') {
      setDatePickerOpen(false);
    }

    if (event.type === 'dismissed' || !selectedDate) {
      return;
    }

    if (datePickerTarget) {
      setBirthDate(datePickerTarget, selectedDate);
    }
  };

  const openBirthDatePicker = (target: string, birthDate?: string) => {
    const value =
      birthDate && isValidDateInput(birthDate)
        ? parseDateInput(birthDate)
        : defaultBirthDate();

    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value,
        mode: 'date',
        maximumDate: new Date(),
        onChange: (event, selectedDate) => {
          if (event.type !== 'dismissed' && selectedDate) {
            setBirthDate(target, selectedDate);
          }
        },
      });
      return;
    }

    setDatePickerTarget(target);
    setDatePickerOpen(true);
  };

  return (
    <ScrollView
      style={styles.settingsWarmRoot}
      contentContainerStyle={styles.settingsScreen}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.settingsPageTitle}>설정</Text>
        </View>
        <Pressable
          style={styles.settingsCloseButton}
          accessibilityRole="button"
          onPress={handleBack}
          accessibilityLabel="Close settings"
        >
          <Text style={styles.settingsCloseText}>×</Text>
        </Pressable>
      </View>

      <View style={styles.settingsGuardian}>
        <Text style={styles.settingsSectionHeading}>보호자</Text>
        <Text style={styles.settingsHelp}>앱에서 사용할 이름이에요.</Text>
        <TextInput
          ref={displayNameInputRef}
          style={[styles.textInput, styles.settingsNameInput]}
          accessibilityLabel="보호자 이름"
          defaultValue={user.displayName}
          onChangeText={setDisplayNameDraft}
          onBlur={commitDisplayName}
          placeholder="보호자 이름"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="default"
          returnKeyType="done"
          textContentType="none"
        />
      </View>

      <View style={styles.settingsSection}>
        <Text style={styles.settingsSectionHeading}>추천에 포함할 아이</Text>
        <Text style={styles.settingsHelp}>추천받을 아이를 선택해 주세요.</Text>

        {childrenByAge.map(child => {
          const selected = draftChildIds.includes(child.id);
          const editing = editingChildId === child.id;

          return (
            <View
              key={child.id}
              style={[
                styles.childCard,
                styles.settingsChildCard,
                styles.settingsSavedChildCard,
                selected && styles.settingsChildSelected,
              ]}
            >
              <View
                style={[styles.childCardHeader, styles.settingsChildHeader]}
              >
                <View style={styles.settingsChildSummary}>
                  <Text style={[styles.childName, styles.settingsChildName]}>
                    {child.nickname}
                  </Text>
                  <Text style={styles.settingsChildMeta}>
                    {child.birthDate.replace(/-/g, '.')} ·{' '}
                    {formatChildAge(child)} · {formatGender(child.gender)}
                  </Text>
                </View>
                <View
                  style={[styles.childActions, styles.settingsChildActions]}
                >
                  <View style={styles.settingsChildToggle}>
                    <Switch
                      value={selected}
                      onValueChange={included =>
                        toggleDraftChild(child.id, included)
                      }
                      disabled={
                        savingSelection ||
                        (selected && selectedChildren.length === 1)
                      }
                      accessibilityLabel={`Toggle ${child.nickname} recommendation`}
                      accessibilityHint="추천에 포함할 아이를 최소 한 명 유지해야 해요."
                      trackColor={{ false: '#D8D1CC', true: colors.primary }}
                      thumbColor={colors.surface}
                      ios_backgroundColor="#D8D1CC"
                    />
                  </View>
                </View>
              </View>

              {editing ? (
                <View style={styles.childFormFields}>
                  <TextInput
                    style={[
                      styles.textInput,
                      styles.childFormInput,
                      styles.settingsNameInput,
                    ]}
                    defaultValue={child.nickname}
                    onChangeText={nickname =>
                      onUpdateChild(child.id, { nickname })
                    }
                    placeholder="아이 이름 또는 별명"
                    placeholderTextColor={colors.muted}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="default"
                    returnKeyType="done"
                    textContentType="none"
                  />

                  <Pressable
                    style={styles.datePickerButton}
                    onPress={() =>
                      openBirthDatePicker(child.id, child.birthDate)
                    }
                  >
                    <Text style={styles.datePickerText}>{child.birthDate}</Text>
                    <Text style={styles.childMeta}>
                      {formatChildAge(child)}
                    </Text>
                  </Pressable>

                  <View style={styles.wrapRow}>
                    {(['unknown', 'female', 'male'] as ChildGender[]).map(
                      gender => (
                        <Pressable
                          key={gender}
                          onPress={() => onUpdateChild(child.id, { gender })}
                        >
                          <Chip
                            label={formatGender(gender)}
                            selected={gender === child.gender}
                          />
                        </Pressable>
                      ),
                    )}
                  </View>
                  <SchoolPicker value={child} onChange={school => onUpdateChild(child.id, school)} />
                </View>
              ) : null}

              <View style={styles.settingsChildFooter}>
                <Pressable
                  style={styles.settingsChildFooterAction}
                  disabled={savingSelection}
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${child.nickname}`}
                  onPress={() => setEditingChildId(editing ? null : child.id)}
                >
                  <Text style={styles.settingsEditText}>
                    {editing ? '완료' : '수정'}
                  </Text>
                </Pressable>
                {user.children.length > 1 && (
                  <Pressable
                    style={[
                      styles.settingsChildFooterAction,
                      styles.settingsChildDeleteAction,
                    ]}
                    disabled={savingSelection}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${child.nickname}`}
                    onPress={() => onRemoveChild(child.id)}
                  >
                    <Text style={styles.settingsResetText}>삭제</Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}

        {newChildDraft ? (
          <View style={[styles.childCard, styles.settingsChildCard]}>
            <Text style={[styles.childName, styles.settingsChildName]}>
              새 아이
            </Text>
            <View style={styles.childFormFields}>
              <TextInput
                style={[
                  styles.textInput,
                  styles.childFormInput,
                  styles.settingsNameInput,
                ]}
                value={newChildDraft.nickname}
                onChangeText={nickname =>
                  setNewChildDraft(previousDraft =>
                    previousDraft
                      ? { ...previousDraft, nickname }
                      : previousDraft,
                  )
                }
                placeholder="아이 이름 또는 별명"
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="default"
                returnKeyType="done"
                textContentType="none"
              />

              <View style={styles.birthDateFields}>
                <Text style={styles.settingsLabel}>생년월일</Text>
                <View style={styles.birthDateInputRow}>
                  <TextInput
                    style={[
                      styles.textInput,
                      styles.childFormInput,
                      styles.birthDateInput,
                    ]}
                    value={newChildDraft.birthDate}
                    onBlur={() =>
                      setNewChildDraft(previousDraft =>
                        previousDraft
                          ? {
                              ...previousDraft,
                              birthDate: normalizeBirthDateInput(
                                previousDraft.birthDate,
                              ),
                            }
                          : previousDraft,
                      )
                    }
                    onChangeText={birthDate =>
                      setNewChildDraft(previousDraft =>
                        previousDraft
                          ? {
                              ...previousDraft,
                              birthDate: formatBirthDateInput(birthDate),
                            }
                          : previousDraft,
                      )
                    }
                    placeholder="YYYYMMDD / YYYY-MM-DD"
                    placeholderTextColor={colors.muted}
                    keyboardType="numbers-and-punctuation"
                    maxLength={10}
                    accessibilityLabel="New child birth date"
                  />
                  <Pressable
                    style={styles.birthDatePickerButton}
                    accessibilityLabel="Choose new child birth date"
                    accessibilityRole="button"
                    onPress={() =>
                      openBirthDatePicker(
                        newChildDraftDatePickerTarget,
                        newChildDraft.birthDate,
                      )
                    }
                  >
                    <View style={styles.calendarIcon} accessible={false}>
                      <View style={styles.calendarIconHeader} />
                      <View style={styles.calendarIconGrid}>
                        {[0, 1, 2, 3].map(day => (
                          <View key={day} style={styles.calendarIconDay} />
                        ))}
                      </View>
                    </View>
                  </Pressable>
                </View>
                <Text style={styles.childMeta}>
                  {isValidDateInput(newChildDraft.birthDate)
                    ? formatChildAge(newChildDraft)
                    : '오늘까지의 올바른 날짜를 입력해주세요 (YYYYMMDD 또는 YYYY-MM-DD)'}
                </Text>
              </View>

              <View style={styles.wrapRow}>
                {(['unknown', 'female', 'male'] as ChildGender[]).map(
                  gender => (
                    <Pressable
                      key={gender}
                      onPress={() =>
                        setNewChildDraft(previousDraft =>
                          previousDraft
                            ? { ...previousDraft, gender }
                            : previousDraft,
                        )
                      }
                    >
                      <Chip
                        label={formatGender(gender)}
                        selected={gender === newChildDraft.gender}
                      />
                    </Pressable>
                  ),
                )}
              </View>
              <SchoolPicker value={newChildDraft} onChange={school =>
                setNewChildDraft(previous => previous ? { ...previous, ...school } : previous)
              } />
            </View>

            <View style={styles.childDraftActions}>
              <Pressable
                style={styles.secondaryButton}
                onPress={() => setNewChildDraft(null)}
                accessibilityLabel="Cancel adding child"
              >
                <Text style={styles.secondaryButtonText}>취소</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.primaryButton,
                  styles.childDraftActionButton,
                  !canSaveNewChild && styles.buttonDisabled,
                ]}
                onPress={handleSaveNewChild}
                disabled={!canSaveNewChild || savingSelection}
                accessibilityLabel="Save child"
              >
                <Text style={styles.primaryButtonText}>저장</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            style={[styles.addChildButton, styles.settingsAddChild]}
            onPress={handleAddChild}
            disabled={savingSelection}
            accessibilityLabel="Add child"
          >
            <Text style={styles.settingsAddChildPlus}>＋</Text>
            <Text style={styles.settingsAddChildText}>아이 추가</Text>
          </Pressable>
        )}
        {datePickerOpen && Platform.OS === 'ios' && datePickerTarget ? (
          <DateTimePicker
            value={datePickerValue(
              datePickerTarget,
              user.children,
              newChildDraft,
              newChildDraftDatePickerTarget,
            )}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            maximumDate={new Date()}
            onChange={handleBirthDateChange}
          />
        ) : null}
        {selectionError && (
          <Text
            accessibilityLiveRegion="polite"
            style={styles.settingsSelectionError}
          >
            {selectionError}
          </Text>
        )}
        <Pressable
          style={[
            styles.settingsSaveSelection,
            (!selectionChanged || savingSelection) &&
              styles.settingsSaveSelectionDisabled,
          ]}
          disabled={
            !selectionChanged || savingSelection || draftChildIds.length === 0
          }
          accessibilityRole="button"
          accessibilityLabel="Save child selection"
          accessibilityState={{
            disabled:
              !selectionChanged ||
              savingSelection ||
              draftChildIds.length === 0,
            busy: savingSelection,
          }}
          onPress={saveSelection}
        >
          <Text
            style={[
              styles.settingsSaveSelectionText,
              (!selectionChanged || savingSelection) &&
                styles.settingsSaveSelectionTextDisabled,
            ]}
          >
            {savingSelection ? '저장 중…' : '선택 저장'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.settingsSection}>
        <Text style={styles.settingsSectionHeading}>거주지</Text>
        <Text style={styles.settingsHelp}>추천과 탐색의 기준 지역이에요.</Text>
        <View style={styles.settingsResidenceCard}>
          <AddressSummaryCard
            warm
            homeAddress={user.homeAddress}
            onOpenPostcode={() => setPostcodeOpen(true)}
          />
          {user.homeAddress ? (
            <TextInput
              style={[styles.textInput, styles.settingsNameInput]}
              value={user.homeAddress.detailAddress ?? ''}
              onChangeText={detailAddress =>
                onUpdateHomeAddress({
                  ...user.homeAddress!,
                  detailAddress,
                })
              }
              placeholder="상세 주소 예: 101동 1203호"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              textContentType="fullStreetAddress"
            />
          ) : null}
          <View style={[styles.wrapRow, styles.settingsResidenceRegions]}>
            {regions.map(region => (
              <Pressable
                key={region}
                style={[
                  styles.settingsRegion,
                  region === user.homeRegion && styles.settingsRegionOn,
                ]}
                onPress={() => onSelectRegion(region)}
                accessibilityRole="button"
                accessibilityState={{ selected: region === user.homeRegion }}
              >
                <Text
                  style={[
                    styles.settingsRegionText,
                    region === user.homeRegion &&
                      styles.settingsSelectionLabelOn,
                  ]}
                >
                  {region}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      <PostcodeModal
        visible={postcodeOpen}
        onClose={() => setPostcodeOpen(false)}
        onSelect={nextAddress => {
          const keepDetailAddress = addressesShareSameBase(
            user.homeAddress,
            nextAddress,
          );

          onUpdateHomeAddress({
            ...nextAddress,
            detailAddress: keepDetailAddress
              ? user.homeAddress?.detailAddress
              : undefined,
          });
          setPostcodeOpen(false);
        }}
      />

      <View style={styles.settingsAccountSection}>
        <Text style={styles.settingsAccountHeading}>계정</Text>
        <Pressable
          style={styles.settingsAccountAction}
          onPress={() =>
            requestLeave(() => {
              void onSignOut();
            })
          }
          accessibilityRole="button"
          accessibilityLabel="Sign out from Google"
        >
          <Text style={styles.settingsAccountText}>로그아웃</Text>
        </Pressable>
        <Pressable
          style={styles.settingsAccountAction}
          onPress={() => requestLeave(onResetUser)}
          accessibilityRole="button"
          accessibilityLabel="Reset user information"
        >
          <Text style={styles.settingsResetText}>사용자 정보 초기화</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function AddressSummaryCard({
  warm = false,
  homeAddress,
  onOpenPostcode,
}: {
  warm?: boolean;
  homeAddress?: UserHomeAddress;
  onOpenPostcode: () => void;
}) {
  return (
    <View style={[styles.addressCard, warm && styles.settingsAddressCard]}>
      <View style={styles.addressTextGroup}>
        <Text
          style={[styles.addressTitle, warm && styles.settingsAddressTitle]}
        >
          {homeAddress ? formatHomeAddress(homeAddress) : '주소 미설정'}
        </Text>
        <Text style={[styles.addressMeta, warm && styles.settingsAddressMeta]}>
          {homeAddress?.zonecode
            ? `우편번호 ${homeAddress.zonecode}`
            : '도로명 주소 검색으로 기준 위치를 설정해요.'}
        </Text>
      </View>
      <Pressable
        style={[
          styles.addressSearchButton,
          warm && styles.settingsAddressSearch,
        ]}
        onPress={onOpenPostcode}
        accessibilityLabel="Open postcode search"
      >
        <Text
          style={[
            styles.addressSearchButtonText,
            warm && styles.settingsAddressSearchText,
          ]}
        >
          {homeAddress ? '변경' : warm ? '주소 검색' : '검색'}
        </Text>
      </Pressable>
    </View>
  );
}

function PostcodeModal({
  visible,
  onClose,
  onSelect,
}: {
  visible: boolean;
  onClose: () => void;
  onSelect: (homeAddress: UserHomeAddress) => void;
}) {
  const handleSelectedAddress = (data: UserHomeAddress) => {
    const address = data.roadAddress || data.address || data.jibunAddress || '';

    if (!address.trim()) {
      return;
    }

    onSelect({
      address,
      roadAddress: data.roadAddress || undefined,
      jibunAddress: data.jibunAddress || undefined,
      zonecode: data.zonecode || undefined,
      sido: data.sido || undefined,
      sigungu: data.sigungu || undefined,
      bname: data.bname || undefined,
      buildingName: data.buildingName || undefined,
    });
  };

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data) as UserHomeAddress;

      handleSelectedAddress(data);
    } catch {
      onClose();
    }
  };

  const handleShouldStartLoad = ({ url }: { url: string }) => {
    const selectedAddress = parsePostcodeSelectionUrl(url);

    if (selectedAddress) {
      handleSelectedAddress(selectedAddress);
      return false;
    }

    return true;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.postcodeModalRoot}>
        <View style={styles.postcodeModalHeader}>
          <View>
            <Text style={styles.settingsLabel}>주소 검색</Text>
            <Text style={styles.postcodeModalTitle}>기준 주소 선택</Text>
          </View>
          <Pressable
            style={styles.iconButton}
            onPress={onClose}
            accessibilityLabel="Close postcode search"
          >
            <Text style={styles.iconButtonText}>×</Text>
          </Pressable>
        </View>
        <WebView
          source={{
            html: postcodeSearchHtml,
            baseUrl: 'https://postcode.map.kakao.com',
          }}
          style={styles.postcodeWebView}
          originWhitelist={['*']}
          domStorageEnabled
          javaScriptEnabled
          mixedContentMode="always"
          onMessage={handleMessage}
          onShouldStartLoadWithRequest={handleShouldStartLoad}
          setSupportMultipleWindows={false}
          thirdPartyCookiesEnabled
        />
      </SafeAreaView>
    </Modal>
  );
}

function FilterSheet({
  user,
  isSignedIn,
  onOpenSettings,
  onSignIn,
  onToggleChild,
  filters,
  bottomInset,
  onChangeFilters,
  onClose,
}: {
  user: User;
  isSignedIn: boolean;
  onOpenSettings: () => void;
  onSignIn: () => Promise<void>;
  onToggleChild: (id: string) => void;
  filters: ExploreFilters;
  bottomInset: number;
  onChangeFilters: (filters: ExploreFilters) => void;
  onClose: () => void;
}) {
  const [signingInFromExplore, setSigningInFromExplore] = useState(false);
  const [childFilterSignInPromptOpen, setChildFilterSignInPromptOpen] =
    useState(false);
  const handleExploreSignIn = async () => {
    setSigningInFromExplore(true);
    await onSignIn().finally(() => {
      setSigningInFromExplore(false);
      setChildFilterSignInPromptOpen(false);
    });
  };
  const childrenByAge = sortChildrenByAge(user.children);
  const canUseChildFilters = isSignedIn && childrenByAge.length > 0;
  const [draftFilters, setDraftFilters] = useState(filters);
  const updateFilter = <Key extends keyof ExploreFilters>(
    key: Key,
    value: ExploreFilters[Key],
  ) => {
    setDraftFilters(previousFilters => ({ ...previousFilters, [key]: value }));
  };

  const applyFilters = () => {
    onChangeFilters(draftFilters);
    onClose();
  };

  return (
    <View style={styles.sheetOverlay}>
      <Pressable style={styles.sheetDim} onPress={onClose} />
      <View
        style={[styles.sheet, bottomInsetPadding(bottomInset, spacing.xxxl)]}
      >
        <View style={styles.grabber} />
        <View style={styles.sheetHeader}>
          <View>
            <Text style={styles.sheetTitle}>필터</Text>
            <Text style={styles.sheetSubtitle}>
              직접 찾고 싶은 조건만 좁혀보세요
            </Text>
          </View>
          <Pressable onPress={() => setDraftFilters(defaultExploreFilters)}>
            <Text style={styles.linkText}>초기화</Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.sheetScroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.exploreControlSection}>
            <Text
              style={[
                styles.exploreControlLabel,
                styles.exploreControlLabelInMasthead,
              ]}
            >
              아이 월령 기준
            </Text>
            {canUseChildFilters ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.childChipRow}
                contentContainerStyle={styles.childChipRowContent}
              >
                {childrenByAge.map(child => {
                  const selected = user.activeChildIds.includes(child.id);

                  return (
                    <Pressable
                      key={child.id}
                      onPress={() => onToggleChild(child.id)}
                      accessibilityLabel={`Toggle ${child.nickname} exploration age context`}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                    >
                      <ChildContextChip child={child} selected={selected} />
                    </Pressable>
                  );
                })}
                <Pressable
                  style={styles.childContextAddButton}
                  onPress={onOpenSettings}
                  accessibilityLabel="Add child from settings"
                >
                  <Text style={styles.childContextAddText}>＋ 아이 추가</Text>
                </Pressable>
              </ScrollView>
            ) : (
              <Pressable
                style={styles.exploreChildFilterAddBox}
                onPress={() => {
                  if (isSignedIn) {
                    onOpenSettings();
                  } else {
                    setChildFilterSignInPromptOpen(true);
                  }
                }}
                accessibilityLabel={
                  isSignedIn
                    ? 'Add child from settings'
                    : 'Open child age filter sign in prompt'
                }
              >
                <Text style={styles.exploreChildFilterAddIcon}>＋</Text>
                <Text style={styles.exploreChildFilterAddText}>
                  아이 정보 추가
                </Text>
              </Pressable>
            )}
          </View>

          <ChildFilterSignInPrompt
            signingIn={signingInFromExplore}
            visible={childFilterSignInPromptOpen}
            onClose={() => setChildFilterSignInPromptOpen(false)}
            onSignIn={handleExploreSignIn}
          />

          <Text style={styles.fieldLabel}>아이 월령</Text>
          <View style={styles.wrapRow}>
            <Pressable
              onPress={() => updateFilter('ageFit', !draftFilters.ageFit)}
            >
              <Chip
                label="선택한 아이에게 맞는 행사"
                selected={draftFilters.ageFit}
              />
            </Pressable>
          </View>

          <Text style={styles.fieldLabel}>일정</Text>
          <View style={styles.wrapRow}>
            {[
              ['scheduled', '예정'],
              ['ongoing', '진행중'],
            ].map(([value, label]) => (
              <Pressable
                key={value}
                accessibilityLabel={`Filter schedule ${label}`}
                onPress={() => updateFilter('date', value as DateFilter)}
              >
                <Chip
                  label={label}
                  selected={
                    draftFilters.date === 'active' ||
                    draftFilters.date === value
                  }
                />
              </Pressable>
            ))}
          </View>

          <Text style={styles.fieldLabel}>지역</Text>
          <View style={styles.wrapRow}>
            {[
              ['all', '전체'],
              ['seoul', '서울'],
              ['gyeonggi', '경기'],
              ['other', '기타 지역'],
            ].map(([value, label]) => (
              <Pressable
                key={value}
                onPress={() => updateFilter('region', value as RegionFilter)}
              >
                <Chip label={label} selected={draftFilters.region === value} />
              </Pressable>
            ))}
          </View>

          <Text style={styles.fieldLabel}>가격</Text>
          <View style={styles.wrapRow}>
            {[
              ['all', '전체'],
              ['free', '무료'],
              ['paid', '유료'],
            ].map(([value, label]) => (
              <Pressable
                key={value}
                onPress={() => updateFilter('price', value as PriceFilter)}
              >
                <Chip label={label} selected={draftFilters.price === value} />
              </Pressable>
            ))}
          </View>

          <Text style={styles.fieldLabel}>공간</Text>
          <View style={styles.wrapRow}>
            {[
              ['all', '전체'],
              ['indoor', '실내'],
              ['outdoor', '야외'],
            ].map(([value, label]) => (
              <Pressable
                key={value}
                onPress={() => updateFilter('place', value as PlaceFilter)}
              >
                <Chip label={label} selected={draftFilters.place === value} />
              </Pressable>
            ))}
          </View>

          <Text style={styles.fieldLabel}>예약</Text>
          <View style={styles.wrapRow}>
            {[
              ['all', '전체'],
              ['required', '예약 필요'],
              ['notRequired', '예약 불필요'],
            ].map(([value, label]) => (
              <Pressable
                key={value}
                onPress={() =>
                  updateFilter('reservation', value as ReservationFilter)
                }
              >
                <Chip
                  label={label}
                  selected={draftFilters.reservation === value}
                />
              </Pressable>
            ))}
          </View>

          <Pressable
            style={[styles.primaryButton, styles.sheetApplyButton]}
            onPress={applyFilters}
            accessibilityLabel="Apply filters"
          >
            <Text style={styles.primaryButtonText}>결과 보기</Text>
          </Pressable>
        </ScrollView>
      </View>
    </View>
  );
}

function EventCard({
  event,
  result,
  tone,
  onPress,
}: {
  event: BabyrooEvent;
  result?: RecommendationResult;
  tone: number;
  onPress: () => void;
}) {
  const color = [colors.primarySoft, colors.blue, colors.mint, colors.lilac][
    tone % 4
  ];
  const tabSwipePress = useTabSwipePressGuard(onPress);
  const venue = result ? event.venueName?.trim() : undefined;
  const price = eventPriceSummary(event);
  const amenities = eventAmenities(event).filter(item => item.available === true);
  const facts = [
    venue && !event.title.includes(venue) ? venue : undefined,
    [event.region, event.locality].filter(Boolean).join(' '),
    event.indoor == null ? undefined : event.indoor ? '실내' : '야외',
    price,
  ].filter(Boolean).join(' · ');
  const caution = result?.caution ? `확인할 점. ${result.caution}` : undefined;
  const thumbnail = (
    <View
      style={[
        styles.thumbnail,
        result ? styles.recommendationThumbnail : [styles.thumbnailFeature, styles.exploreThumbnail],
        { backgroundColor: color },
      ]}
    >
      {event.imageUrl ? (
        <Image
          source={{ uri: event.imageUrl }}
          resizeMode="cover"
          style={styles.thumbnailImage}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <EventThumbnailFallback event={event} tone={tone} showSourceLabel={!result} />
      )}
    </View>
  );

  return (
    <Pressable
      style={[
        styles.eventCard,
        result ? styles.recommendationVenueCard : styles.exploreCard,
      ]}
      onPress={tabSwipePress.onPress}
      onTouchStart={tabSwipePress.onTouchStart}
      onTouchMove={tabSwipePress.onTouchMove}
      onTouchEnd={tabSwipePress.onTouchEnd}
      accessibilityRole={result ? 'button' : undefined}
      accessibilityLabel={result
        ? [event.title, facts, ...result.reasons, caution, '상세 보기'].filter(Boolean).join('. ')
        : [`Open ${event.title}`, ...amenities.map(item => item.label)].filter(Boolean).join('. ')}
    >
      {result ? (
        <>
          <View style={styles.recommendationVenueHeader}>
            {thumbnail}
            <View style={styles.recommendationVenueHeading}>
              <Text style={styles.recommendationVenueTitle}>{event.title}</Text>
              {facts ? <Text style={styles.recommendationVenueFacts}>{facts}</Text> : null}
            </View>
          </View>
          {result.reasons.length > 0 || result.caution ? (
            <View style={styles.recommendationReasonBox}>
              {result.reasons.map(reason => (
                <Text key={reason} style={styles.recommendationReasonText}>
                  {reason}
                </Text>
              ))}
              {result.caution ? (
                <Text style={styles.recommendationCautionText}>{result.caution}</Text>
              ) : null}
            </View>
          ) : null}
          <Text style={styles.recommendationVenueAction}>상세 보기 ›</Text>
        </>
      ) : (
        <>
          {thumbnail}
          <ExploreListingText event={event} amenities={amenities} />
        </>
      )}
    </Pressable>
  );
}

function ExploreListingText({ event, amenities }: {
  event: BabyrooEvent;
  amenities: ReadonlyArray<ReturnType<typeof eventAmenities>[number]>;
}) {
  const normalize = (value: string) => value.trim().replace(/\s+/g, ' ');
  const venue = normalize(event.venueName);
  const guardian =
    event.guardianRequired ??
    event.tags.some(tag => tag.replace(/\s/g, '') === '보호자동반');
  const reservation =
    event.reservationRequired ??
    event.tags.some(tag => tag.replace(/\s/g, '') === '예약필요');
  const facts = [
    eventPriceSummary(event) ?? formatPriceType(event.priceType),
    event.indoor == null ? undefined : event.indoor ? '실내' : '야외',
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <View style={styles.listingText}>
      <View style={styles.listingHeadingRow}>
        <Text style={styles.listingKicker}>
          {event.locality || '지역 확인'} · {thumbnailCategoryLabel(event)}
        </Text>
        {reservation && (
          <View style={styles.reservationPill}>
            <Text style={styles.reservationLabel}>예약 필요</Text>
          </View>
        )}
      </View>
      <Text style={styles.listingTitle}>{event.title}</Text>
      {venue && !normalize(event.title).includes(venue) ? (
        <Text style={styles.listingMeta}>{venue}</Text>
      ) : null}
      <Text style={styles.listingMeta}>
        {[formatAge(event), guardian && '보호자 동반']
          .filter(Boolean)
          .join(' · ')}
      </Text>
      <Text style={styles.listingMeta}>{facts}</Text>
      {amenities.length > 0 ? (
        <View style={styles.listingAmenities}>
          {amenities.map(({ icon, label }) => (
            <View key={icon} style={styles.listingAmenity}>
              <Image source={detailIcons[icon]} style={styles.listingAmenityIcon} accessible={false} />
              <Text style={styles.listingKicker}>{label}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {event.crowdingArea && (
        <Text style={styles.detailCrowdingTeaser}>주변 혼잡도 확인 ›</Text>
      )}
    </View>
  );
}

function EventThumbnailFallback({
  event,
  showSourceLabel = true,
  tone,
}: {
  event: BabyrooEvent;
  showSourceLabel?: boolean;
  tone: number;
}) {
  const palette = [
    [colors.primary, colors.primarySoft],
    [colors.blueText, colors.lilac],
    [colors.mintText, colors.mint],
    [colors.amberText, colors.amber],
  ][tone % 4];

  return (
    <View style={styles.thumbnailFallback}>
      <View
        style={[styles.thumbnailBackdrop, { backgroundColor: palette[1] }]}
      />
      <View
        style={[styles.thumbnailTopLine, { backgroundColor: palette[0] }]}
      />
      {showSourceLabel ? (
        <Text style={styles.thumbnailSourceText} numberOfLines={1}>
          {thumbnailSourceLabel(event)}
        </Text>
      ) : null}
      <Text style={styles.thumbnailCategoryText} numberOfLines={1}>
        {thumbnailCategoryLabel(event)}
      </Text>
    </View>
  );
}

function Chip({
  label,
  selected,
  dense,
  outline,
}: {
  label: string;
  selected?: boolean;
  dense?: boolean;
  outline?: boolean;
}) {
  return (
    <View
      style={[
        styles.chip,
        outline && styles.chipOutline,
        selected &&
          (outline ? styles.chipOutlineSelected : styles.chipSelected),
        dense && styles.chipDense,
      ]}
    >
      <Text
        style={[
          styles.chipText,
          outline && styles.chipOutlineText,
          selected &&
            (outline
              ? styles.chipOutlineTextSelected
              : styles.chipTextSelected),
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

function ChildContextChip({
  child,
  selected,
}: {
  child: Child;
  selected: boolean;
}) {
  return (
    <View
      style={[
        styles.childContextChip,
        selected && styles.childContextChipSelected,
      ]}
    >
      <Text
        style={[
          styles.childContextName,
          selected && styles.childContextNameSelected,
        ]}
        numberOfLines={1}
      >
        {child.nickname} · {formatChildAge(child)}
      </Text>
    </View>
  );
}

const detailIcons = {
  age: require('./assets/icons/detail/age.png'),
  price: require('./assets/icons/detail/price.png'),
  reservation: require('./assets/icons/detail/reservation.png'),
  venue: require('./assets/icons/detail/venue.png'),
  back: require('./assets/icons/detail/back.png'),
  clock: require('./assets/icons/detail/clock.png'),
  stroller: require('./assets/icons/detail/stroller.png'),
  nursing: require('./assets/icons/detail/nursing.png'),
  parking: require('./assets/icons/detail/parking.png'),
  people: require('./assets/icons/detail/people.png'),
};

function GuideRow({ icon, label, value }: {
  icon: keyof typeof detailIcons;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailInfoRow}>
      <View style={styles.detailInfoHeading}>
        <Image source={detailIcons[icon]} style={styles.detailInfoIcon} accessible={false}
          importantForAccessibility="no" />
        <Text style={styles.detailInfoLabel}>{label}</Text>
      </View>
      <Text style={styles.detailInfoValue}>{value}</Text>
    </View>
  );
}

function Fact({
  label,
  value,
  icon,
  fullWidth,
}: {
  label: string;
  value: string;
  icon: 'age' | 'price' | 'reservation' | 'venue';
  fullWidth: boolean;
}) {
  return (
    <View style={[styles.fact, fullWidth && styles.factFullWidth]}>
      <Image
        source={detailIcons[icon]}
        style={styles.factIcon}
        accessible={false}
        importantForAccessibility="no"
      />
      <View style={styles.factText}>
        <Text style={styles.factLabel}>{label}</Text>
        <Text style={styles.factValue}>{value}</Text>
      </View>
    </View>
  );
}

function BottomTabs({
  activeTab,
  bottomInset,
  onChange,
}: {
  activeTab: Tab;
  bottomInset: number;
  onChange: (tab: Tab) => void;
}) {
  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'home', label: '추천' },
    { id: 'explore', label: '탐색' },
  ];

  return (
    <View
      style={[styles.bottomTabs, { paddingBottom: bottomInset }]}
      accessibilityLabel="Bottom navigation"
    >
      {tabs.map(tab => {
        const active = tab.id === activeTab;
        return (
          <Pressable
            key={tab.id}
            style={styles.tabButton}
            onPress={() => onChange(tab.id)}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: active }}
          >
            <View accessible={false} style={styles.tabIcon}>
              {tab.id === 'explore' ? (
                <>
                  <View
                    style={[
                      styles.searchIconLens,
                      active && styles.activeIconStroke,
                    ]}
                  />
                  <View
                    style={[
                      styles.searchIconHandle,
                      active && styles.activeIconFill,
                    ]}
                  />
                </>
              ) : (
                <>
                  <View
                    style={[
                      styles.homeIconRoof,
                      active && styles.activeIconStroke,
                    ]}
                  />
                  <View
                    style={[
                      styles.homeIconWalls,
                      active && styles.activeIconStroke,
                    ]}
                  />
                </>
              )}
            </View>
            <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
              {tab.label}
            </Text>
            {active && <View accessible={false} style={styles.tabUnderline} />}
          </Pressable>
        );
      })}
    </View>
  );
}

function buildExploreEventListQuery(
  searchQuery: string,
  filters: ExploreFilters,
  selectedChildren: Child[],
): BabyrooEventListQuery {
  const query: BabyrooEventListQuery = {
    limit: 300,
  };
  const trimmedSearchQuery = searchQuery.trim();

  if (trimmedSearchQuery) {
    query.q = trimmedSearchQuery;
  }

  if (filters.exploreEventTypes.length > 0) {
    query.eventType = [...filters.exploreEventTypes].sort().join(',');
  }

  if (filters.region === 'seoul') {
    query.region = '서울';
  }

  if (filters.region === 'gyeonggi') {
    query.region = '경기';
  }

  if (filters.ageFit && selectedChildren.length > 0) {
    query.childBirthDate = selectedChildren[0].birthDate;
  }

  if (filters.price !== 'all') {
    query.priceType = filters.price;
  }

  if (filters.place === 'indoor') {
    query.indoor = true;
  }

  if (filters.place === 'outdoor') {
    query.indoor = false;
  }

  if (filters.reservation === 'required') {
    query.reservationRequired = true;
  }

  if (filters.reservation === 'notRequired') {
    query.reservationRequired = false;
  }

  return query;
}

function filterEvents(
  events: BabyrooEvent[],
  searchQuery: string,
  filters: ExploreFilters,
  selectedChildren: Child[],
) {
  const normalizedQuery = normalizeSearchText(searchQuery);
  const today = seoulCalendarDate();
  const selectedChildAges = selectedChildren.map(child => ({
    ageMonths: calculateAgeMonths(child.birthDate, new Date(today + 'T00:00:00')),
    birthDate: child.birthDate,
  }));

  return events.filter(event => {
    if (normalizedQuery && !eventMatchesSearchQuery(event, normalizedQuery)) {
      return false;
    }

    if (
      filters.ageFit &&
      !eventFitsAllSelectedChildren(event, selectedChildAges, today)
    ) {
      return false;
    }

    if (!eventMatchesDateFilter(event, filters.date)) {
      return false;
    }

    if (!eventMatchesRegionFilter(event, filters.region)) {
      return false;
    }

    if (!eventMatchesExploreEventTypes(event, filters.exploreEventTypes)) {
      return false;
    }

    if (filters.price !== 'all' && event.priceType !== filters.price) {
      return false;
    }

    if (filters.place === 'indoor' && event.indoor !== true) {
      return false;
    }

    if (filters.place === 'outdoor' && event.indoor !== false) {
      return false;
    }

    if (!eventMatchesReservationFilter(event, filters.reservation)) {
      return false;
    }

    return true;
  });
}

function buildRecommendationQuestions(
  events: BabyrooEvent[],
  selectedChildren: Child[],
  answers: RecommendationAnswerMap,
  userHomeAddress?: UserHomeAddress,
  departureAddress?: UserHomeAddress,
  asOfDate = new Date(),
) {
  return [
    ...coreRecommendationQuestions(answers, userHomeAddress, departureAddress),
    selectAdaptiveRecommendationQuestion(events, selectedChildren, asOfDate),
  ];
}

const durationRecommendationQuestion: RecommendationQuestion = {
  id: 'duration',
  prompt: '짧게 머물 수 있는 곳이 좋으세요?',
  options: [
    { label: '짧은 코스가 좋아요', value: 'duration_short' },
    { label: '상관없어요', value: 'duration_any' },
  ],
};
const placeRecommendationQuestion: RecommendationQuestion = {
  id: 'place',
  prompt: '실내와 야외 중 어디가 더 편하세요?',
  options: [
    { label: '실내 위주', value: 'place_indoor' },
    { label: '야외도 좋아요', value: 'place_outdoor' },
    { label: '상관없어요', value: 'place_any' },
  ],
};
const activityRecommendationQuestion: RecommendationQuestion = {
  id: 'activityStyle',
  prompt: '어떤 활동이 더 끌리세요?',
  options: [
    { label: '직접 체험', value: 'activity_experience' },
    { label: '전시 관람', value: 'activity_exhibition' },
    { label: '상관없어요', value: 'activity_any' },
  ],
};

function selectAdaptiveRecommendationQuestion(
  events: BabyrooEvent[],
  selectedChildren: Child[],
  asOfDate = new Date(),
): RecommendationQuestion {
  const youngestChildAge = selectedChildren.reduce<number | null>(
    (youngestAge, child) => {
      const childAge = calculateAgeMonths(child.birthDate, asOfDate);
      return youngestAge == null ? childAge : Math.min(youngestAge, childAge);
    },
    null,
  );

  if (youngestChildAge != null && youngestChildAge < 24) {
    return durationRecommendationQuestion;
  }
  if (events.some(event => event.indoor === true) && events.some(event => event.indoor === false)) {
    return placeRecommendationQuestion;
  }
  return activityRecommendationQuestion;
}

function recommendationSessionAnswers(session: RecommendationSession): RecommendationAnswerMap {
  return session.answers && Object.keys(session.answers).length > 0
    ? session.answers
    : preferencesToAnswers(session.preferences);
}

function recommendationHistoryQuestions(
  session: RecommendationSession,
  answers: RecommendationAnswerMap,
): RecommendationQuestion[] {
  const questions = coreRecommendationQuestions(answers);
  const area = session.preferences.departureArea;
  const departureLabel = [area?.region, area?.locality].filter(Boolean).join(' ');
  questions[0].options = [
    { value: 'region_seoul', label: departureLabel || '서울' },
    { value: 'region_gyeonggi', label: departureLabel || '경기' },
    { value: 'region_other', label: departureLabel || '기타 지역' },
    {
      value: 'departure_input',
      label: departureLabel || session.preferences.departureAddress || '직접 입력한 출발지',
    },
  ];
  return [
    ...questions.slice(0, 2),
    recommendationInterestQuestion,
    ...questions.slice(2),
    durationRecommendationQuestion,
    placeRecommendationQuestion,
    activityRecommendationQuestion,
  ];
}

function recommendationQuestionLabel(question: RecommendationQuestion) {
  if (question.id === 'interest') {
    return '이번 외출의 관심사';
  }
  if (question.id === 'startRegion') {
    return '출발 지역';
  }
  if (question.id === 'visitDay') {
    return '가는 날';
  }
  if (question.id === 'weather') {
    return '날씨';
  }
  if (question.id === 'mobility') {
    return '이동 방식';
  }
  if (question.id === 'vibe') {
    return '분위기';
  }
  if (question.id === 'priceComfort') {
    return '입장료';
  }
  if (question.id === 'reservationComfort') {
    return '예약';
  }
  if (question.id === 'duration') {
    return '체류 시간';
  }
  if (question.id === 'place') {
    return '실내/야외';
  }

  return '활동 유형';
}

function recommendationAnswerLabel(
  question: RecommendationQuestion,
  value: RecommendationAnswerValue | undefined,
) {
  return (
    question.options.find(option => option.value === value)?.label ??
    '선택 안 함'
  );
}

function formatRecommendationSessionChildSummary(
  session: RecommendationSession,
) {
  const children = recommendationSessionChildren(session);
  const sessionCreatedAt = new Date(session.createdAt);

  if (children.length === 1) {
    return `${children[0].nickname} · ${formatChildAge(
      children[0],
      sessionCreatedAt,
    )}`;
  }

  if (children.length > 1) {
    return `${children[0].nickname} 외 ${children.length - 1}명`;
  }

  if (session.selectedChildIds.length > 0) {
    return `${session.selectedChildIds.length}명 기준`;
  }

  return '아이 정보 없음';
}

function recommendationSessionChildren(session: RecommendationSession) {
  return session.selectedChildrenSnapshot ?? [];
}

function formatRecommendationSessionEventPreview(
  session: RecommendationSession,
  events: BabyrooEvent[],
) {
  const recommendedEvents = session.results
    .map(result =>
      [...(session.eventSnapshots ?? []), ...events].find(
        event => event.id === result.eventId,
      ),
    )
    .filter((event): event is BabyrooEvent => Boolean(event));
  const previewTitles = recommendedEvents.slice(0, 2).map(event => event.title);
  const remainingCount = Math.max(
    recommendedEvents.length - previewTitles.length,
    0,
  );

  if (previewTitles.length === 0) {
    return '후보를 다시 확인할 수 없어요';
  }

  if (remainingCount > 0) {
    return `${previewTitles.join(', ')} 외 ${remainingCount}곳`;
  }

  return previewTitles.join(', ');
}

function answersToPreferences(
  answers: RecommendationAnswerMap,
  departureAddress?: UserHomeAddress,
): Preferences {
  const regionAnswer = answers.startRegion === 'departure_input' && departureAddress
    ? regionAnswerValueFromAddress(departureAddress)
    : answers.startRegion;
  return {
    interest:
      answers.interest === 'interest_transport' ||
      answers.interest === 'interest_animals' ||
      answers.interest === 'interest_water' ||
      answers.interest === 'interest_music' ||
      answers.interest === 'interest_any'
        ? answers.interest
        : undefined,
    startRegion:
      regionAnswer === 'region_seoul'
        ? 'seoul'
        : regionAnswer === 'region_gyeonggi'
        ? 'gyeonggi'
        : regionAnswer === 'region_other'
        ? 'other'
        : undefined,
    departureArea: departureAddress?.sido
      ? { region: departureAddress.sido, locality: departureAddress.sigungu }
      : undefined,
    visitWindow:
      answers.visitDay === 'visit_soon'
        ? 'soon'
        : answers.visitDay === 'visit_this_weekend'
        ? 'this_weekend'
        : answers.visitDay === 'visit_next_week'
        ? 'next_week'
        : answers.visitDay === 'visit_flexible'
        ? 'flexible'
        : undefined,
    weatherPlan:
      answers.weather === 'weather_outdoor_if_suitable'
        ? 'outdoor_if_suitable'
        : answers.weather === 'weather_prefer_indoor'
        ? 'prefer_indoor'
        : answers.weather === 'weather_prefer_outdoor'
        ? 'prefer_outdoor'
        : undefined,
    mobility:
      answers.mobility === 'mobility_car'
        ? 'car'
        : answers.mobility === 'mobility_transit'
        ? 'transit'
        : answers.mobility === 'mobility_nearby'
        ? 'nearby'
        : undefined,
    vibe:
      answers.vibe === 'vibe_quiet'
        ? 'quiet'
        : answers.vibe === 'vibe_lively'
        ? 'lively'
        : answers.vibe === 'vibe_any'
        ? 'any'
        : undefined,
    price:
      answers.priceComfort === 'price_free'
        ? 'free'
        : answers.priceComfort === 'price_low'
        ? 'low'
        : answers.priceComfort === 'price_any'
        ? 'any'
        : undefined,
    reservation:
      answers.reservationComfort === 'reservation_none'
        ? 'no_reservation'
        : answers.reservationComfort === 'reservation_ok'
        ? 'reservation_ok'
        : answers.reservationComfort === 'reservation_any'
        ? 'any'
        : undefined,
    duration:
      answers.duration === 'duration_short'
        ? 'short'
        : answers.duration === 'duration_any'
        ? 'any'
        : undefined,
    place:
      answers.place === 'place_indoor'
        ? 'indoor'
        : answers.place === 'place_outdoor'
        ? 'outdoor'
        : answers.place === 'place_any'
        ? 'any'
        : undefined,
    activity:
      answers.activityStyle === 'activity_experience'
        ? 'experience'
        : answers.activityStyle === 'activity_exhibition'
        ? 'exhibition'
        : answers.activityStyle === 'activity_any'
        ? 'any'
        : undefined,
  };
}

function preferencesToAnswers(
  preferences: Preferences,
): RecommendationAnswerMap {
  return {
    interest: preferences.interest,
    startRegion:
      preferences.startRegion === 'seoul'
        ? 'region_seoul'
        : preferences.startRegion === 'gyeonggi'
        ? 'region_gyeonggi'
        : preferences.startRegion === 'other'
        ? 'region_other'
        : undefined,
    visitDay:
      preferences.visitWindow === 'soon'
        ? 'visit_soon'
        : preferences.visitWindow === 'this_weekend'
        ? 'visit_this_weekend'
        : preferences.visitWindow === 'next_week'
        ? 'visit_next_week'
        : preferences.visitWindow === 'flexible'
        ? 'visit_flexible'
        : undefined,
    weather:
      preferences.weatherPlan === 'outdoor_if_suitable'
        ? 'weather_outdoor_if_suitable'
        : preferences.weatherPlan === 'prefer_indoor'
        ? 'weather_prefer_indoor'
        : preferences.weatherPlan === 'prefer_outdoor'
        ? 'weather_prefer_outdoor'
        : undefined,
    mobility:
      preferences.mobility === 'car'
        ? 'mobility_car'
        : preferences.mobility === 'transit'
        ? 'mobility_transit'
        : preferences.mobility === 'nearby'
        ? 'mobility_nearby'
        : undefined,
    vibe:
      preferences.vibe === 'quiet'
        ? 'vibe_quiet'
        : preferences.vibe === 'lively'
        ? 'vibe_lively'
        : preferences.vibe === 'any'
        ? 'vibe_any'
        : undefined,
    priceComfort:
      preferences.price === 'free'
        ? 'price_free'
        : preferences.price === 'low'
        ? 'price_low'
        : preferences.price === 'any'
        ? 'price_any'
        : undefined,
    reservationComfort:
      preferences.reservation === 'no_reservation'
        ? 'reservation_none'
        : preferences.reservation === 'reservation_ok'
        ? 'reservation_ok'
        : preferences.reservation === 'any'
        ? 'reservation_any'
        : undefined,
    duration:
      preferences.duration === 'short'
        ? 'duration_short'
        : preferences.duration === 'any'
        ? 'duration_any'
        : undefined,
    place:
      preferences.place === 'indoor'
        ? 'place_indoor'
        : preferences.place === 'outdoor'
        ? 'place_outdoor'
        : preferences.place === 'any'
        ? 'place_any'
        : undefined,
    activityStyle:
      preferences.activity === 'experience'
        ? 'activity_experience'
        : preferences.activity === 'exhibition'
        ? 'activity_exhibition'
        : preferences.activity === 'any'
        ? 'activity_any'
        : undefined,
  };
}

function recommendationErrorMessage(errorCode: RecommendationErrorCode) {
  const messages: Record<
    RecommendationErrorCode,
    { title: string; body: string }
  > = {
    network_error: {
      title: '네트워크 연결이 불안정해요',
      body: '연결 상태를 확인하고 다시 시도해 주세요.',
    },
    timeout: {
      title: '추천 시간이 조금 오래 걸리고 있어요',
      body: '잠시 후 다시 시도해 주세요.',
    },
    llm_unavailable: {
      title: '지금은 추천이 어려워요',
      body: '잠시 후 다시 시도해 주세요.',
    },
    insufficient_credits: {
      title: '크레딧이 부족해요',
      body: '크레딧을 충전한 뒤 다시 추천을 받아보세요.',
    },
    invalid_response: {
      title: '추천 결과를 정리하지 못했어요',
      body: '다시 시도하면 다른 결과를 받을 수 있어요.',
    },
    no_candidates: {
      title: '조건에 맞는 후보가 없어요',
      body: '지역이나 일정 조건을 조금 넓혀보세요.',
    },
    no_results: {
      title: '추천할 만한 결과를 찾지 못했어요',
      body: '조건을 조금 바꾸거나 다시 시도해 주세요.',
    },
    not_configured: {
      title: '추천 서비스가 아직 설정되지 않았어요',
      body: '개발 설정을 확인해 주세요.',
    },
    unknown: {
      title: '지금은 추천이 어려워요',
      body: '조건을 조금 바꾸거나 다시 시도해 주세요.',
    },
  };

  return messages[errorCode];
}

function normalizeSearchText(value: string) {
  return value.trim().toLocaleLowerCase();
}

function eventMatchesSearchQuery(event: BabyrooEvent, normalizedQuery: string) {
  const searchableText = normalizeSearchText(event.title);

  return searchableText.includes(normalizedQuery);
}

function thumbnailSourceLabel(event: BabyrooEvent) {
  if (event.source === 'seoul_culture') {
    return '서울';
  }
  if (event.source === 'nfm_kids') {
    return '민속';
  }
  if (event.source === 'dikidiki') {
    return 'DDP';
  }
  if (event.source === 'namu') {
    return '자연사';
  }
  if (event.source === 'seoul_childcare') {
    return '육아';
  }
  return event.region;
}

function thumbnailCategoryLabel(event: BabyrooEvent) {
  if (event.category === 'experience') {
    return '체험';
  }
  if (event.category === 'exhibition') {
    return '전시';
  }
  if (event.category === 'play_space') {
    return '놀이';
  }
  if (event.category === 'museum') {
    return '박물관';
  }
  if (event.category === 'performance') {
    return '공연';
  }
  return event.category.slice(0, 6).toUpperCase();
}

function eventFitsAllSelectedChildren(
  event: BabyrooEvent,
  childAges: { ageMonths: number; birthDate: string }[],
  day: string,
) {
  if (childAges.length === 0) {
    return true;
  }

  return childAges.every(({ ageMonths, birthDate }) => matchesEventAge(event, ageMonths, birthDate, day));
}

function eventMatchesDateFilter(event: BabyrooEvent, dateFilter: DateFilter) {
  const today = parseDateInput(formatDateInput(new Date()));
  const eventStart = parseDateInput(event.startsAt);
  const eventEnd = parseDateInput(event.endsAt);

  if (dateFilter === 'active') {
    return eventEnd >= today;
  }

  if (dateFilter === 'scheduled') {
    return eventStart > today;
  }

  return eventStart <= today && eventEnd >= today;
}

function eventMatchesRegionFilter(
  event: BabyrooEvent,
  regionFilter: RegionFilter,
) {
  if (regionFilter === 'all') {
    return true;
  }

  if (regionFilter === 'seoul') {
    return event.region === '서울';
  }

  if (regionFilter === 'gyeonggi') {
    return event.region === '경기';
  }

  return event.region !== '서울' && event.region !== '경기';
}

function eventMatchesExploreEventTypes(
  event: BabyrooEvent,
  exploreEventTypes: ExploreEventType[],
) {
  return exploreEventTypes.includes(getExploreEventType(event));
}

function toggleExploreEventType(
  selectedEventTypes: ExploreEventType[],
  eventType: ExploreEventType,
) {
  if (selectedEventTypes.includes(eventType)) {
    if (selectedEventTypes.length === 1) {
      return selectedEventTypes;
    }

    return selectedEventTypes.filter(
      selectedEventType => selectedEventType !== eventType,
    );
  }

  return [...selectedEventTypes, eventType];
}

function getExploreEventType(event: BabyrooEvent): ExploreEventType {
  if (eventIsSeoulKidsCafe(event)) {
    return 'seoulKidsCafe';
  }

  if (eventIsPermanentVenue(event)) {
    return 'permanentVenue';
  }

  return 'limitedEvent';
}

function eventIsSeoulKidsCafe(event: BabyrooEvent) {
  const searchableText = [
    event.title,
    event.venueName,
    event.summary,
    ...event.tags,
  ].join(' ');

  return (
    event.source === 'seoul_kids_cafe' ||
    searchableText.includes('서울형 키즈카페') ||
    searchableText.includes('서울형키즈카페')
  );
}

function eventIsPermanentVenue(event: BabyrooEvent) {
  const searchableText = [
    event.title,
    event.venueName,
    event.summary,
    event.sourceUrl,
  ].join(' ');

  return (
    event.title.endsWith('관람') ||
    event.title.endsWith('입장') ||
    event.category === 'museum' ||
    searchableText.includes('아쿠아리움 관람') ||
    searchableText.includes('어린이박물관 관람') ||
    searchableText.includes('체험관 관람')
  );
}

function eventMatchesReservationFilter(
  event: BabyrooEvent,
  reservationFilter: ReservationFilter,
) {
  if (reservationFilter === 'all') {
    return true;
  }

  if (reservationFilter === 'required') {
    return event.reservationRequired === true;
  }

  return event.reservationRequired === false;
}

function getOptionalExploreFilterLabels(filters: ExploreFilters) {
  const labels: string[] = [];

  if (filters.date !== 'active') {
    labels.push(filters.date === 'scheduled' ? '예정' : '진행중');
  }

  if (filters.region !== 'all') {
    const regionLabels: Record<RegionFilter, string> = {
      all: '전체',
      seoul: '서울',
      gyeonggi: '경기',
      other: '기타 지역',
    };
    labels.push(regionLabels[filters.region]);
  }

  if (filters.price !== 'all') {
    labels.push(filters.price === 'free' ? '무료' : '유료');
  }

  if (filters.place !== 'all') {
    labels.push(filters.place === 'indoor' ? '실내' : '야외');
  }

  if (filters.reservation !== 'all') {
    const reservationLabels: Record<ReservationFilter, string> = {
      all: '전체',
      required: '예약 필요',
      notRequired: '예약 불필요',
    };
    labels.push(reservationLabels[filters.reservation]);
  }

  return labels;
}

function formatExploreIntentSummary(
  selectedChildren: Child[],
  activeFilterLabels: string[],
  eventTypeSummary: string,
) {
  const child =
    selectedChildren.length === 1
      ? formatChildAge(selectedChildren[0])
      : selectedChildren.length > 1
      ? `${selectedChildren[0].nickname} 외 ${selectedChildren.length - 1}명`
      : '';
  return {
    title: `${formatExploreIntentChildSubject(
      selectedChildren,
    )} 갈 ${eventTypeSummary}`,
    meta: activeFilterLabels.join(' · ') || '추가 필터 없음',
    filterText:
      [child, ...activeFilterLabels].filter(Boolean).join(' · ') ||
      '추가 필터 없음',
  };
}

function formatExploreEventTypeSummary(selectedEventTypes: ExploreEventType[]) {
  const selectedLabels = exploreEventTypeOptions
    .filter(option => selectedEventTypes.includes(option.value))
    .map(option => option.summaryLabel);

  if (selectedLabels.length === 0) {
    return '행사 유형 없음';
  }

  if (selectedLabels.length === exploreEventTypeOptions.length) {
    return '전체 유형';
  }

  return selectedLabels.join(' · ');
}

function formatExploreIntentChildSubject(selectedChildren: Child[]) {
  if (selectedChildren.length === 0) {
    return '아이와';
  }

  if (selectedChildren.length === 1) {
    return `${formatChildAge(selectedChildren[0])} 아이와`;
  }

  return `${selectedChildren[0].nickname} 외 ${
    selectedChildren.length - 1
  }명과`;
}

function formatAge(event: BabyrooEvent) {
  const { ageYearMin, ageYearMax, elemGradeMin, elemGradeMax } = event;
  const eligibility: string[] = [];
  if (ageYearMin != null || ageYearMax != null) {
    const prefix = event.ageYearBasis === 'international' ? '만 ' :
      event.ageYearBasis === 'korean_counting' ? '세는나이 ' :
      event.ageYearBasis === 'calendar_year' ? '연 나이 ' : '';
    const range = ageYearMin == null ? `${ageYearMax}세 이하` :
      ageYearMax == null ? `${ageYearMin}세 이상` :
      ageYearMin === ageYearMax ? `${ageYearMin}세` : `${ageYearMin}~${ageYearMax}세`;
    eligibility.push(prefix + range);
    if (!prefix) eligibility.push('나이 기준 확인 필요');
  }
  if (elemGradeMin === 1 && elemGradeMax === 6) {
    eligibility.push('초등학생 대상');
  } else if (elemGradeMin != null && elemGradeMax != null) {
    eligibility.push(elemGradeMin === elemGradeMax
      ? `초등학교 ${elemGradeMin}학년`
      : `초등학교 ${elemGradeMin}~${elemGradeMax}학년`);
  } else if (elemGradeMin != null) {
    eligibility.push(`초등학교 ${elemGradeMin}학년 이상`);
  } else if (elemGradeMax != null) {
    eligibility.push(`초등학교 ${elemGradeMax}학년 이하`);
  }
  if (event.ageMinMonths != null || event.ageMaxMonths != null || eligibility.length === 0) {
    eligibility.unshift(formatLegacyAge(event));
  }
  return eligibility.join(' · ');
}

function formatLegacyAge(event: BabyrooEvent) {
  const minAge = event.ageMinMonths;
  const maxAge = event.ageMaxMonths;

  if (minAge == null && maxAge == null) {
    return '월령 확인필요';
  }
  if (minAge != null && maxAge != null) {
    return formatAgeRange(minAge, maxAge);
  }
  if (minAge != null) {
    if (minAge === 0) {
      return '월령제한 없음';
    }

    return `${formatAgePoint(minAge)} 이상`;
  }

  return `${formatAgePoint(maxAge)} 이하`;
}

function formatAgeRange(minMonths: number, maxMonths: number) {
  if (
    minMonths < AGE_YEAR_DISPLAY_THRESHOLD_MONTHS &&
    maxMonths < AGE_YEAR_DISPLAY_THRESHOLD_MONTHS
  ) {
    return `${minMonths}-${maxMonths}개월`;
  }

  if (minMonths === 0) {
    return `${formatAgeYearPoint(maxMonths)} 이하`;
  }

  const minLabel = formatAgeYearPoint(minMonths);
  const maxLabel = formatAgeYearPoint(maxMonths);

  if (minLabel === maxLabel) {
    return minLabel;
  }

  return `${minLabel}-${maxLabel}`;
}

function formatAgePoint(months: number | undefined) {
  if (months == null) {
    return '월령 확인필요';
  }

  if (months < AGE_YEAR_DISPLAY_THRESHOLD_MONTHS) {
    return `${months}개월`;
  }

  return formatAgeYearPoint(months);
}

function formatAgeYearPoint(months: number) {
  return `${Math.floor(months / 12)}세`;
}

function formatChildAge(child: Pick<Child, 'birthDate'>, asOfDate = new Date()) {
  return `${calculateAgeMonths(child.birthDate, asOfDate)}개월`;
}

function sortChildrenByAge(children: Child[]) {
  return [...children].sort((left, right) => {
    const ageDifference =
      calculateAgeMonths(right.birthDate) - calculateAgeMonths(left.birthDate);

    if (ageDifference !== 0) {
      return ageDifference;
    }

    return left.birthDate.localeCompare(right.birthDate);
  });
}

function formatRecommendationSessionTime(createdAt: string) {
  const createdDate = new Date(createdAt);
  const month = createdDate.getMonth() + 1;
  const day = createdDate.getDate();
  const hours = String(createdDate.getHours()).padStart(2, '0');
  const minutes = String(createdDate.getMinutes()).padStart(2, '0');

  return `${month}/${day} ${hours}:${minutes}`;
}

function formatCreditReason(reason: string) {
  if (reason === 'starting_credits') {
    return '가입 크레딧';
  }

  if (
    reason === 'manual_credit_purchase' ||
    reason === 'google_play_credit_purchase'
  ) {
    return '크레딧 충전';
  }

  if (reason === 'recommendation_unlock') {
    return '추가 추천 열기';
  }

  if (reason === 'recommendation_session') {
    return '나들이 추천 완료';
  }

  return '크레딧 조정';
}

function googlePlayProductId(
  creditPackage: BabyrooCreditStatus['packages'][number],
) {
  return creditPackage.googlePlayProductId ?? creditPackage.id;
}

function formatKrw(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

function formatVisitWindowForWeatherQuestion(
  visitDay: RecommendationAnswerValue | undefined,
) {
  const today = new Date();

  if (visitDay === 'visit_soon') {
    return `${formatMonthDay(addDays(today, 1))}-${formatMonthDay(
      addDays(today, 2),
    )}`;
  }

  if (visitDay === 'visit_this_weekend') {
    const saturday = nextWeekday(today, 6);
    const sunday = addDays(saturday, 1);

    return `${formatMonthDay(saturday)}-${formatMonthDay(sunday)} 이번 주말`;
  }

  if (visitDay === 'visit_next_week') {
    const nextMonday = addDays(nextWeekday(today, 1), 7);
    const nextSunday = addDays(nextMonday, 6);

    return `${formatMonthDay(nextMonday)}-${formatMonthDay(
      nextSunday,
    )} 다음 주`;
  }

  if (visitDay === 'visit_flexible') {
    return '갈 날짜의';
  }

  return '가는 날의';
}

function addDays(date: Date, days: number) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);

  return nextDate;
}

function nextWeekday(date: Date, weekday: number) {
  const daysUntilWeekday = (weekday - date.getDay() + 7) % 7;

  return addDays(date, daysUntilWeekday);
}

function formatMonthDay(date: Date) {
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function datePickerValue(
  target: string,
  children: Child[],
  newChildDraft?: Omit<Child, 'id'> | null,
  newChildDraftTarget?: string,
) {
  if (target === newChildDraftTarget && newChildDraft) {
    return isValidDateInput(newChildDraft.birthDate)
      ? parseDateInput(newChildDraft.birthDate)
      : defaultBirthDate();
  }

  const child = children.find(candidate => candidate.id === target);

  return child ? parseDateInput(child.birthDate) : defaultBirthDate();
}

function cloneUser(user: User): User {
  return {
    ...user,
    children: user.children.map(child => ({ ...child })),
    activeChildIds: [...user.activeChildIds],
    homeAddress: user.homeAddress ? { ...user.homeAddress } : undefined,
    preferredLocalities: [...user.preferredLocalities],
  };
}

function regionFromAddressSido(sido?: string) {
  if (!sido) {
    return '기타 지역';
  }

  if (sido.includes('서울')) {
    return '서울';
  }

  if (sido.includes('경기')) {
    return '경기';
  }

  return '기타 지역';
}

function regionAnswerValueFromAddress(
  homeAddress: UserHomeAddress,
): RecommendationAnswerValue {
  const region = regionFromAddressSido(homeAddress.sido);

  if (region === '서울') {
    return 'region_seoul';
  }

  if (region === '경기') {
    return 'region_gyeonggi';
  }

  return 'region_other';
}

function formatHomeAddress(homeAddress: UserHomeAddress) {
  return [
    homeAddress.roadAddress || homeAddress.address,
    homeAddress.detailAddress,
  ]
    .filter(Boolean)
    .join(' ');
}

function addressesShareSameBase(
  currentAddress: UserHomeAddress | undefined,
  nextAddress: UserHomeAddress,
) {
  if (!currentAddress) {
    return false;
  }

  return addressBaseKey(currentAddress) === addressBaseKey(nextAddress);
}

function addressBaseKey(homeAddress: UserHomeAddress) {
  return [
    homeAddress.roadAddress || homeAddress.address,
    homeAddress.jibunAddress,
    homeAddress.zonecode,
  ]
    .filter(Boolean)
    .join('|');
}

function formatShortHomeAddress(homeAddress: UserHomeAddress) {
  const localityLabel = [homeAddress.sigungu, homeAddress.bname]
    .filter(Boolean)
    .join(' ');

  return (
    localityLabel ||
    homeAddress.roadAddress ||
    homeAddress.address ||
    homeAddress.sido ||
    '설정 주소'
  );
}

function parsePostcodeSelectionUrl(url: string): UserHomeAddress | undefined {
  if (!url.startsWith('babyroo-postcode://selected?')) {
    return undefined;
  }

  const encodedData = url.match(/[?&]data=([^&]+)/)?.[1];

  if (!encodedData) {
    return undefined;
  }

  try {
    return JSON.parse(decodeURIComponent(encodedData)) as UserHomeAddress;
  } catch {
    return undefined;
  }
}

function parseDateInput(value: string) {
  const [year, month, day] = value.split('-').map(Number);

  return new Date(year, month - 1, day);
}

function formatDateInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function formatBirthDateInput(value: string) {
  const separated = value.match(/^(\d{4})-(\d{1,2})-(\d{0,2})$/);
  if (separated) {
    const [, year, month, day] = separated;
    return `${year}-${month.padStart(2, '0')}-${day}`;
  }

  const digits = value.replace(/\D/g, '').slice(0, 8);
  const formatted = [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6, 8)]
    .filter(Boolean)
    .join('-');

  return value.endsWith('-') && (digits.length === 4 || digits.length === 6)
    ? `${formatted}-`
    : formatted;
}

function normalizeBirthDateInput(value: string) {
  const separated = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!separated) {
    return value;
  }

  const [, year, month, day] = separated;
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

function isValidDateInput(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = parseDateInput(value);

  return (
    !Number.isNaN(date.getTime()) &&
    formatDateInput(date) === value &&
    date <= new Date()
  );
}

function defaultBirthDate() {
  const today = new Date();

  return new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
}

function calculateAgeMonths(birthDateValue: string, asOfDate = new Date()) {
  const birthDate = parseDateInput(birthDateValue);
  let ageMonths =
    (asOfDate.getFullYear() - birthDate.getFullYear()) * 12 +
    (asOfDate.getMonth() - birthDate.getMonth());

  if (asOfDate.getDate() < birthDate.getDate()) {
    ageMonths -= 1;
  }

  return Math.max(ageMonths, 0);
}

function SchoolPicker({ value, onChange }: { value: ChildSchool; onChange: (value: ChildSchool) => void }) {
  const [open, setOpen] = useState(false);
  const year = schoolYearForDate(seoulCalendarDate());
  const options: { label: string; status: ChildSchool['schoolStatus']; grade: number | null }[] = [
    { label: '선택 안 함', status: null, grade: null },
    { label: '초등학교 입학 전', status: 'pre_elementary', grade: null },
    ...[1, 2, 3, 4, 5, 6].map(grade => ({
      label: `초등학교 ${grade}학년`, status: 'elementary' as const, grade,
    })),
    { label: '초등학교 졸업', status: 'post_elementary', grade: null },
    { label: '기타 / 해당 없음', status: 'other', grade: null },
  ];
  const selected = options.find(option => option.status === (value.schoolStatus ?? null) &&
    option.grade === (value.elemGrade ?? null));
  const stale = value.schoolYear != null && value.schoolYear !== year;
  return (
    <View>
      <Text style={styles.settingsLabel}>학교 정보 (선택)</Text>
      <Pressable style={styles.datePickerButton} accessibilityRole="button" onPress={() => setOpen(true)}>
        <Text style={styles.datePickerText}>{selected?.label ?? '선택 안 함'}</Text>
      </Pressable>
      {value.schoolYear != null && (
        <Text style={styles.childMeta}>{value.schoolYear}학년도 기준{stale ? ' · 확인 필요' : ''}</Text>
      )}
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={styles.postcodeModalRoot}>
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <Text style={styles.settingsTitle}>{year}학년도 학교 정보</Text>
            {options.map(option => (
              <Pressable
                key={option.label}
                style={styles.datePickerButton}
                accessibilityRole="button"
                accessibilityState={{ selected: !stale && selected === option }}
                onPress={() => {
                  onChange({ schoolStatus: option.status, elemGrade: option.grade, schoolYear: option.status ? year : null });
                  setOpen(false);
                }}
              >
                <Text style={styles.datePickerText}>{option.label}</Text>
              </Pressable>
            ))}
            <Pressable style={styles.secondaryButton} onPress={() => setOpen(false)}>
              <Text style={styles.secondaryButtonText}>닫기</Text>
            </Pressable>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

function formatGender(gender: Child['gender']) {
  if (gender === 'female') {
    return '여아';
  }
  if (gender === 'male') {
    return '남아';
  }
  return '성별 미입력';
}

function formatPriceType(priceType: BabyrooEvent['priceType']) {
  if (priceType === 'free') {
    return '무료';
  }
  if (priceType === 'paid') {
    return '유료';
  }
  return '가격 확인필요';
}

function eventPriceSummary(event: BabyrooEvent) {
  if (event.priceType === 'paid') return '유료';
  return event.priceText?.trim() || (event.priceType === 'free' ? '무료' : undefined);
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  authScreen: {
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
    padding: layout.screenPadding,
  },
  authBrandRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  authLogo: {
    borderRadius: radius.xl,
    height: 56,
    width: 56,
  },
  authEyebrow: {
    ...typography.caption,
    color: colors.primary,
  },
  authTitle: {
    ...typography.display,
    color: colors.text,
  },
  authSubtitle: {
    ...typography.body,
    color: colors.muted,
    marginBottom: spacing.xl,
    marginTop: spacing.md,
  },
  authValuePanel: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: radius.xl,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: spacing.xl,
    marginTop: spacing.xl,
    paddingHorizontal: layout.cardPadding,
    paddingVertical: spacing.lg,
    ...shadows.card,
  },
  authValueItem: {
    alignItems: 'center',
    flex: 1,
  },
  authValueNumber: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  authValueLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  browseButton: {
    alignItems: 'center',
    marginTop: spacing.md,
    minHeight: 44,
    justifyContent: 'center',
  },
  authRequiredButton: {
    alignSelf: 'stretch',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    height: 54,
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  onboardingScreen: {
    padding: layout.screenPadding,
    paddingBottom: spacing.xxxl,
  },
  onboardingStepText: {
    ...typography.caption,
    color: colors.primary,
    marginTop: spacing.xxl,
  },
  onboardingActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  screenWithTabs: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xl,
    paddingBottom: TAB_SCREEN_BOTTOM_PADDING,
  },
  brandWordmark: {
    color: colors.primaryStrong,
    fontFamily: 'Dosis-ExtraBold',
    fontSize: 26,
    lineHeight: 32,
  },
  categoryCheck: { color: colors.exploreSelectedLabel, fontSize: 14 },
  exploreFilterEntry: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 12,
    marginTop: 8,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: colors.explorePanel,
  },
  exploreFilterLabel: {
    fontFamily: 'Pretendard-SemiBold',
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  exploreFilterSummary: {
    flex: 1,
    fontFamily: 'Pretendard-Medium',
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  exploreCard: {
    minHeight: 132,
    padding: 12,
    borderRadius: 16,
    marginTop: 0,
    marginBottom: 10,
    overflow: 'visible',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  exploreThumbnail: {
    width: 96,
    height: 96,
    borderRadius: 12,
    marginRight: 12,
  },
  listingAmenities: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 },
  listingAmenity: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 6, paddingVertical: 3, borderRadius: 8, backgroundColor: '#F3EDE8',
  },
  listingAmenityIcon: { width: 14, height: 14 },
  listingText: { flex: 1, minWidth: 0, gap: 2 },
  listingHeadingRow: {
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
    justifyContent: 'space-between', columnGap: 6, rowGap: 2,
  },
  listingKicker: {
    color: '#423C37',
    flexShrink: 1,
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Pretendard-Medium',
  },
  listingTitle: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 24,
    fontFamily: 'Pretendard-Bold',
  },
  listingMeta: {
    color: '#302B27',
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Pretendard-Medium',
    flexShrink: 1,
  },
  reservationPill: {
    minHeight: 24,
    borderRadius: 8,
    paddingHorizontal: 8,
    justifyContent: 'center',
    backgroundColor: colors.explorePanel,
  },
  reservationLabel: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.exploreSelectedLabel,
    fontFamily: 'Pretendard-SemiBold',
  },
  exploreRoot: {
    backgroundColor: '#FCF9F5',
    flex: 1,
  },
  exploreFixedHeader: {
    backgroundColor: colors.background,
    elevation: 0,
    left: 0,
    right: 0,
    top: 0,
    overflow: 'hidden',
    position: 'absolute',
    zIndex: 4,
  },
  exploreCompactHeader: {
    alignItems: 'center',
    backgroundColor: colors.explorePanel,
    borderRadius: 6,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 68,
    paddingHorizontal: 16,
    paddingVertical: spacing.sm,
    position: 'absolute',
    left: 0,
    right: 0,
    top: spacing.md,
  },
  exploreCompactSummary: {
    flex: 1,
    minWidth: 0,
  },
  exploreMonogram: { width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EB600D' },
  exploreMonogramText: { fontFamily: 'Dosis-ExtraBold', color: '#FFFFFF', fontSize: 26, lineHeight: 32 },
  exploreCompactTitle: {
    color: colors.text,
    fontFamily: 'Pretendard-Bold',
    fontSize: 15,
    lineHeight: 20,
  },
  exploreCompactMeta: {
    color: colors.muted,
    fontFamily: 'Pretendard-SemiBold',
    fontSize: 13,
    lineHeight: 18,
  },
  exploreHeaderActions: { gap: 4 },
  exploreActionGlyph: { width: 22, height: 22 },
  exploreCompactIconButton: {
    width: 44,
    height: 44,
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  exploreList: {
    flex: 1,
  },
  exploreListContent: {
    paddingHorizontal: 16,
    paddingBottom: TAB_SCREEN_BOTTOM_PADDING,
  },
  floatingRecommendationCta: {
    alignItems: 'center',
    backgroundColor: colors.foreground,
    borderRadius: radius.xl,
    bottom: FLOATING_RECOMMENDATION_BOTTOM,
    flexDirection: 'row',
    justifyContent: 'space-between',
    left: spacing.xl,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    position: 'absolute',
    right: spacing.xl,
    ...shadows.elevated,
  },
  hiddenFloatingRecommendationCta: {
    opacity: 0,
  },
  floatingRecommendationCopy: {
    flex: 1,
    marginRight: spacing.md,
  },
  exploreBackToTop: {
    position: 'absolute',
    right: spacing.xl,
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.elevated,
  },
  exploreBackToTopPressed: {
    backgroundColor: colors.surfaceSoft,
  },
  backToTopArrow: {
    width: 24,
    height: 24,
  },
  backToTopArrowStem: {
    position: 'absolute',
    left: 11,
    top: 4,
    width: 2,
    height: 17,
    borderRadius: 1,
    backgroundColor: colors.foreground,
  },
  backToTopArrowHead: {
    position: 'absolute',
    left: 6,
    top: 4,
    width: 12,
    height: 12,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: colors.foreground,
    transform: [{ rotate: '45deg' }],
  },
  exploreFullHeader: { position: 'absolute', left: 16, right: 16, top: 0 },
  exploreFilterWhiteStrip: {
    height: EXPLORE_HEADER_BOTTOM_WHITE_HEIGHT,
    marginHorizontal: -16,
    backgroundColor: colors.surface,
  },
  floatingRecommendationTitle: {
    ...typography.caption,
    color: colors.primarySoft,
  },
  floatingRecommendationText: {
    ...typography.body,
    color: colors.inverseText,
    marginTop: 2,
  },
  floatingRecommendationBadge: {
    ...typography.caption,
    color: colors.inverseText,
  },
  headerRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  headerTitleGroup: {
    flex: 1,
  },
  fixedBrandHeader: {
    paddingHorizontal: 16,
    backgroundColor: colors.background,
  },
  tabShell: {
    flex: 1,
  },
  coveredBrandHeader: {
    opacity: 0,
  },
  stationaryTabHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 5,
  },
  recommendationPane: {
    flex: 1,
  },
  headerActions: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 0,
    gap: spacing.sm,
    minHeight: layout.touchTarget,
  },
  mastheadIconButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexShrink: 0,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  outlineControlPressed: {
    backgroundColor: colors.surfaceRaised,
  },
  mastheadIcon: {
    height: 20,
    width: 20,
  },
  brandHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 56,
    marginBottom: 8,
  },
  eyebrow: {
    ...typography.caption,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  pageTitle: {
    ...typography.display,
    color: colors.text,
  },
  pageSubtitle: {
    ...typography.body,
    color: colors.muted,
    marginTop: spacing.xs,
  },
  iconButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 34,
    justifyContent: 'center',
    ...shadows.card,
    width: 34,
  },
  iconButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  questionnaireSurface: { borderWidth: 0, borderRadius: 0, padding: 0 },
  recommendationSetupCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginTop: 0,
    padding: layout.cardPadding,
  },
  recommendationSetupTitle: {
    ...typography.title,
    color: colors.text,
    marginTop: spacing.xs,
  },
  recommendationSetupMeta: {
    ...typography.body,
    color: colors.muted,
    marginTop: spacing.sm,
  },
  recommendationContextRow: {
    alignItems: 'center',
    backgroundColor: colors.surfaceSoft,
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    minHeight: 58,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  recommendationContextLabel: {
    ...typography.caption,
    color: colors.muted,
  },
  recommendationContextValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
    marginTop: 2,
  },
  creditStatusTextLink: {
    alignSelf: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  creditStatusTextLinkText: {
    ...typography.caption,
    color: colors.coralText,
  },
  recommendationContextAction: {
    ...typography.caption,
    color: colors.coralText,
  },
  recommendationPrimaryButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    justifyContent: 'center',
    marginTop: spacing.lg,
    minHeight: layout.touchTarget,
    padding: spacing.md,
  },
  recommendationPrimaryPressed: {
    backgroundColor: colors.primaryStrong,
  },
  recommendationPrimaryButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
  },
  recommendationQuestionHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  recommendationQuestionTitleGroup: {
    flex: 1,
    minWidth: 0,
  },
  recommendationQuestionCloseButton: {
    flexShrink: 0,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  recommendationOptionList: {
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  recommendationOption: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 48,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  recommendationOptionSelected: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.coralText,
  },
  recommendationOptionPressed: {
    backgroundColor: colors.surfaceRaised,
  },
  recommendationOptionText: {
    color: colors.text,
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  recommendationOptionTextSelected: {
    color: colors.coralText,
  },
  recommendationRadio: {
    alignItems: 'center',
    borderColor: colors.subtleText,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 16,
    justifyContent: 'center',
    width: 16,
  },
  recommendationRadioSelected: {
    borderColor: colors.coralText,
  },
  recommendationRadioDot: {
    backgroundColor: colors.coralText,
    borderRadius: radius.pill,
    height: 8,
    width: 8,
  },
  recommendationQuestionActions: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  recommendationBackButton: {
    justifyContent: 'center',
    minHeight: layout.touchTarget,
  },
  recommendationNextButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    marginLeft: 'auto',
    minHeight: layout.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  recommendationNextButtonText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
  },
  recommendationAnswerSummary: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
    borderWidth: 1,
    marginTop: spacing.lg,
    padding: spacing.sm,
  },
  recommendationAnswerSummaryEditable: {
    backgroundColor: colors.surfaceSoft,
    borderWidth: 0,
    padding: spacing.md,
  },
  recommendationAnswerSummaryLabel: {
    marginBottom: spacing.xs,
    marginTop: 0,
  },
  recommendationAnswerList: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  recommendationAnswerItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  recommendationAnswerItemEditable: {
    gap: spacing.sm,
    minHeight: layout.touchTarget,
    paddingVertical: spacing.xs,
  },
  recommendationAnswerDivider: {
    borderTopColor: colors.borderSubtle,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  recommendationAnswerQuestion: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '800',
  },
  recommendationAnswerQuestionEditable: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  recommendationAnswerValue: {
    color: colors.text,
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'right',
  },
  recommendationAnswerValueEditable: {
    color: colors.coralText,
    flex: 2,
    fontWeight: '700',
  },
  recommendationAnswerEdit: {
    color: colors.coralText,
    flexShrink: 0,
    fontSize: 16,
    fontWeight: '900',
  },
  recommendationDebugPrompt: {
    backgroundColor: colors.text,
    borderRadius: radius.md,
    marginTop: spacing.md,
    padding: spacing.md,
  },
  recommendationDebugHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  recommendationDebugTitle: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: '900',
  },
  recommendationDebugToggle: {
    color: colors.primarySoft,
    fontSize: 12,
    fontWeight: '900',
  },
  recommendationDebugCollapsedText: {
    color: colors.surface,
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 16,
    marginTop: spacing.sm,
  },
  recommendationDebugLabel: {
    color: colors.primarySoft,
    fontSize: 11,
    fontWeight: '900',
    marginBottom: spacing.sm,
  },
  recommendationDebugText: {
    color: colors.surface,
    fontFamily: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      default: undefined,
    }),
    fontSize: 11,
    lineHeight: 16,
  },
  recommendationDebugInline: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.md,
    marginTop: spacing.md,
    padding: spacing.md,
  },
  recommendationDebugInlineText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '800',
  },
  recommendationEmptyState: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: radius.lg,
    borderStyle: 'dashed',
    borderWidth: 1,
    marginTop: spacing.md,
    padding: spacing.xl,
  },
  emptyStateTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  failureRetryButton: {
    marginTop: spacing.md,
    minHeight: 48,
    height: undefined,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  failureCreditNotice: {
    textAlign: 'center',
  },
  emptyStateText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
    marginTop: spacing.sm,
  },
  retryButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
  },
  welcomeHistoryHeading: {
    fontFamily: 'Pretendard-Bold',
    fontSize: 20,
    lineHeight: 28,
    color: colors.text,
  },
  welcomeHistoryThumbnail: {
    width: 48,
    height: 48,
    overflow: 'hidden',
    borderRadius: 8,
  },
  welcomeHistoryImage: { width: '100%', height: '100%' },
  welcomeHistoryFallback: {
    position: 'absolute',
    width: 120,
    height: 120,
    left: -6,
    top: -6,
  },
  recommendationHistorySection: {
    marginTop: spacing.xxxl,
  },
  recommendationHistoryEmpty: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
    borderStyle: 'dashed',
    borderWidth: 1,
    marginTop: spacing.md,
    padding: spacing.lg,
  },
  recommendationHistoryHeading: {
    alignItems: 'baseline',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  recommendationHistoryList: {
    backgroundColor: colors.surface,
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  recommendationHistoryItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: 14,
  },
  recommendationHistoryDivider: {
    borderTopColor: colors.borderSubtle,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  recommendationHistoryItemMuted: {
    backgroundColor: colors.surfaceSoft,
  },
  recommendationHistoryBody: {
    flex: 1,
    gap: spacing.xs,
  },
  recommendationHistoryHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  recommendationHistoryTitle: {
    color: colors.text,
    flexShrink: 1,
    fontSize: 15,
    lineHeight: 22,
    fontFamily: 'Pretendard-SemiBold',
  },
  recommendationHistoryMeta: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  recommendationHistoryPreview: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  recommendationHistoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.cream,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  recommendationHistoryBadgeText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  recommendationHistoryChevron: {
    borderBottomWidth: 1.5,
    borderColor: colors.muted,
    borderRightWidth: 1.5,
    height: 8,
    marginRight: spacing.xs,
    transform: [{ rotate: '-45deg' }],
    width: 8,
  },
  recommendationDetailVisit: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  creditBalanceCard: {
    backgroundColor: colors.primarySoft,
    borderColor: 'rgba(232, 94, 37, 0.16)',
    borderWidth: 1,
    borderRadius: radius.lg,
    marginTop: spacing.xxl,
    padding: spacing.lg,
  },
  creditBalanceValue: {
    color: colors.text,
    fontSize: 36,
    fontWeight: '900',
    marginTop: spacing.xs,
  },
  creditBalanceUnit: {
    fontSize: 17,
    fontWeight: '700',
  },
  creditLedgerItem: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  creditLedgerDivider: {
    borderTopColor: colors.borderSubtle,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  creditLedgerDetails: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 130,
  },
  creditLedgerReason: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  creditLedgerDate: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  creditLedgerAmount: {
    color: colors.text,
    fontSize: 16,
    fontVariant: ['tabular-nums'],
    fontWeight: '900',
    marginLeft: 'auto',
  },
  creditLedgerAmountPositive: {
    color: colors.exploreSelectedLabel,
  },
  creditLedgerUnit: {
    fontSize: 13,
    fontWeight: '600',
  },
  settingsWarmRoot: { flex: 1, backgroundColor: '#FCF3EE' },
  settingsPageTitle: { fontFamily: 'Pretendard-Bold', fontSize: 24, lineHeight: 30, color: colors.text },
  settingsCloseButton: { minWidth: 44, minHeight: 44, borderRadius: 12, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  settingsCloseText: { color: colors.text, fontSize: 28, lineHeight: 32 },
  settingsGuardian: { marginTop: 24 },
  settingsSectionHeading: { fontFamily: 'Pretendard-Bold', fontSize: 18, lineHeight: 24, color: colors.text },
  settingsHelp: { fontFamily: 'Pretendard-Medium', fontSize: 14, lineHeight: 20, color: '#57504A', marginTop: 6 },
  settingsNameInput: { backgroundColor: colors.surface, borderColor: colors.explorePanelBorder, fontFamily: 'Pretendard-Medium', fontWeight: 'normal' },
  settingsChildCard: { backgroundColor: colors.surface, borderColor: colors.borderSubtle, borderRadius: 16 },
  settingsSavedChildCard: { paddingBottom: 4 },
  settingsChildSelected: { borderColor: colors.explorePanelBorder },
  settingsChildHeader: { flexWrap: 'wrap', gap: 8 },
  settingsChildSummary: { flexGrow: 1, flexShrink: 1, flexBasis: 140, minWidth: 0 },
  settingsChildName: { fontFamily: 'Pretendard-Bold', fontWeight: 'normal', fontSize: 18, lineHeight: 24 },
  settingsEditButton: { minHeight: 44, justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 0 },
  settingsChildToggle: { minHeight: 44, minWidth: 52, justifyContent: 'center', alignItems: 'center' },
  settingsSelectionLabel: { fontFamily: 'Pretendard-SemiBold', fontSize: 13, lineHeight: 18, color: '#57504A' },
  settingsSelectionLabelOn: { color: colors.exploreSelectedLabel },
  settingsAddChild: { minHeight: 48, borderStyle: 'solid', backgroundColor: colors.surface, borderRadius: 14 },
  settingsRegion: { flexGrow: 1, alignItems: 'center', minHeight: 44, borderRadius: 24, borderWidth: 1, borderColor: '#C6BDB7', backgroundColor: colors.surface, paddingHorizontal: 20, paddingVertical: 11, justifyContent: 'center' },
  settingsRegionOn: { backgroundColor: colors.explorePanel, borderColor: colors.exploreSelectedLabel },
  settingsRegionText: { fontFamily: 'Pretendard-Medium', fontSize: 14, lineHeight: 20, color: colors.text },
  settingsAddressCard: { backgroundColor: 'transparent', borderWidth: 0, padding: 0, marginTop: 0, flexWrap: 'wrap' },
  settingsAddressSearch: { minHeight: 44, backgroundColor: colors.explorePanel, borderRadius: 12 },
  settingsAddressSearchText: { fontFamily: 'Pretendard-SemiBold', fontWeight: 'normal', color: colors.exploreSelectedLabel, fontSize: 14, lineHeight: 20 },
  settingsAddChildText: { fontFamily: 'Pretendard-SemiBold', fontSize: 16, lineHeight: 22, color: colors.text },
  settingsAddChildPlus: { fontSize: 20, lineHeight: 24, color: colors.text },
  settingsChildMeta: { fontFamily: 'Pretendard-Medium', fontSize: 13, lineHeight: 20, color: '#57504A', marginTop: 6 },
  settingsChildActions: { gap: 4, flexShrink: 0 },
  settingsEditText: { fontFamily: 'Pretendard-SemiBold', fontSize: 14, lineHeight: 20, color: colors.exploreSelectedLabel },
  settingsResidenceCard: { marginTop: 16, padding: 16, backgroundColor: colors.surface, borderRadius: 16 },
  settingsResidenceRegions: { columnGap: 8, marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderColor: colors.borderSubtle },
  settingsAddressTitle: { fontFamily: 'Pretendard-Bold', fontWeight: 'normal', fontSize: 16, lineHeight: 22 },
  settingsAddressMeta: { fontFamily: 'Pretendard-Medium', fontWeight: 'normal', fontSize: 14, lineHeight: 20, marginTop: 6 },
  settingsChildFooter: { flexDirection: 'row', borderTopWidth: 1, borderColor: colors.borderSubtle, marginTop: 12, paddingTop: 0 },
  settingsChildFooterAction: { flex: 1, minHeight: 36, alignItems: 'center', justifyContent: 'center', paddingVertical: 6 },
  settingsChildDeleteAction: { borderLeftWidth: 1, borderColor: '#D9CBC2' },
  settingsSaveSelection: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 12, padding: 12, borderRadius: 12, backgroundColor: colors.primaryStrong },
  settingsSaveSelectionDisabled: { backgroundColor: '#E8E2DD' },
  settingsSaveSelectionText: { fontFamily: 'Pretendard-SemiBold', fontSize: 16, lineHeight: 24, color: colors.surface },
  settingsSaveSelectionTextDisabled: { color: '#756B63' },
  settingsSelectionError: { fontFamily: 'Pretendard-Medium', fontSize: 14, lineHeight: 20, color: '#A12920', marginTop: 12 },
  settingsAccountSection: { marginTop: 32, paddingTop: 20, borderTopWidth: 1, borderColor: colors.borderSubtle },
  settingsAccountHeading: { fontFamily: 'Pretendard-SemiBold', fontSize: 13, lineHeight: 18, color: '#57504A', marginBottom: 8 },
  settingsAccountAction: { minHeight: 48, justifyContent: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: colors.borderSubtle },
  settingsAccountText: { fontFamily: 'Pretendard-Medium', fontSize: 15, lineHeight: 22, color: colors.text },
  settingsResetText: { fontFamily: 'Pretendard-Medium', fontSize: 15, lineHeight: 22, color: '#A12920' },
  settingsScreen: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl + 72,
  },
  settingsCard: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: radius.xl,
    borderWidth: 1,
    marginTop: spacing.xxl,
    padding: layout.cardPadding,
    ...shadows.card,
  },
  settingsSection: {
    marginTop: spacing.xxxl,
  },
  settingsLabel: {
    ...typography.caption,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  settingsTitle: {
    ...typography.section,
    color: colors.text,
  },
  settingsMeta: {
    ...typography.body,
    color: colors.muted,
    marginTop: spacing.xs,
  },
  settingsRegionRow: {
    marginTop: spacing.lg,
  },
  addressCard: {
    alignItems: 'center',
    backgroundColor: colors.cream,
    borderColor: colors.borderSubtle,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
    minHeight: 68,
    padding: spacing.md,
  },
  addressTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  addressTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
    lineHeight: 20,
  },
  addressMeta: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
    marginTop: 3,
  },
  addressSearchButton: {
    alignItems: 'center',
    backgroundColor: colors.foreground,
    borderRadius: radius.pill,
    flexShrink: 0,
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  addressSearchButtonText: {
    color: colors.inverseText,
    fontSize: 12,
    fontWeight: '900',
  },
  textInput: {
    backgroundColor: colors.cream,
    borderColor: colors.borderSubtle,
    borderRadius: radius.lg,
    borderWidth: 1,
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginTop: spacing.md,
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  textInputDisabled: {
    opacity: 0.55,
  },
  datePickerButton: {
    backgroundColor: colors.cream,
    borderColor: colors.borderSubtle,
    borderRadius: radius.lg,
    borderWidth: 1,
    minHeight: 58,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  datePickerText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  childFormFields: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
  birthDateInputRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  birthDateInput: {
    flex: 1,
  },
  birthDatePickerButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    minWidth: 48,
  },
  calendarIcon: {
    borderColor: colors.text,
    borderRadius: 4,
    borderWidth: 2,
    height: 24,
    width: 24,
  },
  calendarIconHeader: {
    borderBottomColor: colors.text,
    borderBottomWidth: 2,
    height: 6,
  },
  calendarIconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
    padding: 3,
  },
  calendarIconDay: {
    backgroundColor: colors.text,
    height: 4,
    width: 4,
  },
  birthDateFields: {
    gap: spacing.sm,
  },
  childFormInput: {
    marginTop: 0,
  },
  datePickerMeta: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 3,
  },
  placeholderText: {
    color: colors.muted,
  },
  childCard: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: radius.xl,
    borderWidth: 1,
    marginTop: spacing.md,
    padding: spacing.lg,
  },
  childCardSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  childCardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  childActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  childName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  childMeta: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  checkCircle: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 30,
    justifyContent: 'center',
    width: 30,
  },
  checkCircleSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkText: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: '900',
  },
  checkTextSelected: {
    color: colors.surface,
  },
  editButton: {
    backgroundColor: colors.cream,
    borderColor: colors.borderSubtle,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  editButtonText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '900',
  },
  removeButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  removeButtonText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '900',
  },
  childDraftActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  childDraftActionButton: {
    flex: 1,
  },
  resetUserButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderColor: colors.danger,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  resetUserButtonText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '900',
  },
  addChildButton: {
    alignItems: 'center',
    backgroundColor: colors.cream,
    borderColor: colors.borderSubtle,
    borderRadius: radius.xl,
    borderStyle: 'dashed',
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 56,
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  addChildPlus: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: '900',
  },
  addChildText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  linkText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '800',
  },
  chip: {
    alignSelf: 'flex-start',
    backgroundColor: colors.cream,
    borderColor: colors.borderSubtle,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginRight: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  chipSelected: {
    backgroundColor: colors.foreground,
    borderColor: colors.foreground,
  },
  chipOutline: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    justifyContent: 'center',
    minHeight: layout.touchTarget,
  },
  chipOutlineSelected: {
    borderColor: colors.primaryStrong,
  },
  chipDense: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  chipText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  chipTextSelected: {
    color: colors.inverseText,
  },
  chipOutlineText: {
    color: colors.text,
    fontWeight: '700',
  },
  chipOutlineTextSelected: {
    color: colors.exploreSelectedLabel,
  },
  sectionHeader: {
    marginTop: spacing.xxxl,
  },
  sectionTitle: {
    ...typography.section,
    color: colors.text,
  },
  sectionMeta: {
    ...typography.body,
    color: colors.muted,
    marginTop: 3,
  },
  eventTypeSelector: {
    alignItems: 'stretch',
    backgroundColor: 'transparent',
    borderRadius: radius.lg,
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 0,
  },
  eventTypeOption: { minHeight: 44, minWidth: 0 },
  eventTypeOptionContent: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    flexGrow: 1,
    flexDirection: 'row',
    gap: 6,
    minHeight: 44,
    justifyContent: 'center',
    minWidth: 0,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  eventTypeOptionSelected: {
    borderColor: colors.primaryStrong,
    backgroundColor: colors.explorePanel,
  },
  eventTypeLabel: {
    color: colors.text,
    flexShrink: 1,
    fontFamily: 'Pretendard-SemiBold',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  eventTypeLabelSelected: {
    color: colors.exploreSelectedLabel,
  },
  resultCount: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
    marginTop: spacing.md,
  },
  exploreControlsTitleInMasthead: {
    color: colors.text,
  },
  exploreControlsSummaryInMasthead: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
    lineHeight: 18,
    marginTop: 2,
  },
  exploreControlSection: {
    minHeight: 58,
  },
  exploreControlLabel: {
    ...typography.caption,
    color: colors.muted,
  },
  exploreControlLabelInMasthead: {
    color: colors.text,
  },
  childChipRow: {
    marginHorizontal: -spacing.md,
    marginTop: spacing.sm,
  },
  childChipRowContent: {
    paddingLeft: spacing.md,
    paddingRight: spacing.md + spacing.sm,
  },
  exploreChildFilterAddBox: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    marginTop: spacing.sm,
    minHeight: 72,
    padding: spacing.md,
  },
  exploreChildFilterAddIcon: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '900',
    lineHeight: 30,
  },
  exploreChildFilterAddText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '900',
    lineHeight: 16,
    marginTop: spacing.xs,
  },
  signInPromptOverlay: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  signInPromptDim: {
    backgroundColor: 'rgba(0, 0, 0, 0.34)',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  signInPromptCard: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: layout.cardPadding,
    width: '100%',
    ...shadows.elevated,
  },
  signInPromptTitle: {
    ...typography.section,
    color: colors.text,
  },
  signInPromptBody: {
    ...typography.body,
    color: colors.muted,
    marginBottom: spacing.xl,
    marginTop: spacing.sm,
  },
  signInPromptLaterButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    marginTop: spacing.sm,
  },
  childContextChip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    marginRight: spacing.sm,
    minWidth: 92,
    minHeight: layout.touchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  childContextChipSelected: {
    borderColor: colors.primaryStrong,
  },
  childContextAddButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    marginRight: spacing.sm,
    minHeight: layout.touchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  childContextAddText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  childContextName: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  childContextNameSelected: {
    color: colors.exploreSelectedLabel,
  },
  noResultsCard: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: radius.xl,
    borderWidth: 1,
    marginTop: spacing.md,
    padding: layout.cardPadding,
  },
  noResultsTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  noResultsText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
    marginTop: spacing.xs,
  },
  exploreRetryButton: {
    alignSelf: 'flex-start',
    backgroundColor: colors.exploreSelectedLabel,
    borderRadius: radius.md,
    justifyContent: 'center',
    marginTop: spacing.md,
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  exploreRetryText: {
    color: colors.inverseText,
    fontSize: 14,
    fontWeight: '900',
  },
  eventCard: {
    alignItems: 'stretch',
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: radius.xl,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: spacing.lg,
    overflow: 'hidden',
    padding: spacing.md,
    ...shadows.card,
  },
  recommendationVenueCard: {
    elevation: 2,
    flexDirection: 'column',
    marginTop: spacing.sm,
    overflow: 'visible',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  thumbnail: {
    alignItems: 'center',
    borderRadius: radius.lg,
    height: 84,
    justifyContent: 'center',
    marginRight: spacing.md,
    overflow: 'hidden',
    width: 84,
  },
  recommendationThumbnail: {
    height: 68,
    width: 68,
  },
  thumbnailFeature: {
    borderRadius: radius.lg,
    height: 108,
    marginRight: spacing.md,
    width: 108,
  },
  thumbnailImage: {
    height: '100%',
    width: '100%',
  },
  thumbnailFallback: {
    height: '100%',
    justifyContent: 'flex-end',
    padding: spacing.md,
    width: '100%',
  },
  thumbnailBackdrop: {
    bottom: 0,
    left: 0,
    opacity: 0.9,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  thumbnailTopLine: {
    height: 8,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  thumbnailSourceText: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  thumbnailCategoryText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },
  recommendationVenueHeader: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  recommendationVenueHeading: {
    flex: 1,
    minWidth: 0,
  },
  recommendationVenueTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    lineHeight: 21,
  },
  recommendationVenueFacts: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
    marginTop: spacing.xs,
  },
  recommendationReasonBox: {
    borderColor: colors.borderSubtle,
    borderTopWidth: 1,
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
  },
  recommendationReasonText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  recommendationCautionText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  recommendationVenueAction: {
    alignSelf: 'flex-end',
    color: colors.coralText,
    fontSize: 14,
    fontWeight: '900',
    marginTop: spacing.sm,
  },
  detailRoot: {
    backgroundColor: colors.background,
    bottom: 0,
    elevation: 12,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 12,
  },
  detailCrowdingTeaser: {
    color: colors.coralText,
    fontSize: 12,
    fontWeight: '800',
    marginTop: spacing.sm,
  },
  detailContent: {
    paddingBottom: TAB_SCREEN_BOTTOM_PADDING,
  },
  detailHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    gap: spacing.xs,
  },
  detailHeaderTitle: {
    ...typography.section,
    color: colors.text,
    flexShrink: 1,
  },
  detailBackIcon: {
    height: 24,
    width: 24,
  },
  detailHero: {
    alignSelf: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  detailHeroImage: {
    alignSelf: 'center',
  },
  backButton: {
    alignItems: 'center',
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  heroSource: {
    color: colors.inverseText,
    fontSize: 18,
    fontWeight: '900',
    textShadowColor: 'rgba(31, 41, 51, 0.24)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  detailPanel: {
    backgroundColor: colors.surface,
    padding: spacing.xl,
  },
  recommendationDetailContent: {
    padding: spacing.xl,
  },
  recommendationDetailHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  recommendationDetailBackButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  recommendationDetailBackText: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '500',
    lineHeight: 38,
  },
  recommendationDetailTitle: {
    ...typography.title,
    color: colors.text,
    flex: 1,
  },
  recommendationUnlock: {
    gap: spacing.sm,
  },
  recommendationUnlockButton: {
    height: 'auto',
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  recommendationUnlockLabel: {
    color: colors.text,
    textAlign: 'center',
  },
  recommendationUnlockTopUp: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.sm,
  },
  recommendationConditions: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: spacing.xs,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  recommendationConditionsToggle: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
    minHeight: 48,
    paddingVertical: spacing.sm,
  },
  recommendationConditionsTitle: {
    ...typography.body,
    color: colors.text,
    flexShrink: 1,
    fontWeight: '900',
  },
  recommendationConditionsChevron: {
    color: colors.text,
    fontSize: 24,
    lineHeight: 26,
    transform: [{ rotate: '90deg' }],
  },
  recommendationConditionsChevronExpanded: {
    transform: [{ rotate: '-90deg' }],
  },
  recommendationConditionsMeta: {
    ...typography.caption,
    color: colors.muted,
    marginBottom: spacing.xs,
  },
  detailPills: {
    marginBottom: spacing.md,
    alignItems: 'flex-start',
  },
  detailCategory: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  detailCategoryText: {
    ...typography.caption,
    color: colors.coralText,
  },
  detailTitle: {
    ...typography.title,
    color: colors.text,
  },
  detailMeta: {
    ...typography.body,
    color: colors.muted,
    marginTop: spacing.sm,
  },
  factGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  fact: {
    alignItems: 'center',
    backgroundColor: colors.surfaceSoft,
    borderRadius: radius.md,
    flexBasis: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 76,
    padding: spacing.md,
  },
  factFullWidth: {
    flexBasis: '100%',
  },
  factIcon: {
    width: 28,
    height: 28,
  },
  factText: {
    flex: 1,
    minWidth: 0,
  },
  factLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  factValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 20,
    minHeight: 20,
  },
  detailSection: {
    marginTop: spacing.xxl,
  },
  detailDescription: {
    ...typography.body,
    color: colors.muted,
    fontWeight: '500',
    lineHeight: 24,
    marginTop: spacing.sm,
  },
  detailInfoRow: {
    alignItems: 'flex-start',
    borderBottomColor: colors.borderSubtle,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.lg,
    rowGap: spacing.xs,
    paddingVertical: spacing.md,
  },
  detailInfoLabel: {
    ...typography.body,
    color: colors.text,
    flexShrink: 1,
  },
  detailInfoHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: spacing.sm,
  },
  detailInfoIcon: {
    width: 22,
    height: 22,
  },
  detailInfoValue: {
    ...typography.body,
    color: colors.muted,
    flexBasis: '55%',
    flexGrow: 1,
  },
  detailTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  detailSourceButton: {
    borderRadius: radius.md,
    height: undefined,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  bodyText: {
    ...typography.body,
    color: colors.muted,
    marginBottom: spacing.xl,
    marginTop: spacing.sm,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.sm,
  },
  ctaBar: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderTopWidth: 1,
    bottom: 0,
    left: 0,
    padding: spacing.xl,
    position: 'absolute',
    right: 0,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    height: 54,
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  primaryButtonText: {
    color: colors.inverseText,
    fontSize: 15,
    fontWeight: '900',
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.cream,
    borderColor: colors.borderSubtle,
    borderRadius: radius.pill,
    borderWidth: 1,
    flex: 1,
    height: 54,
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  onboardingActionButton: {
    flex: 1,
  },
  textButton: {
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  emptyState: {
    justifyContent: 'center',
  },
  sheetOverlay: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  sheetDim: {
    backgroundColor: colors.foreground,
    bottom: 0,
    left: 0,
    opacity: 0.22,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    bottom: 0,
    left: 0,
    maxHeight: '88%',
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
    position: 'absolute',
    right: 0,
  },
  grabber: {
    alignSelf: 'center',
    backgroundColor: colors.border,
    borderRadius: radius.pill,
    height: 5,
    marginBottom: spacing.xxl,
    width: 64,
  },
  sheetTitle: {
    ...typography.title,
    color: colors.text,
  },
  sheetHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sheetSubtitle: {
    ...typography.body,
    color: colors.muted,
    marginTop: spacing.xs,
  },
  sheetScroll: {
    marginTop: spacing.sm,
  },
  fieldLabel: {
    ...typography.caption,
    color: colors.text,
    marginBottom: spacing.sm,
    marginTop: spacing.xxl,
  },
  sheetApplyButton: {
    marginTop: spacing.xxl,
  },
  postcodeModalRoot: {
    backgroundColor: colors.surface,
    flex: 1,
  },
  postcodeModalHeader: {
    alignItems: 'center',
    borderBottomColor: colors.borderSubtle,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  postcodeModalTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  departureAddressBody: {
    flex: 1,
    padding: spacing.lg,
  },
  departureAddressSubmitButton: {
    marginTop: spacing.xxl,
  },
  postcodeWebView: {
    flex: 1,
  },
  stepper: {
    alignItems: 'center',
    backgroundColor: colors.cream,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    height: 54,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
  },
  stepperButton: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: '900',
  },
  stepperValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  bottomTabs: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 8,
    minHeight: 56,
  },
  tabIcon: { width: 22, height: 22 },
  activeIconFill: { backgroundColor: colors.primaryStrong },
  activeIconStroke: { borderColor: colors.primaryStrong },
  searchIconLens: {
    position: 'absolute',
    left: 1,
    top: 1,
    width: 16,
    height: 16,
    borderWidth: 2,
    borderRadius: 8,
    borderColor: '#57534E',
  },
  searchIconHandle: {
    position: 'absolute',
    left: 13,
    top: 16,
    width: 9,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#57534E',
    transform: [{ rotate: '45deg' }],
  },
  homeIconRoof: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 14,
    height: 14,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: '#57534E',
    transform: [{ rotate: '45deg' }],
  },
  homeIconWalls: {
    position: 'absolute',
    top: 10,
    left: 3,
    width: 16,
    height: 11,
    borderWidth: 2,
    borderTopWidth: 0,
    borderColor: '#57534E',
    borderRadius: 1,
  },
  tabUnderline: {
    position: 'absolute',
    bottom: 4,
    width: '44%',
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.primaryStrong,
  },
  tabLabel: {
    color: colors.muted,
    fontFamily: 'Pretendard-Medium',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
  tabLabelActive: { color: colors.exploreSelectedLabel, fontFamily: 'Pretendard-SemiBold' },
});

export default function VersionedApp({ nativeBuild }: { nativeBuild?: string }) {
  return (
    <AppUpdateGate nativeBuild={nativeBuild}>
      <App />
    </AppUpdateGate>
  );
}
