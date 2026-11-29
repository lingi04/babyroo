-- Prerequisite: deploy visit_notes/visit_policy migration before applying.
-- Incremental reviewed correction AFTER PR #4 SQL; do not replay the original refresh.
-- Baseline catalog commit: 42b0cdd03020367fdb6c27ccd656be0eb8b8658b
-- Abort the entire transaction on a missing identity or unexpected edited value.
-- Already-applied values are accepted; exact replay does not refresh timestamps.
BEGIN;

LOCK TABLE public.events IN SHARE ROW EXCLUSIVE MODE;

DO $reviewed_patch$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND "source" IS NOT DISTINCT FROM 'external:baekjemuseum.seoul.go.kr' AND "source_event_id" IS NOT DISTINCT FROM '0a10016b02f715da5917c5ed' AND "csv_sequence" IS NOT DISTINCT FROM 253) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-0a10016b02f715da5917c5ed';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND NOT ("last_checked_at" IS NOT DISTINCT FROM DATE '2026-11-26' OR "last_checked_at" IS NOT DISTINCT FROM DATE '2026-11-29')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-0a10016b02f715da5917c5ed:last_checked_at';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND NOT ("price_text" IS NOT DISTINCT FROM NULL OR "price_text" IS NOT DISTINCT FROM '무료')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-0a10016b02f715da5917c5ed:price_text';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND NOT ("price_type" IS NOT DISTINCT FROM 'unknown' OR "price_type" IS NOT DISTINCT FROM 'free')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-0a10016b02f715da5917c5ed:price_type';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND NOT ("summary" IS NOT DISTINCT FROM NULL OR "summary" IS NOT DISTINCT FROM '아기 매머드 디마의 흔적을 따라 빙하기의 환경과 생태를 살펴보는 어린이 특별전입니다. 탐험 활동지의 미션을 풀고, 상아 만져보기·매머드 뼈 연주하기·디마 엽서 꾸미기를 경험할 수 있습니다.')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-0a10016b02f715da5917c5ed:summary';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['특별전 별도 예약은 없지만 상설전시 입장 조건이 적용됩니다. 주말·공휴일은 회차별 사전예약 또는 현장접수이며 사전예약을 권장합니다.', '화~금 09:00~18:00, 주말·공휴일 09:30~17:30. 매주 월요일 휴관합니다.', '장소는 올림픽로 424 서울백제어린이박물관입니다. 한성백제박물관 본관과 구분해 주세요.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-0a10016b02f715da5917c5ed:visit_notes';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND NOT ("visit_policy" IS NOT DISTINCT FROM NULL OR "visit_policy" IS NOT DISTINCT FROM '{"booking": "separate_admission", "version": 1}'::jsonb)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-0a10016b02f715da5917c5ed:visit_policy';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-7c152da04a57' AND "source" IS NOT DISTINCT FROM 'seoul_family_venues' AND "source_event_id" IS NOT DISTINCT FROM 'seoul-childrens-museum-admission' AND "csv_sequence" IS NOT DISTINCT FROM 190) THEN
    RAISE EXCEPTION 'Missing or changed event identity: seoul-family-venues-7c152da04a57';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-7c152da04a57' AND NOT ("last_checked_at" IS NOT DISTINCT FROM DATE '2026-11-26' OR "last_checked_at" IS NOT DISTINCT FROM DATE '2026-11-29')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-7c152da04a57:last_checked_at';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-7c152da04a57' AND NOT ("price_text" IS NOT DISTINCT FROM '유료' OR "price_text" IS NOT DISTINCT FROM '개인: 36개월 이상 어린이·성인 4,000원; 36개월 미만 어린이 무료(증빙 필요). 단체: 36개월 이상 어린이 20명 이상 1인 3,000원. 별도 무료입장 대상은 공식 안내 확인.')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-7c152da04a57:price_text';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-7c152da04a57' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['36개월은 요금 구분이며 입장 최저 연령이 아닙니다. 무료 대상은 증빙서류를 지참해 주세요.', '개인 관람은 온라인 사전예약을 권장하며 혼잡하면 입장이 어려울 수 있습니다. 단체는 온라인 예약이 필수입니다.', '36개월 미만 영유아 2명당 보호자 1명이 필요하며, 10세 이하 어린이는 보호자와 동행해야 합니다. 어린이를 동반하지 않은 성인·청소년은 관람이 제한됩니다.', '10:00~18:00, 입장 마감 17:00. 매주 월요일·1월 1일·설/추석 연휴·보수 기간 휴관합니다.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-7c152da04a57:visit_notes';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-7c152da04a57' AND NOT ("visit_policy" IS NOT DISTINCT FROM NULL OR "visit_policy" IS NOT DISTINCT FROM '{"booking": "recommended", "guardianRequired": true, "version": 1}'::jsonb)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-7c152da04a57:visit_policy';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-ecb08e737059b0e653dab24e' AND "source" IS NOT DISTINCT FROM 'external:www.sejongpac.or.kr' AND "source_event_id" IS NOT DISTINCT FROM 'ecb08e737059b0e653dab24e' AND "csv_sequence" IS NOT DISTINCT FROM 249) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-ecb08e737059b0e653dab24e';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-ecb08e737059b0e653dab24e' AND NOT ("age_min_months" IS NOT DISTINCT FROM 60 OR "age_min_months" IS NOT DISTINCT FROM NULL)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-ecb08e737059b0e653dab24e:age_min_months';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-ecb08e737059b0e653dab24e' AND NOT ("last_checked_at" IS NOT DISTINCT FROM DATE '2026-11-26' OR "last_checked_at" IS NOT DISTINCT FROM DATE '2026-11-29')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-ecb08e737059b0e653dab24e:last_checked_at';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-ecb08e737059b0e653dab24e' AND NOT ("price_text" IS NOT DISTINCT FROM NULL OR "price_text" IS NOT DISTINCT FROM 'R석 80,000원 / S석 60,000원')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-ecb08e737059b0e653dab24e:price_text';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-ecb08e737059b0e653dab24e' AND NOT ("summary" IS NOT DISTINCT FROM NULL OR "summary" IS NOT DISTINCT FROM '크리스마스 이브에 과거·현재·미래를 마주한 스크루지가 회복과 용서, 연대의 의미를 깨닫는 이야기입니다. 찰스 디킨스의 소설을 바탕으로 한 가족뮤지컬입니다.')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-ecb08e737059b0e653dab24e:summary';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-ecb08e737059b0e653dab24e' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['2021년 포함 이전 출생자만 관람할 수 있으며 출생연도 증빙이 필요합니다. 이후 출생자는 보호자나 티켓이 있어도 입장할 수 없습니다.', '공연장은 세종문화회관 세종M씨어터입니다. 대극장이나 오디션 장소와 구분해 주세요.', '공연시간은 100분이며 일자별 회차가 다릅니다. 현재 잔여석은 예매처에서 확인해 주세요. 객석 2층으로 올라가는 엘리베이터는 없습니다.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-ecb08e737059b0e653dab24e:visit_notes';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-ecb08e737059b0e653dab24e' AND NOT ("visit_policy" IS NOT DISTINCT FROM NULL OR "visit_policy" IS NOT DISTINCT FROM '{"admission": {"birthYearMax": 2021}, "version": 1}'::jsonb)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-ecb08e737059b0e653dab24e:visit_policy';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-8f6e028cdf48' AND "source" IS NOT DISTINCT FROM 'seoul_family_venues' AND "source_event_id" IS NOT DISTINCT FROM 'seoul-water-recycling-museum-admission' AND "csv_sequence" IS NOT DISTINCT FROM 189) THEN
    RAISE EXCEPTION 'Missing or changed event identity: seoul-family-venues-8f6e028cdf48';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-8f6e028cdf48' AND NOT ("age_max_months" IS NOT DISTINCT FROM 144 OR "age_max_months" IS NOT DISTINCT FROM NULL)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-8f6e028cdf48:age_max_months';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-8f6e028cdf48' AND NOT ("age_min_months" IS NOT DISTINCT FROM 0 OR "age_min_months" IS NOT DISTINCT FROM NULL)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-8f6e028cdf48:age_min_months';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-8f6e028cdf48' AND NOT ("last_checked_at" IS NOT DISTINCT FROM DATE '2026-11-26' OR "last_checked_at" IS NOT DISTINCT FROM DATE '2026-11-29')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-8f6e028cdf48:last_checked_at';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-8f6e028cdf48' AND NOT ("reservation_required" IS NOT DISTINCT FROM TRUE OR "reservation_required" IS NOT DISTINCT FROM NULL)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-8f6e028cdf48:reservation_required';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-8f6e028cdf48' AND NOT ("source_url" IS NOT DISTINCT FROM 'https://swr.or.kr/museum/cpage.do' OR "source_url" IS NOT DISTINCT FROM 'https://swr.or.kr/museum/cpage/contents/C0002.do?menu_cd=C0002')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-8f6e028cdf48:source_url';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-8f6e028cdf48' AND NOT ("summary" IS NOT DISTINCT FROM '물재생과 환경을 놀이와 전시로 배우는 강서구 실내 체험관 관람.' OR "summary" IS NOT DISTINCT FROM '서울시 하수처리과정을 전시로 배우는 서울물재생체험관 관람입니다.')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-8f6e028cdf48:summary';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-8f6e028cdf48' AND NOT ("tags" IS NOT DISTINCT FROM ARRAY['24개월이하', '무료', '보호자동반', '실내', '예약필요']::text[] OR "tags" IS NOT DISTINCT FROM ARRAY['무료', '보호자동반', '실내']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-8f6e028cdf48:tags';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-8f6e028cdf48' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['일반 관람 안내입니다. 초등 5학년 이상 단체를 위한 물재생센터 현장 견학과는 별도 프로그램입니다.', '무료이며 어린이는 성인 보호자와 함께 입장해야 합니다. 예약 잔여인원에 한해 현장 선착순 입장이 가능하므로 예약을 권장합니다.', '화~일 10:00~12:00/12:30~14:30/15:00~17:00. 매주 월요일·법정공휴일·지정일 휴관합니다.', '공식 숫자 연령 제한이나 영아 특화 여부는 확인되지 않았습니다.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-8f6e028cdf48:visit_notes';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-8f6e028cdf48' AND NOT ("visit_policy" IS NOT DISTINCT FROM NULL OR "visit_policy" IS NOT DISTINCT FROM '{"booking": "capacity_walk_in", "confirmationRequired": ["아이의 전시 이용 적합성을 공식 안내에서 확인해 주세요."], "guardianRequired": true, "version": 1}'::jsonb)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-8f6e028cdf48:visit_policy';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-0563099e15b4' AND "source" IS NOT DISTINCT FROM 'seoul_family_venues' AND "source_event_id" IS NOT DISTINCT FROM 'national-museum-kids-museum-admission' AND "csv_sequence" IS NOT DISTINCT FROM 186) THEN
    RAISE EXCEPTION 'Missing or changed event identity: seoul-family-venues-0563099e15b4';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-0563099e15b4' AND NOT ("age_max_months" IS NOT DISTINCT FROM 144 OR "age_max_months" IS NOT DISTINCT FROM NULL)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-0563099e15b4:age_max_months';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-0563099e15b4' AND NOT ("age_min_months" IS NOT DISTINCT FROM 0 OR "age_min_months" IS NOT DISTINCT FROM NULL)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-0563099e15b4:age_min_months';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-0563099e15b4' AND NOT ("last_checked_at" IS NOT DISTINCT FROM DATE '2026-11-26' OR "last_checked_at" IS NOT DISTINCT FROM DATE '2026-11-29')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-0563099e15b4:last_checked_at';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-0563099e15b4' AND NOT ("tags" IS NOT DISTINCT FROM ARRAY['24개월이하', '무료', '보호자동반', '실내', '예약필요']::text[] OR "tags" IS NOT DISTINCT FROM ARRAY['무료', '보호자동반', '실내', '예약필요']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-0563099e15b4:tags';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-0563099e15b4' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['전시실은 5~9세를 주 대상으로 구성했지만 입장 연령 제한은 아닙니다. 5세 미만은 보호자의 각별한 주의가 필요합니다.', '무료 온라인 회차 예약제입니다. 36개월 미만 유아도 예약해야 하며 현장 발권은 불가능합니다. 다자녀 가족의 비예약 동반 예외는 공식 증빙 조건을 확인해 주세요.', '어린이는 성인 보호자와 함께 입장해야 합니다. 어린이를 동반하지 않은 관람객의 입장도 제한됩니다.', '09:30~17:20, 하루 5회·각 80분입니다. 2026-12-07은 휴실합니다. 2026-12-15부터 미입장 예약 자동취소 기준이 회차 시작 30분 후에서 20분 후로 바뀝니다.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-0563099e15b4:visit_notes';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-family-venues-0563099e15b4' AND NOT ("visit_policy" IS NOT DISTINCT FROM NULL OR "visit_policy" IS NOT DISTINCT FROM '{"booking": "required", "closedDates": ["2026-12-07"], "guardianRequired": true, "targetAgeYears": {"max": 9, "min": 5}, "version": 1}'::jsonb)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-family-venues-0563099e15b4:visit_policy';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND NOT ("address" IS NOT DISTINCT FROM '서울특별시 영등포구 영중로 15' AND "age_max_months" IS NOT DISTINCT FROM NULL AND "age_min_months" IS NOT DISTINCT FROM 12 AND "category" IS NOT DISTINCT FROM 'performance' AND "csv_sequence" IS NOT DISTINCT FROM 260 AND "ends_at" IS NOT DISTINCT FROM DATE '2027-03-28' AND "guardian_required" IS NOT DISTINCT FROM NULL AND "id" IS NOT DISTINCT FROM 'discovery-117f6b85d4af9732ab01d135' AND "indoor" IS NOT DISTINCT FROM NULL AND "last_checked_at" IS NOT DISTINCT FROM DATE '2026-11-29' AND "locality" IS NOT DISTINCT FROM '영등포구' AND "nursing_room" IS NOT DISTINCT FROM NULL AND "parking" IS NOT DISTINCT FROM NULL AND "price_text" IS NOT DISTINCT FROM '전석 80,000원' AND "price_type" IS NOT DISTINCT FROM 'paid' AND "region" IS NOT DISTINCT FROM '서울' AND "reservation_required" IS NOT DISTINCT FROM NULL AND "reservation_status" IS NOT DISTINCT FROM 'unknown' AND "source" IS NOT DISTINCT FROM 'external:facility.ticketlink.co.kr' AND "source_event_id" IS NOT DISTINCT FROM '117f6b85d4af9732ab01d135' AND "source_url" IS NOT DISTINCT FROM 'https://facility.ticketlink.co.kr/help/notice/66238' AND "starts_at" IS NOT DISTINCT FROM DATE '2026-12-02' AND "stroller_friendly" IS NOT DISTINCT FROM NULL AND "summary" IS NOT DISTINCT FROM '지정 좌석 없이 공연장 곳곳을 이동하며 아기상어와 비밀 공간을 탐험하는 참여형 뮤지컬입니다. 어린이와 가족의 목소리와 움직임으로 리듬과 멜로디를 완성합니다.' AND "tags" IS NOT DISTINCT FROM ARRAY[]::text[] AND "title" IS NOT DISTINCT FROM '아기상어 쿵짝쿵짝 뮤지컬 in 영등포' AND "venue_detail" IS NOT DISTINCT FROM '타임스퀘어 지하 2층' AND "venue_name" IS NOT DISTINCT FROM '영등포아트스퀘어' AND "visit_notes" IS NOT DISTINCT FROM ARRAY['12개월 미만은 입장할 수 없습니다. 어린이와 성인 모두 1인 1티켓이며 미취학 어린이의 보호자 동반을 권장합니다.', '지정 좌석 없이 이동하는 60분 공연입니다. 어두운 구간과 특수효과가 있어 시각·청각 자극에 민감한 어린이는 유의해 주세요.', '현장 구매는 잔여석이 있을 때 공연 50분 전부터 가능합니다. 원하는 회차의 예약·판매 여부를 확인해 주세요.', '월·화 공연 없음. 수 11:30, 목·금·공휴일 11:30/14:30, 토·일 11:30/14:30/16:30. 12/16·23·30과 12/24·25는 추가 회차가 있어 공식 일자별 시간표를 확인해 주세요.', '1차 예매 안내는 2027-01-31 공연까지이며 전체 공연은 2027-03-28까지입니다.']::text[] AND "visit_policy" IS NOT DISTINCT FROM '{"booking": "capacity_walk_in", "version": 1}'::jsonb)) THEN
    RAISE EXCEPTION 'Conflicting replay row: discovery-117f6b85d4af9732ab01d135';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id <> 'discovery-117f6b85d4af9732ab01d135' AND ((source IS NOT DISTINCT FROM 'external:facility.ticketlink.co.kr' AND source_event_id IS NOT DISTINCT FROM '117f6b85d4af9732ab01d135') OR csv_sequence IS NOT DISTINCT FROM 260)) THEN
    RAISE EXCEPTION 'Insert identity or sequence collision: discovery-117f6b85d4af9732ab01d135';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-1368581bd84639764ed13139' AND NOT ("address" IS NOT DISTINCT FROM '서울특별시 종로구 율곡로3길 4' AND "age_max_months" IS NOT DISTINCT FROM NULL AND "age_min_months" IS NOT DISTINCT FROM NULL AND "category" IS NOT DISTINCT FROM 'exhibition' AND "csv_sequence" IS NOT DISTINCT FROM 261 AND "ends_at" IS NOT DISTINCT FROM DATE '2027-09-19' AND "guardian_required" IS NOT DISTINCT FROM TRUE AND "id" IS NOT DISTINCT FROM 'discovery-1368581bd84639764ed13139' AND "indoor" IS NOT DISTINCT FROM NULL AND "last_checked_at" IS NOT DISTINCT FROM DATE '2026-11-29' AND "locality" IS NOT DISTINCT FROM '종로구' AND "nursing_room" IS NOT DISTINCT FROM NULL AND "parking" IS NOT DISTINCT FROM NULL AND "price_text" IS NOT DISTINCT FROM '무료' AND "price_type" IS NOT DISTINCT FROM 'free' AND "region" IS NOT DISTINCT FROM '서울' AND "reservation_required" IS NOT DISTINCT FROM TRUE AND "reservation_status" IS NOT DISTINCT FROM 'unknown' AND "source" IS NOT DISTINCT FROM 'external:craftmuseum.seoul.go.kr' AND "source_event_id" IS NOT DISTINCT FROM '1368581bd84639764ed13139' AND "source_url" IS NOT DISTINCT FROM 'https://craftmuseum.seoul.go.kr/exhibit/plan/view/199' AND "starts_at" IS NOT DISTINCT FROM DATE '2026-11-03' AND "stroller_friendly" IS NOT DISTINCT FROM NULL AND "summary" IS NOT DISTINCT FROM '소목장세미 작가의 나무공예 가구를 가족·친구와 보고 만지고 움직이며 경험하는 어린이 전시입니다. 나무마다 다른 색과 무늬, 촉감을 온몸으로 살펴봅니다.' AND "tags" IS NOT DISTINCT FROM ARRAY[]::text[] AND "title" IS NOT DISTINCT FROM '《나무의 비밀》 - 소목장세미와 만나는 나무공예' AND "venue_detail" IS NOT DISTINCT FROM '교육동 3층 어린이박물관' AND "venue_name" IS NOT DISTINCT FROM '서울공예박물관 어린이박물관' AND "visit_notes" IS NOT DISTINCT FROM ARRAY['무료이며 어린이박물관 온라인 사전예약 후 교육동 1층에서 예약을 확인합니다. 보호자와 어린이 등 모든 이용자가 예약해야 합니다.', '확인한 2026년 주간 회차는 보호자 동반 연나이 3~9세를 기준으로 하며, 형제자매 동반 예외가 있습니다. 연령은 고정 월령이 아니므로 방문할 회차의 출생연도 기준과 증빙을 확인해 주세요.', '확인한 주간 운영은 화~일 10:00/13:10/14:50/16:30부터 80분입니다. 미래 회차의 운영·잔여석과 2027년 연령 기준은 공식 예약 화면에서 확인해 주세요.', '3층은 보호자와 어린이 모두 양말을 착용해 주세요. 박물관 주차는 장애인 공간만 운영합니다.']::text[] AND "visit_policy" IS NOT DISTINCT FROM '{"booking": "required", "confirmationRequired": ["방문 회차의 연나이·형제자매 예외를 확인해 주세요."], "guardianRequired": true, "version": 1}'::jsonb)) THEN
    RAISE EXCEPTION 'Conflicting replay row: discovery-1368581bd84639764ed13139';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id <> 'discovery-1368581bd84639764ed13139' AND ((source IS NOT DISTINCT FROM 'external:craftmuseum.seoul.go.kr' AND source_event_id IS NOT DISTINCT FROM '1368581bd84639764ed13139') OR csv_sequence IS NOT DISTINCT FROM 261)) THEN
    RAISE EXCEPTION 'Insert identity or sequence collision: discovery-1368581bd84639764ed13139';
  END IF;
