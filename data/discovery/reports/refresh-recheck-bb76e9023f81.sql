-- No schema changes (DDL) required; apply existing Prisma migrations first.

-- Review before executing. New events are published; existing DB-owned fields are preserved.

BEGIN;

UPDATE public.events
SET
  "summary" = '상설전시 유물과 빛공해를 주제로 미션을 수행하는 전시 연계 교육입니다. 세부 프로그램별 출생연도 조건이 있으며 상설전 4회차 예약자를 대상으로 13:40 현장 접수합니다.',
  "venue_detail" = '어린이박물관 상설전시실 1, 2 전시장 내',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-856f90572864';

UPDATE public.events
SET
  "ends_at" = DATE '2026-12-04',
  "summary" = '할머니의 옛이야기를 듣고 율동과 노래를 하며 이야기 그림을 보고 함께 이야기를 나눕니다.',
  "venue_detail" = '어린이박물관 상설전시실 1·2 내',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-ad893a28098a';

UPDATE public.events
SET
  "nursing_room" = TRUE,
  "parking" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-ce2dc366a355';

UPDATE public.events
SET
  "price_text" = '어린이 2시간 18,000원, 보호자 5,000원, 어린이 초과 10분당 1,500원',
  "reservation_required" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-3be712ce058b';

UPDATE public.events
SET
  "price_text" = '개인: 만 5~12세 3,000원, 만 13~18세 4,000원, 만 19~64세 7,000원, 만 4세 이하·65세 이상 무료(별도 감면·면제 있음)',
  "price_type" = 'paid',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-46cfe0b823d7';

UPDATE public.events
SET
  "summary" = '초·중·고 특수학급과 장애인·노인 단체 대상 교육으로, 탈의 종류를 알아보고 전통 또는 현대 탈춤을 체험합니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-929f262e1ec3';

UPDATE public.events
SET
  "summary" = '화려한 연말, 우리가 잊고 있던 진짜 크리스마스의 온기. 과거와 현재, 미래를 넘나드는 환상적인 시간 여행 속에서 자신의 일생을 마주하며 내일을 바꿔나가는 이야기. 2021년생 및 이전 출생자만 관람할 수 있으며 본인의 출생연도 증빙이 필요합니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-ecb08e737059b0e653dab24e';

UPDATE public.events
SET
  "price_text" = '무료',
  "reservation_required" = FALSE,
  "summary" = '어린이와 가족이 활동지를 들고 미로형 전시를 탐험합니다. 블록으로 서울 랜드마크를 만들고, 서울 퀴즈를 풀고, 서울에 바라는 점을 엽서에 적어 봅니다.',
  "venue_detail" = '서울시청 지하 1층',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-c407d73d3456faf50075cc29';

UPDATE public.events
SET
  "reservation_required" = FALSE,
  "summary" = '서울백제어린이박물관은 아기 매머드 ''디마''와 함께 빙하기의 자연을 탐험하는 특별전시를 선보입니다.

오늘날과 달리 빙하기의 땅은 춥고 건조했습니다. 거대한 자연 속에는 얼음과 진흙이 곳곳에 펼쳐져 있었고, 그 안에서 다양한 생명들이 살아갔습니다. 

오랜 시간이 흐른 지금, 우리는 어떻게 빙하기의 모습을 알 수 있을까요?

 

이번 전시에서는 백제인들이 이 땅에 터를 잡기 훨씬 전, 자연과 생명이 함께 살아가던 빙하기로 거슬러 올라갑니다. 

땅속에 남겨진 매머드의 흔적을 따라가며 당시의 환경과 생태를 살펴보고, 매머드가 들려주는 이야기를 만나봅니다.


이제 탐험 대원이 되어 아기 매머드 디마와 함께 빙하기로 떠나볼까요? 특별전은 별도 예약 없이 상설전시 입장과 함께 관람합니다. 평일은 자율관람, 주말·공휴일은 회차별 관람으로 상설전 사전예약을 권장하며 현장접수도 가능합니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-0a10016b02f715da5917c5ed';

