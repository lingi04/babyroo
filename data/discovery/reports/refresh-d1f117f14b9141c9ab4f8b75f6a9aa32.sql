-- No schema changes (DDL) required; apply existing Prisma migrations first.

-- Review before executing. New events are published; existing DB-owned fields are preserved.

BEGIN;

UPDATE public.events
SET
  "price_text" = 'R석 50,000원 S석 40,000원 A석 30,000원',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-05fc74a3d5c243dbc0718be7';

UPDATE public.events
SET
  "price_text" = '30,000',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-83f1620860592cbe1c4cdeb5';

UPDATE public.events
SET
  "address" = '이태원로 274',
  "price_text" = '무료',
  "summary" = '크리스마스 컬러링 카드를 만들고 소원 트리와 윈도우 드로잉을 체험할 수 있습니다. 크리스마스 아트마켓과 선물 포장소도 운영합니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-06574c2afa42d6e9073a9bd1';

UPDATE public.events
SET
  "summary" = '1층 감각놀이터에서는 오감을 쓰고, 2층 상상놀이터와 창작놀이터에서는 관찰·탐구와 만들기 활동을 해요.',
  "title" = '국립어린이과학관',
  "venue_detail" = '상설전시관',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-57644efdf34470f6dd53ccf7';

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
  'seoul-culture-bdb26fa2d83e',
  258,
  '[중랑문화재단] 2026 찾아가는 유랑극단 [고래바위에서 기다려]',
  '중랑구립정보도서관 4층 강당',
  NULL,
  '서울특별시 중랑구 신내로15길 197',
  '중랑구',
  '서울',
  'performance',
  'seoul_culture',
  '160290',
  DATE '2026-12-02',
  DATE '2026-12-02',
  36,
  NULL,
  NULL,
  '무료',
  'free',
  NULL,
  'unknown',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['무료']::text[],
  '● 공연 소개 누워서 하는 연극, 본 적 있나요? 배우들이 무대에 누워 펼치는 색다른 넌버벌 연극 <고래바위에서 기다려>! 구불구불한 골판지와 종이 오브제, 블랙라이트가 만나 하얀 스크린 위에 바다와 고래 뱃속, 상상의 세계가 펼쳐집니다. 눈앞에서 모습을 바꾸는 오브제와 유쾌한 배우들의 움직임을 따라가다 보면 어느새 관객도 바다의 상상 속으로 풍덩! 아이에게는 신나는 상상을, 어른에게는 잊고 있던 동심을 선물하는 공연! <고래바위에서 기다려>에서 만나요! ● 줄 거 리 바닷가 작은 마을, 커다란 고래바위 앞. ‘바다’는 아빠가 오기만을 기다립니다. ‘오늘은 정말 아빠가 올 거야.’ 하지만 해는 점점 저물고, 함께 놀던 친구들도 하나둘 집으로 돌아갑니다. 어느새 고래바위에 홀로 남은 바다. 그래도 기다리는 시간은 심심할 틈이 없습니다. 혼자 야구를 시작했다가, 술래잡기에도 빠져들고, 상상은 점점 커져 어느새 커다란 고래의 뱃속까지 이어집니다. 알록달록 낯선 생명들이 살아 숨 쉬는 신비한 고래 뱃속에서 바다는 과연 무엇을 만나게 될까요? 그리고 그때, 멀리서 들려오는 뱃고동 소리. 혹시 기다리던 아빠가 돌아온 걸까요? ● 공연 안내 일 시 : 2026. 12. 2.(수) 16:00 (60분) 장 소 : 중랑구립정보도서관 4층 강당 공연단체 : 햇살놀이터 관람연령 : 36개월 이상 관 람 료 : 전석 무료 예매링크 : https://naver.me/5reXrzG4 예매기간 : ~ 2026. 11. 29.(일) 까지 문 의 : 중랑문화재단 축제공연팀 (02-3407-6537) ※ 해당 행사 상세 정보는 상단의 ''홈페이지 바로가기'' 에서 참고 부탁드립니다.',
  'https://culture.seoul.go.kr/culture/culture/cultureEvent/view.do?cultcode=160290&menuNo=200110',
  DATE '2026-11-29',
  'draft',
  CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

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
  'discovery-d0a7e6aa008acd1e018bafb6',
  259,
  '아하! 발견과 공감: 새롭게 관찰해요',
  '어린이박물관',
  NULL,
  '서울특별시 용산구 서빙고로 137',
  '용산구',
  '서울',
  'exhibition',
  'external:www.museum.go.kr',
  'd0a7e6aa008acd1e018bafb6',
  DATE '1970-01-01',
  DATE '9999-12-31',
  NULL,
  NULL,
  NULL,
  '무료',
  'free',
  TRUE,
  'unknown',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY[]::text[],
  '망원경이나 돋보기, 특별한 빛을 이용해 익숙한 사물을 새로운 방식으로 살펴봐요.',
  'https://www.museum.go.kr/CHILD/contents/C0202000000.do?schM=view&exT=&schExiId=23',
  DATE '2026-11-29',
  'draft',
  CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-29',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-7b3d18c4d8f8' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-28',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-culture-897cbe716f20' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-27',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-culture-f265ed7d7a8a' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-26',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-0af7cebf622f' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-28',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-e5ea36303459' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-28',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-218268d74fed' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-29',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-633531e06e20' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-29',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-54ee600324ac' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-29',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-7bef997945bd' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-28',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-8b8c3e111f58' AND publication_status = 'published';

UPDATE public.events
SET publication_status = 'archived',
    ends_at = DATE '2026-11-28',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-d5d2cee8a4a2' AND publication_status = 'published';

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
    ends_at = DATE '2026-09-20',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-culture-c2b432d53114' AND publication_status = 'published';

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
    ends_at = DATE '2026-08-30',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-a98441502297' AND publication_status = 'published';

COMMIT;