END;
$reviewed_patch$;

UPDATE public.events
SET
  "last_checked_at" = DATE '2026-11-29',
  "price_text" = '무료',
  "price_type" = 'free',
  "summary" = '아기 매머드 디마의 흔적을 따라 빙하기의 환경과 생태를 살펴보는 어린이 특별전입니다. 탐험 활동지의 미션을 풀고, 상아 만져보기·매머드 뼈 연주하기·디마 엽서 꾸미기를 경험할 수 있습니다.',
  "visit_notes" = ARRAY['특별전 별도 예약은 없지만 상설전시 입장 조건이 적용됩니다. 주말·공휴일은 회차별 사전예약 또는 현장접수이며 사전예약을 권장합니다.', '화~금 09:00~18:00, 주말·공휴일 09:30~17:30. 매주 월요일 휴관합니다.', '장소는 올림픽로 424 서울백제어린이박물관입니다. 한성백제박물관 본관과 구분해 주세요.']::text[],
  "visit_policy" = '{"booking": "separate_admission", "version": 1}'::jsonb,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND ("last_checked_at" IS DISTINCT FROM DATE '2026-11-29' OR "price_text" IS DISTINCT FROM '무료' OR "price_type" IS DISTINCT FROM 'free' OR "summary" IS DISTINCT FROM '아기 매머드 디마의 흔적을 따라 빙하기의 환경과 생태를 살펴보는 어린이 특별전입니다. 탐험 활동지의 미션을 풀고, 상아 만져보기·매머드 뼈 연주하기·디마 엽서 꾸미기를 경험할 수 있습니다.' OR "visit_notes" IS DISTINCT FROM ARRAY['특별전 별도 예약은 없지만 상설전시 입장 조건이 적용됩니다. 주말·공휴일은 회차별 사전예약 또는 현장접수이며 사전예약을 권장합니다.', '화~금 09:00~18:00, 주말·공휴일 09:30~17:30. 매주 월요일 휴관합니다.', '장소는 올림픽로 424 서울백제어린이박물관입니다. 한성백제박물관 본관과 구분해 주세요.']::text[] OR "visit_policy" IS DISTINCT FROM '{"booking": "separate_admission", "version": 1}'::jsonb);