UPDATE public.events
SET
  "summary" = '크리스마스 컬러링 카드를 만들고 소원 트리와 윈도우 드로잉을 체험할 수 있습니다. 크리스마스 아트마켓과 선물 포장소도 운영합니다. 상시 체험과 아트마켓은 상시 운영하며, 컬쳐 브릿지와 미니 트리 만들기는 사전예약이 필수입니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-06574c2afa42d6e9073a9bd1';

UPDATE public.events
SET
  "address" = '서울특별시 광진구 능동로 216',
  "summary" = '세계 문화와 직업을 놀이로 체험하는 상설전시입니다. 벽돌 쌓기와 페인트칠을 해 보고, 수의사가 되어 동물을 치료하거나 미래 직업 명함을 만들 수 있습니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-2a3cd4f02234d757bfaa55ca';

UPDATE public.events
SET
  "price_text" = '30,000원',
  "price_type" = 'paid',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-83f1620860592cbe1c4cdeb5';

UPDATE public.events
SET
  "reservation_status" = 'closed',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-culture-bdb26fa2d83e';

UPDATE public.events
SET
  "price_text" = '10,000원, 연간회원(일반) 10,000원, 연간회원(서대문구민) 10,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-363252d238ea';

UPDATE public.events
SET
  "price_text" = '16,000원, 연간회원(일반) 11,000원, 연간회원(서대문구민) 10,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-52a636be9990';

UPDATE public.events
SET
  "price_text" = '16,000원, 연간회원(일반) 11,000원, 연간회원(서대문구민) 10,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-2f21bf75ce98';

UPDATE public.events
SET
  "price_text" = '16,000원, 연간회원(일반) 11,000원, 연간회원(서대문구민) 10,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-aad86b8fd435';

UPDATE public.events
SET
  "price_text" = '16,000원, 연간회원(일반) 11,000원, 연간회원(서대문구민) 10,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-4dee25352223';

UPDATE public.events
SET
  "price_text" = '16,000원, 연간회원(일반) 11,000원, 연간회원(서대문구민) 10,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-de6dc281837c';

UPDATE public.events
SET
  "price_text" = '16,000원, 연간회원(일반) 11,000원, 연간회원(서대문구민) 10,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-8f56e70ef980';

UPDATE public.events
SET
  "price_text" = '40,000원, 연간회원(일반) 32,000원, 연간회원(서대문구민) 26,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-5922c5ee552d';

UPDATE public.events
SET
  "price_text" = '60,000원, 연간회원(일반) 48,000원, 연간회원(서대문구민) 39,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-6e64ab82da03';

UPDATE public.events
SET
  "price_text" = '80,000원, 연간회원(일반) 64,000원, 연간회원(서대문구민) 52,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-2e234db2f824';

UPDATE public.events
SET
  "price_text" = '12,000원, 연간회원(일반) 10,000원, 연간회원(서대문구민) 8,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-7bb7a35d4d38';

UPDATE public.events
SET
  "price_text" = '강연 무료 (사전 신청자는 강연 입장료 무료, 별도 박물관 관람 유료)',
  "price_type" = 'free',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-de6fe3c51f94';

UPDATE public.events
SET
  "price_text" = '16,000원, 연간회원(일반) 11,000원, 연간회원(서대문구민) 10,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-be154c358d48';

UPDATE public.events
SET
  "price_text" = '16,000원, 연간회원(일반) 11,000원, 연간회원(서대문구민) 10,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-1e31ae308fdc';

UPDATE public.events
SET
  "price_text" = '16,000원, 연간회원(일반) 11,000원, 연간회원(서대문구민) 10,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-6569e645dcdf';

UPDATE public.events
SET
  "price_text" = '16,000원, 연간회원(일반) 11,000원, 연간회원(서대문구민) 10,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-be302ed29712';

UPDATE public.events
SET
  "price_text" = '16,000원, 연간회원(일반) 11,000원, 연간회원(서대문구민) 10,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-5798dcc7f283';

UPDATE public.events
SET
  "price_text" = '16,000원, 연간회원(일반) 11,000원, 연간회원(서대문구민) 10,000원',
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-5c0a8a39fb5d';

UPDATE public.events
SET
  "guardian_required" = TRUE,
  "reservation_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-5b58d241759c1c355477f9a5';

COMMIT;
