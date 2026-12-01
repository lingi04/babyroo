-- No schema changes (DDL) required; apply existing Prisma migrations first.

-- Review before executing. New events are published; existing DB-owned fields are preserved.

BEGIN;

UPDATE public.events
SET
  "age_max_months" = 144,
  "age_min_months" = 0,
  "reservation_required" = TRUE,
  "source_url" = 'https://swr.or.kr/museum/cpage.do',
  "summary" = '물재생과 환경을 놀이와 전시로 배우는 강서구 실내 체험관 관람.',
  "tags" = ARRAY['24개월이하', '무료', '보호자동반', '실내', '예약필요']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-8f6e028cdf48';

UPDATE public.events
SET
  "price_text" = '유료',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-7c152da04a57';

UPDATE public.events
SET
  "age_max_months" = 144,
  "age_min_months" = 0,
  "tags" = ARRAY['24개월이하', '무료', '보호자동반', '실내', '예약필요']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-0563099e15b4';

UPDATE public.events
SET
  "summary" = '망원경이나 돋보기, 특별한 빛을 이용해 익숙한 사물을 새로운 방식으로 살펴봐요. 망원경이나 돋보기처럼 렌즈를 이용할 수도 있고, 특별한 빛을 이용할 수도 있어요. 별자리 영상과 해시계, 문화유산 확대 퍼즐과 X선 체험으로 관찰 도구의 쓰임을 살펴봅니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6';

UPDATE public.events
SET
  "summary" = '서울시합창단·소년소녀합창단이 함께하는 세대 공감 연말 합창 무대',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-05fc74a3d5c243dbc0718be7';

UPDATE public.events
SET
  "address" = '서울특별시 종로구 세종대로 175 (세종로)',
  "price_text" = 'VIP석 140,000원 R석 120,000원 S석 90,000원 A석 60,000원 B석 30,000원',
  "price_type" = 'paid',
  "summary" = '왕자가 된 호두까기인형과 클라라는 눈송이 요정들의 축복 속에 사슴 썰매를 타고 환상의 나라로 여행을 떠난다. 초콜릿, 사탕 등 과자를 의인화한 세계 각국의 개성있는 민속춤이 펼쳐진다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-74eb611ab04986b6f376f9cc';