UPDATE public.events
SET
  "last_checked_at" = DATE '2026-11-29',
  "price_text" = '개인: 36개월 이상 어린이·성인 4,000원; 36개월 미만 어린이 무료(증빙 필요). 단체: 36개월 이상 어린이 20명 이상 1인 3,000원. 별도 무료입장 대상은 공식 안내 확인.',
  "visit_notes" = ARRAY['36개월은 요금 구분이며 입장 최저 연령이 아닙니다. 무료 대상은 증빙서류를 지참해 주세요.', '개인 관람은 온라인 사전예약을 권장하며 혼잡하면 입장이 어려울 수 있습니다. 단체는 온라인 예약이 필수입니다.', '36개월 미만 영유아 2명당 보호자 1명이 필요하며, 10세 이하 어린이는 보호자와 동행해야 합니다. 어린이를 동반하지 않은 성인·청소년은 관람이 제한됩니다.', '10:00~18:00, 입장 마감 17:00. 매주 월요일·1월 1일·설/추석 연휴·보수 기간 휴관합니다.']::text[],
  "visit_policy" = '{"booking": "recommended", "guardianRequired": true, "version": 1}'::jsonb,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-7c152da04a57' AND ("last_checked_at" IS DISTINCT FROM DATE '2026-11-29' OR "price_text" IS DISTINCT FROM '개인: 36개월 이상 어린이·성인 4,000원; 36개월 미만 어린이 무료(증빙 필요). 단체: 36개월 이상 어린이 20명 이상 1인 3,000원. 별도 무료입장 대상은 공식 안내 확인.' OR "visit_notes" IS DISTINCT FROM ARRAY['36개월은 요금 구분이며 입장 최저 연령이 아닙니다. 무료 대상은 증빙서류를 지참해 주세요.', '개인 관람은 온라인 사전예약을 권장하며 혼잡하면 입장이 어려울 수 있습니다. 단체는 온라인 예약이 필수입니다.', '36개월 미만 영유아 2명당 보호자 1명이 필요하며, 10세 이하 어린이는 보호자와 동행해야 합니다. 어린이를 동반하지 않은 성인·청소년은 관람이 제한됩니다.', '10:00~18:00, 입장 마감 17:00. 매주 월요일·1월 1일·설/추석 연휴·보수 기간 휴관합니다.']::text[] OR "visit_policy" IS DISTINCT FROM '{"booking": "recommended", "guardianRequired": true, "version": 1}'::jsonb);

