-- PR #11 venue details. Apply existing migrations and the preceding PR #11 SQL files first.
-- Requires visit_notes. Do not replay prior SQL.
-- Baseline catalog commit: 60e19968fab489be3f4c7596f995fc5a842b687a
-- Abort the entire transaction on a missing identity or unexpected edited value.
-- Already-applied values are accepted; exact replay does not refresh timestamps.
BEGIN;

LOCK TABLE public.events IN SHARE ROW EXCLUSIVE MODE;

DO $reviewed_patch$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-05fc74a3d5c243dbc0718be7' AND "source" IS NOT DISTINCT FROM 'external:www.sejongpac.or.kr' AND "source_event_id" IS NOT DISTINCT FROM '05fc74a3d5c243dbc0718be7' AND "csv_sequence" IS NOT DISTINCT FROM 252) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-05fc74a3d5c243dbc0718be7';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-05fc74a3d5c243dbc0718be7' AND NOT ("indoor" IS NOT DISTINCT FROM NULL OR "indoor" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-05fc74a3d5c243dbc0718be7:indoor';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-05fc74a3d5c243dbc0718be7' AND NOT ("nursing_room" IS NOT DISTINCT FROM NULL OR "nursing_room" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-05fc74a3d5c243dbc0718be7:nursing_room';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-05fc74a3d5c243dbc0718be7' AND NOT ("parking" IS NOT DISTINCT FROM NULL OR "parking" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-05fc74a3d5c243dbc0718be7:parking';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-05fc74a3d5c243dbc0718be7' AND NOT ("stroller_friendly" IS NOT DISTINCT FROM NULL OR "stroller_friendly" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-05fc74a3d5c243dbc0718be7:stroller_friendly';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-05fc74a3d5c243dbc0718be7' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.']::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.', '세종문화회관은 단차 없는 출입 동선과 엘리베이터가 있으며 유아차 대여가 가능합니다. 수유실은 중앙계단 2층 아이들세상 인근입니다.', '세종로 공영주차장을 이용할 수 있고 공연 관객은 주차 할인 대상입니다. 주차장이 혼잡할 수 있습니다.', '객석은 공연 30분 전부터 입장 가능하며 10분 전까지 입장을 권장합니다. 세종문화회관 예매 취소·변경은 관람 전날 17시까지이며, 당일 취소·변경·환불은 불가합니다.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-05fc74a3d5c243dbc0718be7:visit_notes';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-83f1620860592cbe1c4cdeb5' AND "source" IS NOT DISTINCT FROM 'external:www.jfac.or.kr' AND "source_event_id" IS NOT DISTINCT FROM '83f1620860592cbe1c4cdeb5' AND "csv_sequence" IS NOT DISTINCT FROM 256) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-83f1620860592cbe1c4cdeb5';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-83f1620860592cbe1c4cdeb5' AND NOT ("indoor" IS NOT DISTINCT FROM NULL OR "indoor" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-83f1620860592cbe1c4cdeb5:indoor';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-83f1620860592cbe1c4cdeb5' AND NOT ("nursing_room" IS NOT DISTINCT FROM NULL OR "nursing_room" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-83f1620860592cbe1c4cdeb5:nursing_room';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-83f1620860592cbe1c4cdeb5' AND NOT ("parking" IS NOT DISTINCT FROM NULL OR "parking" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-83f1620860592cbe1c4cdeb5:parking';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-83f1620860592cbe1c4cdeb5' AND NOT ("reservation_required" IS NOT DISTINCT FROM NULL OR "reservation_required" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-83f1620860592cbe1c4cdeb5:reservation_required';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-83f1620860592cbe1c4cdeb5' AND NOT ("stroller_friendly" IS NOT DISTINCT FROM NULL OR "stroller_friendly" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-83f1620860592cbe1c4cdeb5:stroller_friendly';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-83f1620860592cbe1c4cdeb5' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['사전 예매가 필요합니다. 국민생활관 지하 1층 주차장은 공연 관람객 무료 정산이 가능하나 공간이 협소합니다.', '유아차는 1층 경사로로 진입해 지하 1층 로비 티켓부스 주변에 보관할 수 있습니다. 수유실과 기저귀 교환대는 지하 1층 어린이 화장실 옆에 있습니다.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-83f1620860592cbe1c4cdeb5:visit_notes';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-74eb611ab04986b6f376f9cc' AND "source" IS NOT DISTINCT FROM 'external:www.sejongpac.or.kr' AND "source_event_id" IS NOT DISTINCT FROM '74eb611ab04986b6f376f9cc' AND "csv_sequence" IS NOT DISTINCT FROM 257) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-74eb611ab04986b6f376f9cc';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-74eb611ab04986b6f376f9cc' AND NOT ("indoor" IS NOT DISTINCT FROM NULL OR "indoor" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-74eb611ab04986b6f376f9cc:indoor';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-74eb611ab04986b6f376f9cc' AND NOT ("nursing_room" IS NOT DISTINCT FROM NULL OR "nursing_room" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-74eb611ab04986b6f376f9cc:nursing_room';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-74eb611ab04986b6f376f9cc' AND NOT ("parking" IS NOT DISTINCT FROM NULL OR "parking" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-74eb611ab04986b6f376f9cc:parking';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-74eb611ab04986b6f376f9cc' AND NOT ("stroller_friendly" IS NOT DISTINCT FROM NULL OR "stroller_friendly" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-74eb611ab04986b6f376f9cc:stroller_friendly';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-74eb611ab04986b6f376f9cc' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.']::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.', '세종문화회관은 단차 없는 출입 동선과 엘리베이터가 있으며 유아차 대여가 가능합니다. 수유실은 중앙계단 2층 아이들세상 인근입니다.', '세종로 공영주차장을 이용할 수 있고 공연 관객은 주차 할인 대상입니다. 주차장이 혼잡할 수 있습니다.', '공연 시작 후에는 안내원 안내에 따라 입장합니다. 세종문화회관 예매 취소·변경 및 환불 조건은 이 공연의 공식 예매 안내를 확인해 주세요.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-74eb611ab04986b6f376f9cc:visit_notes';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-culture-bdb26fa2d83e' AND "source" IS NOT DISTINCT FROM 'seoul_culture' AND "source_event_id" IS NOT DISTINCT FROM '160290' AND "csv_sequence" IS NOT DISTINCT FROM 258) THEN
    RAISE EXCEPTION 'Missing or changed event identity: seoul-culture-bdb26fa2d83e';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-culture-bdb26fa2d83e' AND NOT ("indoor" IS NOT DISTINCT FROM NULL OR "indoor" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-culture-bdb26fa2d83e:indoor';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-culture-bdb26fa2d83e' AND NOT ("nursing_room" IS NOT DISTINCT FROM NULL OR "nursing_room" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-culture-bdb26fa2d83e:nursing_room';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-culture-bdb26fa2d83e' AND NOT ("parking" IS NOT DISTINCT FROM NULL OR "parking" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-culture-bdb26fa2d83e:parking';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-culture-bdb26fa2d83e' AND NOT ("stroller_friendly" IS NOT DISTINCT FROM NULL OR "stroller_friendly" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-culture-bdb26fa2d83e:stroller_friendly';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-culture-bdb26fa2d83e' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['공연 장소는 중랑구립정보도서관 4층 강당입니다. 유아차는 단차 없는 출입구와 엘리베이터로 이동할 수 있으며, 대여 없이 직접 지참해야 합니다.', '수유실은 1층 유아자료실에 있습니다. 도서관 공식 안내상 주차는 휴관일을 제외하고 무료입니다.', '도서관 어린이자료실 일반 운영은 평일 09:00~18:00, 주말 09:00~17:00입니다. 매월 둘째·넷째 월요일, 일요일을 제외한 법정공휴일 및 5월 1일은 휴관합니다. 공연 시간과는 별도입니다.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-culture-bdb26fa2d83e:visit_notes';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6' AND "source" IS NOT DISTINCT FROM 'external:www.museum.go.kr' AND "source_event_id" IS NOT DISTINCT FROM 'd0a7e6aa008acd1e018bafb6' AND "csv_sequence" IS NOT DISTINCT FROM 259) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-d0a7e6aa008acd1e018bafb6';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6' AND NOT ("indoor" IS NOT DISTINCT FROM NULL OR "indoor" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-d0a7e6aa008acd1e018bafb6:indoor';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6' AND NOT ("nursing_room" IS NOT DISTINCT FROM NULL OR "nursing_room" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-d0a7e6aa008acd1e018bafb6:nursing_room';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6' AND NOT ("parking" IS NOT DISTINCT FROM NULL OR "parking" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-d0a7e6aa008acd1e018bafb6:parking';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6' AND NOT ("stroller_friendly" IS NOT DISTINCT FROM NULL OR "stroller_friendly" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-d0a7e6aa008acd1e018bafb6:stroller_friendly';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['어린이박물관은 09:30~17:20, 80분씩 5회차로 운영하며 무료 온라인 예약제입니다. 1월 1일·설날·추석 및 지정일은 휴관합니다.', '전시실은 5~9세가 주 대상이며 입장 제한은 아닙니다. 5세 미만 동반 시 각별히 주의해 주세요. 36개월 이하 기준은 별도 데굴데굴놀이터에 적용됩니다.', '어린이박물관에 유아차 보관소가 있으며, 수유실은 본관 상설전시실 1층 기념품점 맞은편에 있습니다. 국립중앙박물관 유료 주차장을 이용할 수 있습니다.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-d0a7e6aa008acd1e018bafb6:visit_notes';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND "source" IS NOT DISTINCT FROM 'external:facility.ticketlink.co.kr' AND "source_event_id" IS NOT DISTINCT FROM '117f6b85d4af9732ab01d135' AND "csv_sequence" IS NOT DISTINCT FROM 260) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-117f6b85d4af9732ab01d135';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND NOT ("indoor" IS NOT DISTINCT FROM NULL OR "indoor" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-117f6b85d4af9732ab01d135:indoor';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND NOT ("parking" IS NOT DISTINCT FROM NULL OR "parking" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-117f6b85d4af9732ab01d135:parking';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND NOT ("reservation_required" IS NOT DISTINCT FROM NULL OR "reservation_required" IS NOT DISTINCT FROM FALSE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-117f6b85d4af9732ab01d135:reservation_required';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND NOT ("stroller_friendly" IS NOT DISTINCT FROM NULL OR "stroller_friendly" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-117f6b85d4af9732ab01d135:stroller_friendly';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY['12개월 미만은 입장할 수 없습니다. 어린이와 성인 모두 1인 1티켓이며 미취학 어린이의 보호자 동반을 권장합니다.', '지정 좌석 없이 이동하는 60분 공연입니다. 어두운 구간과 특수효과가 있어 시각·청각 자극에 민감한 어린이는 유의해 주세요.', '현장 구매는 잔여석이 있을 때 공연 50분 전부터 가능합니다. 원하는 회차의 예약·판매 여부를 확인해 주세요.', '월·화 공연 없음. 수 11:30, 목·금·공휴일 11:30/14:30, 토·일 11:30/14:30/16:30. 12/16·23·30과 12/24·25는 추가 회차가 있어 공식 일자별 시간표를 확인해 주세요.', '1차 예매 안내는 2027-01-31 공연까지이며 전체 공연은 2027-03-28까지입니다.']::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['12개월 미만은 입장할 수 없습니다. 어린이와 성인 모두 1인 1티켓이며 미취학 어린이의 보호자 동반을 권장합니다.', '지정 좌석 없이 이동하는 60분 공연입니다. 어두운 구간과 특수효과가 있어 시각·청각 자극에 민감한 어린이는 유의해 주세요.', '현장 구매는 잔여석이 있을 때 공연 50분 전부터 가능합니다. 원하는 회차의 예약·판매 여부를 확인해 주세요.', '월·화 공연 없음. 수 11:30, 목·금·공휴일 11:30/14:30, 토·일 11:30/14:30/16:30. 12/16·23·30과 12/24·25는 추가 회차가 있어 공식 일자별 시간표를 확인해 주세요.', '1차 예매 안내는 2027-01-31 공연까지이며 전체 공연은 2027-03-28까지입니다.', '사전 예매를 권장합니다. 영등포아트스퀘어 시설은 유아차 반입이 가능하나 공연 동선 안의 반입은 현장에 확인해 주세요. 자체 주차장은 없고 타임스퀘어 또는 인근 공영주차장을 이용할 수 있습니다.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-117f6b85d4af9732ab01d135:visit_notes';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-1368581bd84639764ed13139' AND "source" IS NOT DISTINCT FROM 'external:craftmuseum.seoul.go.kr' AND "source_event_id" IS NOT DISTINCT FROM '1368581bd84639764ed13139' AND "csv_sequence" IS NOT DISTINCT FROM 261) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-1368581bd84639764ed13139';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-1368581bd84639764ed13139' AND NOT ("indoor" IS NOT DISTINCT FROM NULL OR "indoor" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-1368581bd84639764ed13139:indoor';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-1368581bd84639764ed13139' AND NOT ("parking" IS NOT DISTINCT FROM NULL OR "parking" IS NOT DISTINCT FROM FALSE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-1368581bd84639764ed13139:parking';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-1368581bd84639764ed13139' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY['무료이며 어린이박물관 온라인 사전예약 후 교육동 1층에서 예약을 확인합니다. 보호자와 어린이 등 모든 이용자가 예약해야 합니다.', '확인한 2026년 주간 회차는 보호자 동반 연나이 3~9세를 기준으로 하며, 형제자매 동반 예외가 있습니다. 연령은 고정 월령이 아니므로 방문할 회차의 출생연도 기준과 증빙을 확인해 주세요.', '확인한 주간 운영은 화~일 10:00/13:10/14:50/16:30부터 80분입니다. 미래 회차의 운영·잔여석과 2027년 연령 기준은 공식 예약 화면에서 확인해 주세요.', '3층은 보호자와 어린이 모두 양말을 착용해 주세요. 박물관 주차는 장애인 공간만 운영합니다.']::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['무료이며 어린이박물관 온라인 사전예약 후 교육동 1층에서 예약을 확인합니다. 보호자와 어린이 등 모든 이용자가 예약해야 합니다.', '확인한 2026년 주간 회차는 보호자 동반 연나이 3~9세를 기준으로 하며, 형제자매 동반 예외가 있습니다. 연령은 고정 월령이 아니므로 방문할 회차의 출생연도 기준과 증빙을 확인해 주세요.', '확인한 주간 운영은 화~일 10:00/13:10/14:50/16:30부터 80분입니다. 미래 회차의 운영·잔여석과 2027년 연령 기준은 공식 예약 화면에서 확인해 주세요.', '3층은 보호자와 어린이 모두 양말을 착용해 주세요. 박물관 주차는 장애인 공간만 운영합니다.', '서울공예박물관 어린이박물관은 화~일 10:00~17:50에 운영하며 월요일·1월 1일·지정일은 휴관합니다. 일반 차량은 외부 주차장을 이용해 주세요. 관람 대상은 어린이박물관 공식 안내와 방문 회차의 예약 조건을 함께 확인해 주세요.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-1368581bd84639764ed13139:visit_notes';
  END IF;
END;
$reviewed_patch$;

UPDATE public.events
SET
  "indoor" = TRUE,
  "nursing_room" = TRUE,
  "parking" = TRUE,
  "stroller_friendly" = TRUE,
  "visit_notes" = ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.', '세종문화회관은 단차 없는 출입 동선과 엘리베이터가 있으며 유아차 대여가 가능합니다. 수유실은 중앙계단 2층 아이들세상 인근입니다.', '세종로 공영주차장을 이용할 수 있고 공연 관객은 주차 할인 대상입니다. 주차장이 혼잡할 수 있습니다.', '객석은 공연 30분 전부터 입장 가능하며 10분 전까지 입장을 권장합니다. 세종문화회관 예매 취소·변경은 관람 전날 17시까지이며, 당일 취소·변경·환불은 불가합니다.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-05fc74a3d5c243dbc0718be7' AND ("indoor" IS DISTINCT FROM TRUE OR "nursing_room" IS DISTINCT FROM TRUE OR "parking" IS DISTINCT FROM TRUE OR "stroller_friendly" IS DISTINCT FROM TRUE OR "visit_notes" IS DISTINCT FROM ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.', '세종문화회관은 단차 없는 출입 동선과 엘리베이터가 있으며 유아차 대여가 가능합니다. 수유실은 중앙계단 2층 아이들세상 인근입니다.', '세종로 공영주차장을 이용할 수 있고 공연 관객은 주차 할인 대상입니다. 주차장이 혼잡할 수 있습니다.', '객석은 공연 30분 전부터 입장 가능하며 10분 전까지 입장을 권장합니다. 세종문화회관 예매 취소·변경은 관람 전날 17시까지이며, 당일 취소·변경·환불은 불가합니다.']::text[]);

UPDATE public.events
SET
  "indoor" = TRUE,
  "nursing_room" = TRUE,
  "parking" = TRUE,
  "reservation_required" = TRUE,
  "stroller_friendly" = TRUE,
  "visit_notes" = ARRAY['사전 예매가 필요합니다. 국민생활관 지하 1층 주차장은 공연 관람객 무료 정산이 가능하나 공간이 협소합니다.', '유아차는 1층 경사로로 진입해 지하 1층 로비 티켓부스 주변에 보관할 수 있습니다. 수유실과 기저귀 교환대는 지하 1층 어린이 화장실 옆에 있습니다.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-83f1620860592cbe1c4cdeb5' AND ("indoor" IS DISTINCT FROM TRUE OR "nursing_room" IS DISTINCT FROM TRUE OR "parking" IS DISTINCT FROM TRUE OR "reservation_required" IS DISTINCT FROM TRUE OR "stroller_friendly" IS DISTINCT FROM TRUE OR "visit_notes" IS DISTINCT FROM ARRAY['사전 예매가 필요합니다. 국민생활관 지하 1층 주차장은 공연 관람객 무료 정산이 가능하나 공간이 협소합니다.', '유아차는 1층 경사로로 진입해 지하 1층 로비 티켓부스 주변에 보관할 수 있습니다. 수유실과 기저귀 교환대는 지하 1층 어린이 화장실 옆에 있습니다.']::text[]);

UPDATE public.events
SET
  "indoor" = TRUE,
  "nursing_room" = TRUE,
  "parking" = TRUE,
  "stroller_friendly" = TRUE,
  "visit_notes" = ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.', '세종문화회관은 단차 없는 출입 동선과 엘리베이터가 있으며 유아차 대여가 가능합니다. 수유실은 중앙계단 2층 아이들세상 인근입니다.', '세종로 공영주차장을 이용할 수 있고 공연 관객은 주차 할인 대상입니다. 주차장이 혼잡할 수 있습니다.', '공연 시작 후에는 안내원 안내에 따라 입장합니다. 세종문화회관 예매 취소·변경 및 환불 조건은 이 공연의 공식 예매 안내를 확인해 주세요.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-74eb611ab04986b6f376f9cc' AND ("indoor" IS DISTINCT FROM TRUE OR "nursing_room" IS DISTINCT FROM TRUE OR "parking" IS DISTINCT FROM TRUE OR "stroller_friendly" IS DISTINCT FROM TRUE OR "visit_notes" IS DISTINCT FROM ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.', '세종문화회관은 단차 없는 출입 동선과 엘리베이터가 있으며 유아차 대여가 가능합니다. 수유실은 중앙계단 2층 아이들세상 인근입니다.', '세종로 공영주차장을 이용할 수 있고 공연 관객은 주차 할인 대상입니다. 주차장이 혼잡할 수 있습니다.', '공연 시작 후에는 안내원 안내에 따라 입장합니다. 세종문화회관 예매 취소·변경 및 환불 조건은 이 공연의 공식 예매 안내를 확인해 주세요.']::text[]);

UPDATE public.events
SET
  "indoor" = TRUE,
  "nursing_room" = TRUE,
  "parking" = TRUE,
  "stroller_friendly" = TRUE,
  "visit_notes" = ARRAY['공연 장소는 중랑구립정보도서관 4층 강당입니다. 유아차는 단차 없는 출입구와 엘리베이터로 이동할 수 있으며, 대여 없이 직접 지참해야 합니다.', '수유실은 1층 유아자료실에 있습니다. 도서관 공식 안내상 주차는 휴관일을 제외하고 무료입니다.', '도서관 어린이자료실 일반 운영은 평일 09:00~18:00, 주말 09:00~17:00입니다. 매월 둘째·넷째 월요일, 일요일을 제외한 법정공휴일 및 5월 1일은 휴관합니다. 공연 시간과는 별도입니다.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-culture-bdb26fa2d83e' AND ("indoor" IS DISTINCT FROM TRUE OR "nursing_room" IS DISTINCT FROM TRUE OR "parking" IS DISTINCT FROM TRUE OR "stroller_friendly" IS DISTINCT FROM TRUE OR "visit_notes" IS DISTINCT FROM ARRAY['공연 장소는 중랑구립정보도서관 4층 강당입니다. 유아차는 단차 없는 출입구와 엘리베이터로 이동할 수 있으며, 대여 없이 직접 지참해야 합니다.', '수유실은 1층 유아자료실에 있습니다. 도서관 공식 안내상 주차는 휴관일을 제외하고 무료입니다.', '도서관 어린이자료실 일반 운영은 평일 09:00~18:00, 주말 09:00~17:00입니다. 매월 둘째·넷째 월요일, 일요일을 제외한 법정공휴일 및 5월 1일은 휴관합니다. 공연 시간과는 별도입니다.']::text[]);

UPDATE public.events
SET
  "indoor" = TRUE,
  "nursing_room" = TRUE,
  "parking" = TRUE,
  "stroller_friendly" = TRUE,
  "visit_notes" = ARRAY['어린이박물관은 09:30~17:20, 80분씩 5회차로 운영하며 무료 온라인 예약제입니다. 1월 1일·설날·추석 및 지정일은 휴관합니다.', '전시실은 5~9세가 주 대상이며 입장 제한은 아닙니다. 5세 미만 동반 시 각별히 주의해 주세요. 36개월 이하 기준은 별도 데굴데굴놀이터에 적용됩니다.', '어린이박물관에 유아차 보관소가 있으며, 수유실은 본관 상설전시실 1층 기념품점 맞은편에 있습니다. 국립중앙박물관 유료 주차장을 이용할 수 있습니다.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6' AND ("indoor" IS DISTINCT FROM TRUE OR "nursing_room" IS DISTINCT FROM TRUE OR "parking" IS DISTINCT FROM TRUE OR "stroller_friendly" IS DISTINCT FROM TRUE OR "visit_notes" IS DISTINCT FROM ARRAY['어린이박물관은 09:30~17:20, 80분씩 5회차로 운영하며 무료 온라인 예약제입니다. 1월 1일·설날·추석 및 지정일은 휴관합니다.', '전시실은 5~9세가 주 대상이며 입장 제한은 아닙니다. 5세 미만 동반 시 각별히 주의해 주세요. 36개월 이하 기준은 별도 데굴데굴놀이터에 적용됩니다.', '어린이박물관에 유아차 보관소가 있으며, 수유실은 본관 상설전시실 1층 기념품점 맞은편에 있습니다. 국립중앙박물관 유료 주차장을 이용할 수 있습니다.']::text[]);

UPDATE public.events
SET
  "indoor" = TRUE,
  "parking" = TRUE,
  "reservation_required" = FALSE,
  "stroller_friendly" = TRUE,
  "visit_notes" = ARRAY['12개월 미만은 입장할 수 없습니다. 어린이와 성인 모두 1인 1티켓이며 미취학 어린이의 보호자 동반을 권장합니다.', '지정 좌석 없이 이동하는 60분 공연입니다. 어두운 구간과 특수효과가 있어 시각·청각 자극에 민감한 어린이는 유의해 주세요.', '현장 구매는 잔여석이 있을 때 공연 50분 전부터 가능합니다. 원하는 회차의 예약·판매 여부를 확인해 주세요.', '월·화 공연 없음. 수 11:30, 목·금·공휴일 11:30/14:30, 토·일 11:30/14:30/16:30. 12/16·23·30과 12/24·25는 추가 회차가 있어 공식 일자별 시간표를 확인해 주세요.', '1차 예매 안내는 2027-01-31 공연까지이며 전체 공연은 2027-03-28까지입니다.', '사전 예매를 권장합니다. 영등포아트스퀘어 시설은 유아차 반입이 가능하나 공연 동선 안의 반입은 현장에 확인해 주세요. 자체 주차장은 없고 타임스퀘어 또는 인근 공영주차장을 이용할 수 있습니다.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND ("indoor" IS DISTINCT FROM TRUE OR "parking" IS DISTINCT FROM TRUE OR "reservation_required" IS DISTINCT FROM FALSE OR "stroller_friendly" IS DISTINCT FROM TRUE OR "visit_notes" IS DISTINCT FROM ARRAY['12개월 미만은 입장할 수 없습니다. 어린이와 성인 모두 1인 1티켓이며 미취학 어린이의 보호자 동반을 권장합니다.', '지정 좌석 없이 이동하는 60분 공연입니다. 어두운 구간과 특수효과가 있어 시각·청각 자극에 민감한 어린이는 유의해 주세요.', '현장 구매는 잔여석이 있을 때 공연 50분 전부터 가능합니다. 원하는 회차의 예약·판매 여부를 확인해 주세요.', '월·화 공연 없음. 수 11:30, 목·금·공휴일 11:30/14:30, 토·일 11:30/14:30/16:30. 12/16·23·30과 12/24·25는 추가 회차가 있어 공식 일자별 시간표를 확인해 주세요.', '1차 예매 안내는 2027-01-31 공연까지이며 전체 공연은 2027-03-28까지입니다.', '사전 예매를 권장합니다. 영등포아트스퀘어 시설은 유아차 반입이 가능하나 공연 동선 안의 반입은 현장에 확인해 주세요. 자체 주차장은 없고 타임스퀘어 또는 인근 공영주차장을 이용할 수 있습니다.']::text[]);

UPDATE public.events
SET
  "indoor" = TRUE,
  "parking" = FALSE,
  "visit_notes" = ARRAY['무료이며 어린이박물관 온라인 사전예약 후 교육동 1층에서 예약을 확인합니다. 보호자와 어린이 등 모든 이용자가 예약해야 합니다.', '확인한 2026년 주간 회차는 보호자 동반 연나이 3~9세를 기준으로 하며, 형제자매 동반 예외가 있습니다. 연령은 고정 월령이 아니므로 방문할 회차의 출생연도 기준과 증빙을 확인해 주세요.', '확인한 주간 운영은 화~일 10:00/13:10/14:50/16:30부터 80분입니다. 미래 회차의 운영·잔여석과 2027년 연령 기준은 공식 예약 화면에서 확인해 주세요.', '3층은 보호자와 어린이 모두 양말을 착용해 주세요. 박물관 주차는 장애인 공간만 운영합니다.', '서울공예박물관 어린이박물관은 화~일 10:00~17:50에 운영하며 월요일·1월 1일·지정일은 휴관합니다. 일반 차량은 외부 주차장을 이용해 주세요. 관람 대상은 어린이박물관 공식 안내와 방문 회차의 예약 조건을 함께 확인해 주세요.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-1368581bd84639764ed13139' AND ("indoor" IS DISTINCT FROM TRUE OR "parking" IS DISTINCT FROM FALSE OR "visit_notes" IS DISTINCT FROM ARRAY['무료이며 어린이박물관 온라인 사전예약 후 교육동 1층에서 예약을 확인합니다. 보호자와 어린이 등 모든 이용자가 예약해야 합니다.', '확인한 2026년 주간 회차는 보호자 동반 연나이 3~9세를 기준으로 하며, 형제자매 동반 예외가 있습니다. 연령은 고정 월령이 아니므로 방문할 회차의 출생연도 기준과 증빙을 확인해 주세요.', '확인한 주간 운영은 화~일 10:00/13:10/14:50/16:30부터 80분입니다. 미래 회차의 운영·잔여석과 2027년 연령 기준은 공식 예약 화면에서 확인해 주세요.', '3층은 보호자와 어린이 모두 양말을 착용해 주세요. 박물관 주차는 장애인 공간만 운영합니다.', '서울공예박물관 어린이박물관은 화~일 10:00~17:50에 운영하며 월요일·1월 1일·지정일은 휴관합니다. 일반 차량은 외부 주차장을 이용해 주세요. 관람 대상은 어린이박물관 공식 안내와 방문 회차의 예약 조건을 함께 확인해 주세요.']::text[]);

COMMIT;