UPDATE public.events
SET
  "address" = '서울특별시 종로구 세종대로 175 (세종로)',
  "price_text" = 'R석 80,000원 - S석 60,000원',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-ecb08e737059b0e653dab24e';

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
  'namu-363252d238ea',
  262,
  '천체사진으로 담는 우주<유성우, 겨철별자리편>',
  '서대문자연사박물관',
  '시청각실',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-moon-26290-2026-12-10-1',
  DATE '2026-12-10',
  DATE '2026-12-10',
  NULL,
  NULL,
  NULL,
  '10,000원 연간회원(일반) 10,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '◦ 천체사진 입문과정 ◦ 2026.12.14. 페르세우스자리 유성우 촬영 방법 소개 ◦ 접수일정: 2026.11.30. 11:00~',
  'https://namu.sdm.go.kr/web/main/education/moon/view?epIdx=26290',
  DATE '2026-12-01',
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
  'namu-52a636be9990',
  263,
  '(저)우주에서 뛰어놀기',
  '서대문자연사박물관',
  '1층 중앙홀 안내데스크 옆',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-tour-26268-2026-12-12-1',
  DATE '2026-12-12',
  DATE '2026-12-12',
  84,
  108,
  NULL,
  '16,000원 연간회원(일반) 11,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '초등1~3학년 이벤트 프로그램입니다. 우주탐사를 위해 발사한 다양한 우주 탐사선들의 이야기와 우리나라 우주탐사의 미래에 대한 이야기들을 배워봅니다. - 관련 부분에 대한 전시장 설명이 있습니다.',
  'https://namu.sdm.go.kr/web/main/education/tour/view?epIdx=26268',
  DATE '2026-12-01',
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
  'namu-2f21bf75ce98',
  264,
  '(저)투어B',
  '서대문자연사박물관',
  '1층 중앙홀 안내데스크 옆',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-tour-26269-2026-12-12-2',
  DATE '2026-12-12',
  DATE '2026-12-12',
  84,
  108,
  NULL,
  '16,000원 연간회원(일반) 11,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '초등학생 저학년을 대상으로 박물관 3층 지구환경관을 관람하면서 지구의 탄생으로부터 현재에 이르기까지의 과정을 탐험하게 되고, 2층 생명진화관에서는 최초의 생명체로부터 신생대의 인류에 이르기까지 끊임없이 변천해온 생명의 진화과정에 대해서 알아보며, 1층 인간과 자연관을 관람하면서 환경보존의 중요성과 자연이 우리에게 주는 혜택을 알아봅니다.',
  'https://namu.sdm.go.kr/web/main/education/tour/view?epIdx=26269',
  DATE '2026-12-01',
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
  'namu-aad86b8fd435',
  265,
  '(유)생명',
  '서대문자연사박물관',
  '1층 중앙홀 안내데스크 옆',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-tour-26270-2026-12-12-3',
  DATE '2026-12-12',
  DATE '2026-12-12',
  72,
  84,
  NULL,
  '16,000원 연간회원(일반) 11,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '(유치부 6세(2020년)~초등 1학년 수업) 2층 생명진화관 (~신생때까지)을 관람하면서 최초의 생명체로부터 고생대의 삼엽충, 중생대의 공룡, 신생대의 인류에 이르기까지 끊임없이 변천해온 생명의 진화과정에 대해서 알아봅니다. - 2026년 기준 유치부 4~5세 신청불가',
  'https://namu.sdm.go.kr/web/main/education/tour/view?epIdx=26270',
  DATE '2026-12-01',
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
  'namu-4dee25352223',
  266,
  '(저탐구)지구탐구',
  '서대문자연사박물관',
  '1층 중앙홀 안내데스크 옆',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-tour-26271-2026-12-12-4',
  DATE '2026-12-12',
  DATE '2026-12-12',
  96,
  108,
  NULL,
  '16,000원 연간회원(일반) 11,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '기존 일반투어를 수강하였던 2-3학년 아이들을 위한 탐구 학습 프로그램입니다. 3층 지구환경관에 대한 탐구 수업을 합니다.',
  'https://namu.sdm.go.kr/web/main/education/tour/view?epIdx=26271',
  DATE '2026-12-01',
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
  'namu-de6dc281837c',
  267,
  '(유)자연',
  '서대문자연사박물관',
  '1층 중앙홀 안내데스크 옆',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-tour-26272-2026-12-13-1',
  DATE '2026-12-13',
  DATE '2026-12-13',
  72,
  84,
  NULL,
  '16,000원 연간회원(일반) 11,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '(유치부 6세(2020년생)~초등1학년 수업) 2층 생명진화관 포유류부터 1층 인간과 자연관 식물까지 관람하면서 환경 보존의 중요성과 자연이 우리에게 주는 혜택을 알아보고, 우리 주변의 산과 강에서 살고 있는 동ㆍ식물들의 생생한 모습을 관찰할 수 있습니다. - 유치부 4~5세 신청불가',
  'https://namu.sdm.go.kr/web/main/education/tour/view?epIdx=26272',
  DATE '2026-12-01',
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
  'namu-8f56e70ef980',
  268,
  '(고)투어',
  '서대문자연사박물관',
  '1층 중앙홀 안내데스크 옆',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-tour-26273-2026-12-13-2',
  DATE '2026-12-13',
  DATE '2026-12-13',
  120,
  144,
  NULL,
  '16,000원 연간회원(일반) 11,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '초등학생 고학년을 대상으로 박물관 3층 지구환경관을 관람하면서 지구의 탄생으로부터 현재에 이르기까지의 과정을 탐험하게 되고, 2층 생명진화관에서는 최초의 생명체로부터 신생대의 인류에 이르기까지 끊임없이 변천해온 생명의 진화과정에 대해서 알아보며, 1층 인간과 자연관을 관람하면서 환경보존의 중요성과 자연이 우리에게 주는 혜택을 알아봅니다.',
  'https://namu.sdm.go.kr/web/main/education/tour/view?epIdx=26273',
  DATE '2026-12-01',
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
  'namu-5922c5ee552d',
  269,
  '[2인가족]가족과 함께하는 달보기',
  '서대문자연사박물관',
  '시청각실 및 주차장',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-moon-26291-2026-12-16-1',
  DATE '2026-12-16',
  DATE '2026-12-16',
  84,
  144,
  NULL,
  '40,000원 연간회원(일반) 32,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '◦ 천문 강좌 및 천문공작 운영 ◦ 망원경으로 천체 직접 관측 후 별자리 스크린 여행 *우천 시 일정 취소 가능 *기상악화로 인한 미관측 시 추후 무료관측회 제공 ◦ 접수일정 : 2026-12-7 11:00 ~ 마감 시',
  'https://namu.sdm.go.kr/web/main/education/moon/view?epIdx=26291',
  DATE '2026-12-01',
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
  'namu-6e64ab82da03',
  270,
  '[3인가족]가족과 함께하는 달보기',
  '서대문자연사박물관',
  '시청각실 및 주차장',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-moon-26292-2026-12-16-2',
  DATE '2026-12-16',
  DATE '2026-12-16',
  84,
  144,
  NULL,
  '60,000원 연간회원(일반) 48,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '◦ 천문 강좌 및 천문공작 운영 ◦ 망원경으로 천체 직접 관측 후 별자리 스크린 여행 *우천 시 일정 취소 가능 *기상악화로 인한 미관측 시 추후 무료관측회 제공 ◦ 접수일정 : 2026-12-7 11:00 ~ 마감 시',
  'https://namu.sdm.go.kr/web/main/education/moon/view?epIdx=26292',
  DATE '2026-12-01',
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
  'namu-2e234db2f824',
  271,
  '[4인가족]가족과 함께하는 달보기',
  '서대문자연사박물관',
  '시청각실 및 주차장',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-moon-26293-2026-12-16-3',
  DATE '2026-12-16',
  DATE '2026-12-16',
  84,
  144,
  NULL,
  '80,000원 연간회원(일반) 64,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '◦ 천문 강좌 및 천문공작 운영 ◦ 망원경으로 천체 직접 관측 후 별자리 스크린 여행 *우천 시 일정 취소 가능 *기상악화로 인한 미관측 시 추후 무료관측회 제공 ◦ 접수일정 : 2026-12-7 11:00 ~ 마감 시',
  'https://namu.sdm.go.kr/web/main/education/moon/view?epIdx=26293',
  DATE '2026-12-01',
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
  'namu-7bb7a35d4d38',
  272,
  '【제3강】 2026 노벨화학상 해설',
  '서대문자연사박물관',
  '1층 시청각실',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-science-26258-2026-12-03-1',
  DATE '2026-12-03',
  DATE '2026-12-03',
  NULL,
  NULL,
  NULL,
  '12,000원 연간회원(일반) 10,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '● 강연 내용 2026년 노벨 화학상은 비대칭 합성의 비선형 효과와 자가촉매반응을 발견한 카강과 소아이에게 수여되었습니다.이번 강의에서는 거울상 분자의 작은 불균형이 한쪽의 압도적 우세로 증폭되는 원리를 설명합니다.분자의 입체 구조가 약효와 부작용을 좌우하는 이유를 살펴보고,이러한 발견이 안전하고 효과적인 의약품 개발에 미친 영향과 생명의 기원을 이해하는 데 갖는 의미를 소개합니다. ● 강연자 : 배한용 교수(성균관대 화학과) 유기화학·촉매 분야 연구자로, 성균관대학교에서 화학 학사·석사·박사학위를 취득한 뒤 2015~2019년 독일 막스플랑크연구소에서 2021년 노벨화학상 수상자 벤저민 리스트(Benjamin List) 교수와 박사후연구원으로 연구했다. 이후 UNIST 조교수를 거쳐 성균관대학교 화학과에서 조교수와 부교수를 역임하며 균일촉매, 비대칭 합성, 유기반응 설계 및 지속 가능 촉매를 연구하고 있다.',
  'https://namu.sdm.go.kr/web/main/education/science/view?epIdx=26258',
  DATE '2026-12-01',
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
  'namu-de6fe3c51f94',
  273,
  '【생물다양성 증진을 위한 정기강좌】동물 vs 식물',
  '서대문자연사박물관',
  '1층 시청각실',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-science-26294-2026-12-04-1',
  DATE '2026-12-04',
  DATE '2026-12-04',
  NULL,
  NULL,
  NULL,
  '0원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '○ 강연 내용 지구는 식물의 행성이다. 지질학에서 동물학으로 그리고 식물학으로 옮기며 연구한 다윈처럼 동물을 공부하면서 생태계를 떠받치는 식물의 중요성을 알게 되었다. 생명다양성재단의 탄생과 생물다양성의 중요성에 대해 이야기하며 동물과 식물에 관하여 폭넓게 알아보고자 한다. ○ 강연자 : 최재천 생명다양성재단 이사장, 이화여자대학교 명예교수',
  'https://namu.sdm.go.kr/web/main/education/science/view?epIdx=26294',
  DATE '2026-12-01',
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
  'namu-be154c358d48',
  274,
  '(유)박물관 속 공룡 친구들',
  '서대문자연사박물관',
  '1층 중앙홀 안내데스크 옆',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-tour-26263-2026-12-05-1',
  DATE '2026-12-05',
  DATE '2026-12-05',
  72,
  84,
  NULL,
  '16,000원 연간회원(일반) 11,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '6세(2020년)~초1 수업입니다. 공룡이란 무엇인지에 대해 이야기를 들으며, 박물관 곳곳에 전시된 다양한 공룡 친구들을 찾아 탐험해 보아요. 과거 지구에 살았던 공룡을 관찰하며 공룡의 생김새와 특징을 배워봅니다. - 2026년 기준 유치부 4~5세 신청불가 - 관련 부분에 대한 전시장 설명이 있습니다.',
  'https://namu.sdm.go.kr/web/main/education/tour/view?epIdx=26263',
  DATE '2026-12-01',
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
  'namu-1e31ae308fdc',
  275,
  '(저)투어A',
  '서대문자연사박물관',
  '1층 중앙홀 안내데스크 옆',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-tour-26262-2026-12-05-2',
  DATE '2026-12-05',
  DATE '2026-12-05',
  84,
  108,
  NULL,
  '16,000원 연간회원(일반) 11,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '초등학생 저학년을 대상으로 박물관 3층 지구환경관을 관람하면서 지구의 탄생으로부터 현재에 이르기까지의 과정을 탐험하게 되고, 2층 생명진화관에서는 최초의 생명체로부터 신생대의 인류에 이르기까지 끊임없이 변천해온 생명의 진화과정에 대해서 알아보며, 1층 인간과 자연관을 관람하면서 환경보존의 중요성과 자연이 우리에게 주는 혜택을 알아봅니다.',
  'https://namu.sdm.go.kr/web/main/education/tour/view?epIdx=26262',
  DATE '2026-12-01',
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
  'namu-6569e645dcdf',
  276,
  '(유)지구',
  '서대문자연사박물관',
  '1층 중앙홀 안내데스크 옆',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-tour-26265-2026-12-05-3',
  DATE '2026-12-05',
  DATE '2026-12-05',
  72,
  84,
  NULL,
  '16,000원 연간회원(일반) 11,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '(유치부 6세(2020년)~초등 1학년 수업) 박물관 3층 지구환경관을 관람하면서 지구의 탄생으로부터 현재에 이르기까지의 과정을 탐험하게 됩니다. 태양계의 행성들, 지진, 화산 등의 역동적인 지질현상, 동굴의 형성과정, 다양한 광물과 암석, 그리고 우리가 살고 있는 한반도에 대해서도 알아봅니다. - 2026년 기준 유치부 4~5세 신청불가',
  'https://namu.sdm.go.kr/web/main/education/tour/view?epIdx=26265',
  DATE '2026-12-01',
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
  'namu-be302ed29712',
  277,
  '(저탐구)환경탐구',
  '서대문자연사박물관',
  '1층 중앙홀 안내데스크 옆',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-tour-26264-2026-12-05-4',
  DATE '2026-12-05',
  DATE '2026-12-05',
  96,
  108,
  NULL,
  '16,000원 연간회원(일반) 11,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '기존 일반투어를 수강하였던 2-3학년 아이들을 위한 탐구학습 프로그램입니다. 온난화로 인한 기후변화와 멸종위기종에 대해 탐구 수업을 합니다.',
  'https://namu.sdm.go.kr/web/main/education/tour/view?epIdx=26264',
  DATE '2026-12-01',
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
  'namu-5798dcc7f283',
  278,
  '(저탐구)생물탐구',
  '서대문자연사박물관',
  '1층 중앙홀 안내데스크 옆',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-tour-26266-2026-12-06-1',
  DATE '2026-12-06',
  DATE '2026-12-06',
  96,
  108,
  NULL,
  '16,000원 연간회원(일반) 11,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '기존 일반투어를 수강하였던 2-3학년 아이들을 위한 탐구 학습 프로그램입니다. 2층 생명진화관 포유류부터 1층 인간과 자연관(~식물) 대한 탐구 수업을 합니다.(2026년도 기준 1학년 신청불가)',
  'https://namu.sdm.go.kr/web/main/education/tour/view?epIdx=26266',
  DATE '2026-12-01',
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
  'namu-5c0a8a39fb5d',
  279,
  '(고)우주에서 뛰어놀기',
  '서대문자연사박물관',
  '1층 중앙홀 안내데스크 옆',
  '서울시 서대문구 연희로32길 51',
  '서대문구',
  '서울',
  'experience',
  'namu',
  'education-tour-26267-2026-12-06-2',
  DATE '2026-12-06',
  DATE '2026-12-06',
  120,
  144,
  NULL,
  '16,000원 연간회원(일반) 11,000원',
  'paid',
  NULL,
  'available',
  NULL,
  NULL,
  NULL,
  NULL,
  ARRAY['실내', '예약필요']::text[],
  '초등4~6학년 이벤트 프로그램입니다. 우주탐사를 위해 발사한 다양한 우주탐사선들의 이야기와 우리나라 우주탐사의 미래에 대한 이야기들을 살펴보고 행성큐브를 만들어 갑니다. - 관련 부분에 대한 전시장 설명이 있습니다.',
  'https://namu.sdm.go.kr/web/main/education/tour/view?epIdx=26267',
  DATE '2026-12-01',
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
  'discovery-5b58d241759c1c355477f9a5',
  280,
  '특별전 연계 교육 <기록으로 보는 우리 가족 이야기>',
  '한성백제박물관',
  '지하2층 교육실1·2',
  '서울특별시 송파구 위례성대로 71',
  '송파구',
  '서울',
  'class',
  'external:baekjemuseum.seoul.go.kr',
  '5b58d241759c1c355477f9a5',
  DATE '2026-12-01',
  DATE '2026-12-11',
  NULL,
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
  ARRAY[]::text[],
  '두 사관의 시선으로 전시실 탐색하기. 우리 가족만의 특별한 기록을 담은 새해 달력 만들기',
  'https://baekjemuseum.seoul.go.kr/m/module/index.jsp?boardid=a&code=ED&mmode=content&mpid=SMM0401000000&pid=23713&strsearch=&d_s_que=&cpage=1',
  DATE '2026-12-01',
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