UPDATE public.events
SET
  "age_min_months" = NULL,
  "last_checked_at" = DATE '2026-11-29',
  "price_text" = 'R석 80,000원 / S석 60,000원',
  "summary" = '크리스마스 이브에 과거·현재·미래를 마주한 스크루지가 회복과 용서, 연대의 의미를 깨닫는 이야기입니다. 찰스 디킨스의 소설을 바탕으로 한 가족뮤지컬입니다.',
  "visit_notes" = ARRAY['2021년 포함 이전 출생자만 관람할 수 있으며 출생연도 증빙이 필요합니다. 이후 출생자는 보호자나 티켓이 있어도 입장할 수 없습니다.', '공연장은 세종문화회관 세종M씨어터입니다. 대극장이나 오디션 장소와 구분해 주세요.', '공연시간은 100분이며 일자별 회차가 다릅니다. 현재 잔여석은 예매처에서 확인해 주세요. 객석 2층으로 올라가는 엘리베이터는 없습니다.']::text[],
  "visit_policy" = '{"admission": {"birthYearMax": 2021}, "version": 1}'::jsonb,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-ecb08e737059b0e653dab24e' AND ("age_min_months" IS DISTINCT FROM NULL OR "last_checked_at" IS DISTINCT FROM DATE '2026-11-29' OR "price_text" IS DISTINCT FROM 'R석 80,000원 / S석 60,000원' OR "summary" IS DISTINCT FROM '크리스마스 이브에 과거·현재·미래를 마주한 스크루지가 회복과 용서, 연대의 의미를 깨닫는 이야기입니다. 찰스 디킨스의 소설을 바탕으로 한 가족뮤지컬입니다.' OR "visit_notes" IS DISTINCT FROM ARRAY['2021년 포함 이전 출생자만 관람할 수 있으며 출생연도 증빙이 필요합니다. 이후 출생자는 보호자나 티켓이 있어도 입장할 수 없습니다.', '공연장은 세종문화회관 세종M씨어터입니다. 대극장이나 오디션 장소와 구분해 주세요.', '공연시간은 100분이며 일자별 회차가 다릅니다. 현재 잔여석은 예매처에서 확인해 주세요. 객석 2층으로 올라가는 엘리베이터는 없습니다.']::text[] OR "visit_policy" IS DISTINCT FROM '{"admission": {"birthYearMax": 2021}, "version": 1}'::jsonb);

