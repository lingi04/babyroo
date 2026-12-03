-- No schema changes (DDL) required; apply existing Prisma migrations first.

-- Review before executing. New events are published; existing DB-owned fields are preserved.

BEGIN;

UPDATE public.events
SET
  "summary" = '어린이박물관 상설전 4회차 예약자를 대상으로 13:40 현장에서 접수하는 전시 연계 교육입니다. 2020~2021년생 대상 유물 찾기는 5월 7일까지였으며, 2017~2019년생 대상 빛공해 미션은 12월 31일까지 운영됩니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-856f90572864';

UPDATE public.events
SET
  "summary" = 'DDP 뮤지엄 4층 실내 디자인 놀이터. 만 24개월 이상부터 만 8세까지 이용 가능하며 보호자 동반 입장. 매주 월요일, 설·추석 당일 및 보수 기간에 휴관합니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-3be712ce058b';

UPDATE public.events
SET
  "summary" = '중·고등학생 및 일반 시민을 위한 천체사진 입문 과정입니다. 2026년 12월 14일 페르세우스자리 유성우 촬영 방법을 소개합니다. 접수는 2026년 11월 30일 11:00부터입니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-363252d238ea';

UPDATE public.events
SET
  "summary" = '초등학생을 포함한 2인 가족 대상입니다. ◦ 천문 강좌 및 천문공작 운영 ◦ 망원경으로 천체 직접 관측 후 별자리 스크린 여행 *우천 시 일정 취소 가능 *기상악화로 인한 미관측 시 추후 무료관측회 제공 ◦ 접수일정 : 2026-12-7 11:00 ~ 마감 시',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-5922c5ee552d';

UPDATE public.events
SET
  "summary" = '초등학생을 포함한 3인 가족 대상입니다. ◦ 천문 강좌 및 천문공작 운영 ◦ 망원경으로 천체 직접 관측 후 별자리 스크린 여행 *우천 시 일정 취소 가능 *기상악화로 인한 미관측 시 추후 무료관측회 제공 ◦ 접수일정 : 2026-12-7 11:00 ~ 마감 시',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-6e64ab82da03';

UPDATE public.events
SET
  "summary" = '초등학생을 포함한 4인 가족 대상입니다. ◦ 천문 강좌 및 천문공작 운영 ◦ 망원경으로 천체 직접 관측 후 별자리 스크린 여행 *우천 시 일정 취소 가능 *기상악화로 인한 미관측 시 추후 무료관측회 제공 ◦ 접수일정 : 2026-12-7 11:00 ~ 마감 시',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-2e234db2f824';

COMMIT;
