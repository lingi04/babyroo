-- No schema changes (DDL) required; apply existing Prisma migrations first.

-- Review before executing. New events are published; existing DB-owned fields are preserved.

BEGIN;

UPDATE public.events
SET
  "ends_at" = DATE '2026-12-04',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-ad893a28098a';

UPDATE public.events
SET
  "address" = '서울특별시 용산구 서빙고로 137(용산동6가 168-6)',
  "price_text" = '무료 관람입니다.',
  "summary" = '매일 보는 것처럼 익숙한 것을 새롭게 보려면 어떻게 해야 할까요? 망원경이나 돋보기처럼 렌즈를 이용할 수도 있고, 특별한 빛을 이용할 수도 있어요.',
  "title" = '새롭게 관찰해요',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6';

UPDATE public.events
SET
  "address" = '서울특별시 종로구 세종대로 175 (세종로)',
  "price_text" = 'R석
50,000원
S석
40,000원
A석
30,000원',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-05fc74a3d5c243dbc0718be7';

UPDATE public.events
SET
  "summary" = '오감활용 체험 공간 감각놀이터(1층)

관찰, 탐구 공간 상상놀이터(2층)

제작, 활동 공간 창작놀이터(2층)',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-57644efdf34470f6dd53ccf7';

UPDATE public.events
SET
  "address" = '서울특별시 종로구 성균관로 91 올림픽기념 국민생활관 신관 (혜화동 1-21)',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-83f1620860592cbe1c4cdeb5';

UPDATE public.events
SET
  "summary" = '왕자가 된 호두까기인형과 클라라는 눈송이 요정들의 축복 속에 사슴 썰매를 타고 환상의 나라로 여행을 떠난다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-74eb611ab04986b6f376f9cc';

INSERT INTO public.events (
  "id",
  "csv_sequence",
  "title",
  "venue_name",
  "venue_detail",
  "address",
  "locality",
  "region",
  "category",
  "source",
  "source_event_id",
  "starts_at",
  "ends_at",
  "age_min_months",
  "age_max_months",
  "indoor",
  "price_text",
  "price_type",
  "reservation_required",
  "reservation_status",
  "guardian_required",
  "stroller_friendly",
  "nursing_room",
  "parking",
  "tags",
  "summary",
  "source_url",
  "last_checked_at",
  publication_status,
  updated_at)
VALUES (
  'discovery-ce93e6934557878ee2cc4438',
  281,
  '아이와 함께 듣는 겨울의 클래식 동화 <비발디에서 디즈니까지>',
  '롯데콘서트홀',
  '롯데월드몰 8층',
  '서울특별시 송파구 올림픽로 300',
  '송파구',
  '서울',
  'performance',
  'external:www.lotteconcerthall.com',
  'ce93e6934557878ee2cc4438',
  DATE '2026-12-05',
  DATE '2026-12-05',
  NULL,
  NULL,
  NULL,
  '전석 3만5천원',
  'unknown',
  NULL,
  'unknown',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY[]::text[],
  '아이와 함께 듣는 겨울의 클래식 동화 <비발디에서 디즈니까지>
예술감독ㅣ해설  오혜승
협연ㅣ바이올린 양정윤. 소프라노 윤정빈
연주ㅣ디아트원',
  'https://www.lotteconcerthall.com/product/performance/261232',
  DATE '2026-12-02',
  'draft',
  CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2018-02-09',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-0213c7908aa6' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2024-11-17',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-037ea44996ef' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2018-02-25',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-1074acec7e34' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2023-05-13',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-28c9679e96ba' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2023-05-13',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-30984b600fd8' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2023-05-07',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-350f1ab5d126' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2023-05-12',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-54b08b82e004' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2024-11-24',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-57127c8f2031' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2023-05-10',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-57208c3c7743' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2023-05-12',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-78e4f72165fc' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2023-05-11',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-7f20a8e4713a' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2023-05-12',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-8c03782949e3' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2019-03-31',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-971c6c710891' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2024-12-31',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-98e6fbea7eb1' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2021-05-01',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-c1d01c45d0ca' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2023-05-13',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-d614d8a312c8' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2023-05-13',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-e5f2bd7cd321' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2019-05-30',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-e6a9b60f2b20' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2023-07-25',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-e75a66cffc9b' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2018-02-22',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-fa7b7eb962b3' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2018-02-06',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-ff2552427e49' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2025-12-31',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-05e7776596dc6fa0546eff8d' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-26',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-0af7cebf622f' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-28',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-218268d74fed' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-15',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-42c0585c0e10' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-14',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-5410a38908a1' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-29',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-54ee600324ac' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-29',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-633531e06e20' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-29',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-7bef997945bd' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-15',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-7c330f1517b6' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-14',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-8c3081e5ec4c' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-10-18',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-b363e6842d83' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-08-30',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-d226790fd0bb' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-14',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-d37fd214e650' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-14',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-d4bd54bb9af6' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-28',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-e5ea36303459' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-06-26',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-121ab7253a3e' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-19',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-1ba6be3101a8' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-04',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-5439d0e8d577' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-07-19',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-7347fa2032a6' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-29',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-7b3d18c4d8f8' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-10',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-b44e49748984' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-01-30',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-e4cc979856f8' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-06-17',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-f533809b0364' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-15',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-culture-48efa31c7b29' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-28',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-culture-897cbe716f20' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-09-20',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-culture-c2b432d53114' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-27',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-culture-f265ed7d7a8a' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-08-30',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-21fccc360452' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-08-30',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-32afb3c4bd9c' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-28',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-8b8c3e111f58' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-08-30',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-a98441502297' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-28',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-d5d2cee8a4a2' AND publication_status = 'published';

COMMIT;