UPDATE public.events
SET
  "age_max_months" = NULL,
  "age_min_months" = NULL,
  "last_checked_at" = DATE '2026-11-29',
  "reservation_required" = NULL,
  "source_url" = 'https://swr.or.kr/museum/cpage/contents/C0002.do?menu_cd=C0002',
  "summary" = '서울시 하수처리과정을 전시로 배우는 서울물재생체험관 관람입니다.',
  "tags" = ARRAY['무료', '보호자동반', '실내']::text[],
  "visit_notes" = ARRAY['일반 관람 안내입니다. 초등 5학년 이상 단체를 위한 물재생센터 현장 견학과는 별도 프로그램입니다.', '무료이며 어린이는 성인 보호자와 함께 입장해야 합니다. 예약 잔여인원에 한해 현장 선착순 입장이 가능하므로 예약을 권장합니다.', '화~일 10:00~12:00/12:30~14:30/15:00~17:00. 매주 월요일·법정공휴일·지정일 휴관합니다.', '공식 숫자 연령 제한이나 영아 특화 여부는 확인되지 않았습니다.']::text[],
  "visit_policy" = '{"booking": "capacity_walk_in", "confirmationRequired": ["아이의 전시 이용 적합성을 공식 안내에서 확인해 주세요."], "guardianRequired": true, "version": 1}'::jsonb,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-8f6e028cdf48' AND ("age_max_months" IS DISTINCT FROM NULL OR "age_min_months" IS DISTINCT FROM NULL OR "last_checked_at" IS DISTINCT FROM DATE '2026-11-29' OR "reservation_required" IS DISTINCT FROM NULL OR "source_url" IS DISTINCT FROM 'https://swr.or.kr/museum/cpage/contents/C0002.do?menu_cd=C0002' OR "summary" IS DISTINCT FROM '서울시 하수처리과정을 전시로 배우는 서울물재생체험관 관람입니다.' OR "tags" IS DISTINCT FROM ARRAY['무료', '보호자동반', '실내']::text[] OR "visit_notes" IS DISTINCT FROM ARRAY['일반 관람 안내입니다. 초등 5학년 이상 단체를 위한 물재생센터 현장 견학과는 별도 프로그램입니다.', '무료이며 어린이는 성인 보호자와 함께 입장해야 합니다. 예약 잔여인원에 한해 현장 선착순 입장이 가능하므로 예약을 권장합니다.', '화~일 10:00~12:00/12:30~14:30/15:00~17:00. 매주 월요일·법정공휴일·지정일 휴관합니다.', '공식 숫자 연령 제한이나 영아 특화 여부는 확인되지 않았습니다.']::text[] OR "visit_policy" IS DISTINCT FROM '{"booking": "capacity_walk_in", "confirmationRequired": ["아이의 전시 이용 적합성을 공식 안내에서 확인해 주세요."], "guardianRequired": true, "version": 1}'::jsonb);

