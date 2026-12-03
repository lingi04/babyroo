-- No schema changes (DDL) required; apply existing Prisma migrations first.

-- Review before executing. New events are published; existing DB-owned fields are preserved.

BEGIN;

UPDATE public.events
SET
  "parking" = TRUE,
  "reservation_required" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-46cfe0b823d7';

UPDATE public.events
SET
  "parking" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-8f6e028cdf48';

UPDATE public.events
SET
  "indoor" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-7c152da04a57';

UPDATE public.events
SET
  "summary" = '전쟁의 교훈과 나라사랑의 가치를 어린이 눈높이에 맞춰 배우는 용산구 실내 어린이박물관 관람. 10:00~17:50 총 8회차 운영, 매주 월요일 휴관. 안내데스크와 교육실 정비로 2026년 11월 24일~12월 16일 관람 휴관, 12월 17일 재개 예정입니다. 박물관 교육은 정상 운영됩니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-2bc00e59fb78';

UPDATE public.events
SET
  "venue_detail" = '박물관 또는 신청 기관',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-929f262e1ec3';

UPDATE public.events
SET
  "summary" = '크기·시간·환경·생존술이라는 네 가지 주제로 극한 식물을 살펴보는 전시입니다. 거대한 식물 모형을 보고 썩은 고기 냄새를 풍기는 꽃의 냄새를 체험할 수 있습니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-80d7d26e11d1';

UPDATE public.events
SET
  "summary" = '밀물과 썰물에 따라 잠기고 드러나는 갯벌을 소개하는 전시입니다. 육지와 바다가 만나는 갯벌의 생물다양성과 탄소 저장 역할을 살펴보고, 자연과 인간의 지속 가능한 공존을 생각해 봅니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-01933f33b291';

UPDATE public.events
SET
  "price_type" = 'paid',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-57644efdf34470f6dd53ccf7';

UPDATE public.events
SET
  "summary" = '서울시합창단·소년소녀합창단이 함께하는 세대 공감 연말 합창 무대입니다. 2019년생 및 이전 출생자만 관람할 수 있습니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-05fc74a3d5c243dbc0718be7';

UPDATE public.events
SET
  "price_text" = '12,000원, 연간회원(일반) 10,000원, 연간회원(서대문구민) 8,000원. 수급자 가구·국가유공자·한부모가족·등록장애인·만 65세 이상은 수강료 면제(전화 신청).',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-7bb7a35d4d38';

UPDATE public.events
SET
  "summary" = '두 사관의 시선으로 전시실을 탐색하고 우리 가족만의 새해 달력을 만듭니다. 초등학생과 직계가족 보호자 1명 이상이 함께 참석해야 하며, 교육 하루 전 13:00까지 가족사진 2장을 제출하도록 안내합니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-5b58d241759c1c355477f9a5';

COMMIT;