UPDATE public.events
SET
  "age_max_months" = NULL,
  "age_min_months" = NULL,
  "last_checked_at" = DATE '2026-11-29',
  "tags" = ARRAY['무료', '보호자동반', '실내', '예약필요']::text[],
  "visit_notes" = ARRAY['전시실은 5~9세를 주 대상으로 구성했지만 입장 연령 제한은 아닙니다. 5세 미만은 보호자의 각별한 주의가 필요합니다.', '무료 온라인 회차 예약제입니다. 36개월 미만 유아도 예약해야 하며 현장 발권은 불가능합니다. 다자녀 가족의 비예약 동반 예외는 공식 증빙 조건을 확인해 주세요.', '어린이는 성인 보호자와 함께 입장해야 합니다. 어린이를 동반하지 않은 관람객의 입장도 제한됩니다.', '09:30~17:20, 하루 5회·각 80분입니다. 2026-12-07은 휴실합니다. 2026-12-15부터 미입장 예약 자동취소 기준이 회차 시작 30분 후에서 20분 후로 바뀝니다.']::text[],
  "visit_policy" = '{"booking": "required", "closedDates": ["2026-12-07"], "guardianRequired": true, "targetAgeYears": {"max": 9, "min": 5}, "version": 1}'::jsonb,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-0563099e15b4' AND ("age_max_months" IS DISTINCT FROM NULL OR "age_min_months" IS DISTINCT FROM NULL OR "last_checked_at" IS DISTINCT FROM DATE '2026-11-29' OR "tags" IS DISTINCT FROM ARRAY['무료', '보호자동반', '실내', '예약필요']::text[] OR "visit_notes" IS DISTINCT FROM ARRAY['전시실은 5~9세를 주 대상으로 구성했지만 입장 연령 제한은 아닙니다. 5세 미만은 보호자의 각별한 주의가 필요합니다.', '무료 온라인 회차 예약제입니다. 36개월 미만 유아도 예약해야 하며 현장 발권은 불가능합니다. 다자녀 가족의 비예약 동반 예외는 공식 증빙 조건을 확인해 주세요.', '어린이는 성인 보호자와 함께 입장해야 합니다. 어린이를 동반하지 않은 관람객의 입장도 제한됩니다.', '09:30~17:20, 하루 5회·각 80분입니다. 2026-12-07은 휴실합니다. 2026-12-15부터 미입장 예약 자동취소 기준이 회차 시작 30분 후에서 20분 후로 바뀝니다.']::text[] OR "visit_policy" IS DISTINCT FROM '{"booking": "required", "closedDates": ["2026-12-07"], "guardianRequired": true, "targetAgeYears": {"max": 9, "min": 5}, "version": 1}'::jsonb);

INSERT INTO public.events ("address", "age_max_months", "age_min_months", "category", "csv_sequence", "ends_at", "guardian_required", "id", "indoor", "last_checked_at", "locality", "nursing_room", "parking", "price_text", "price_type", "region", "reservation_required", "reservation_status", "source", "source_event_id", "source_url", "starts_at", "stroller_friendly", "summary", "tags", "title", "venue_detail", "venue_name", "visit_notes", "visit_policy", publication_status, updated_at)
VALUES ('서울특별시 영등포구 영중로 15', NULL, 12, 'performance', 260, DATE '2027-03-28', NULL, 'discovery-117f6b85d4af9732ab01d135', NULL, DATE '2026-11-29', '영등포구', NULL, NULL, '전석 80,000원', 'paid', '서울', NULL, 'unknown', 'external:facility.ticketlink.co.kr', '117f6b85d4af9732ab01d135', 'https://facility.ticketlink.co.kr/help/notice/66238', DATE '2026-12-02', NULL, '지정 좌석 없이 공연장 곳곳을 이동하며 아기상어와 비밀 공간을 탐험하는 참여형 뮤지컬입니다. 어린이와 가족의 목소리와 움직임으로 리듬과 멜로디를 완성합니다.', ARRAY[]::text[], '아기상어 쿵짝쿵짝 뮤지컬 in 영등포', '타임스퀘어 지하 2층', '영등포아트스퀘어', ARRAY['12개월 미만은 입장할 수 없습니다. 어린이와 성인 모두 1인 1티켓이며 미취학 어린이의 보호자 동반을 권장합니다.', '지정 좌석 없이 이동하는 60분 공연입니다. 어두운 구간과 특수효과가 있어 시각·청각 자극에 민감한 어린이는 유의해 주세요.', '현장 구매는 잔여석이 있을 때 공연 50분 전부터 가능합니다. 원하는 회차의 예약·판매 여부를 확인해 주세요.', '월·화 공연 없음. 수 11:30, 목·금·공휴일 11:30/14:30, 토·일 11:30/14:30/16:30. 12/16·23·30과 12/24·25는 추가 회차가 있어 공식 일자별 시간표를 확인해 주세요.', '1차 예매 안내는 2027-01-31 공연까지이며 전체 공연은 2027-03-28까지입니다.']::text[], '{"booking": "capacity_walk_in", "version": 1}'::jsonb, 'draft', CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.events ("address", "age_max_months", "age_min_months", "category", "csv_sequence", "ends_at", "guardian_required", "id", "indoor", "last_checked_at", "locality", "nursing_room", "parking", "price_text", "price_type", "region", "reservation_required", "reservation_status", "source", "source_event_id", "source_url", "starts_at", "stroller_friendly", "summary", "tags", "title", "venue_detail", "venue_name", "visit_notes", "visit_policy", publication_status, updated_at)
VALUES ('서울특별시 종로구 율곡로3길 4', NULL, NULL, 'exhibition', 261, DATE '2027-09-19', TRUE, 'discovery-1368581bd84639764ed13139', NULL, DATE '2026-11-29', '종로구', NULL, NULL, '무료', 'free', '서울', TRUE, 'unknown', 'external:craftmuseum.seoul.go.kr', '1368581bd84639764ed13139', 'https://craftmuseum.seoul.go.kr/exhibit/plan/view/199', DATE '2026-11-03', NULL, '소목장세미 작가의 나무공예 가구를 가족·친구와 보고 만지고 움직이며 경험하는 어린이 전시입니다. 나무마다 다른 색과 무늬, 촉감을 온몸으로 살펴봅니다.', ARRAY[]::text[], '《나무의 비밀》 - 소목장세미와 만나는 나무공예', '교육동 3층 어린이박물관', '서울공예박물관 어린이박물관', ARRAY['무료이며 어린이박물관 온라인 사전예약 후 교육동 1층에서 예약을 확인합니다. 보호자와 어린이 등 모든 이용자가 예약해야 합니다.', '확인한 2026년 주간 회차는 보호자 동반 연나이 3~9세를 기준으로 하며, 형제자매 동반 예외가 있습니다. 연령은 고정 월령이 아니므로 방문할 회차의 출생연도 기준과 증빙을 확인해 주세요.', '확인한 주간 운영은 화~일 10:00/13:10/14:50/16:30부터 80분입니다. 미래 회차의 운영·잔여석과 2027년 연령 기준은 공식 예약 화면에서 확인해 주세요.', '3층은 보호자와 어린이 모두 양말을 착용해 주세요. 박물관 주차는 장애인 공간만 운영합니다.']::text[], '{"booking": "required", "confirmationRequired": ["방문 회차의 연나이·형제자매 예외를 확인해 주세요."], "guardianRequired": true, "version": 1}'::jsonb, 'draft', CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

COMMIT;
