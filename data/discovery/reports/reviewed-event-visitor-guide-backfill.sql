-- Apply after 20261204000000_event_visitor_guide.
-- Reviewed 24 note-bearing catalog rows against the working snapshot at 6a7c9b734207b8c59943582b2f3d3a8af366072a.
-- Input catalog SHA-256: 6751ee72e803d850292d60f695641394d50ea9cd09df27923c1f0ccb32258d42
-- Note comparison ignores array order and preserves duplicate counts.
-- Updated 16 events. Exact replay leaves the timestamps intact.
BEGIN;

LOCK TABLE public.events IN SHARE ROW EXCLUSIVE MODE;

DO $visitor_guide$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'seoul-family-venues-0563099e15b4' AND source IS NOT DISTINCT FROM 'seoul_family_venues' AND source_event_id IS NOT DISTINCT FROM 'national-museum-kids-museum-admission' AND csv_sequence IS NOT DISTINCT FROM 186 AND visit_policy IS NOT DISTINCT FROM '{"version": 1, "targetAgeYears": {"min": 5, "max": 9}, "booking": "required", "guardianRequired": true, "closedDates": ["2026-12-07"]}'::jsonb AND age_min_months IS NOT DISTINCT FROM 0 AND guardian_required IS NOT DISTINCT FROM TRUE
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['전시실은 5~9세를 주 대상으로 구성했지만 입장 연령 제한은 아닙니다. 5세 미만은 보호자의 각별한 주의가 필요합니다.', '무료 온라인 회차 예약제입니다. 36개월 미만 유아도 예약해야 하며 현장 발권은 불가능합니다. 다자녀 가족의 비예약 동반 예외는 공식 증빙 조건을 확인해 주세요.', '어린이는 성인 보호자와 함께 입장해야 합니다. 어린이를 동반하지 않은 관람객의 입장도 제한됩니다.', '09:30~17:20, 하루 5회·각 80분입니다. 2026-12-07은 휴실합니다. 2026-12-15부터 미입장 예약 자동취소 기준이 회차 시작 30분 후에서 20분 후로 바뀝니다.', '데굴데굴 놀이터는 36개월 이하 영유아와 보호자를 위한 공간입니다.', '어린이박물관에 유아차 보관소가 있으며, 대기공간의 물품보관함은 해당 관람 회차 동안 이용할 수 있습니다.', '수유실은 국립중앙박물관 상설전시실 1층 기념품점 맞은편에 있습니다.', '국립중앙박물관 유료 주차장을 이용할 수 있습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM '09:30~17:20 · 하루 5회 · 회차당 80분' AND stroller_details IS NOT DISTINCT FROM '어린이박물관에 유아차 보관소 있음' AND nursing_room_details IS NOT DISTINCT FROM '상설전시실 1층 기념품점 맞은편' AND parking_details IS NOT DISTINCT FROM '국립중앙박물관 유료 주차장' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['5세 미만은 보호자의 각별한 주의가 필요합니다.', '무료 온라인 회차 예약제입니다. 36개월 미만 유아도 예약해야 하며 현장 발권은 불가능합니다. 다자녀 가족의 비예약 동반 예외는 공식 증빙 조건을 확인해 주세요.', '어린이는 성인 보호자와 함께 입장해야 합니다. 어린이를 동반하지 않은 관람객의 입장도 제한됩니다.', '2026-12-15부터 미입장 예약 자동취소 기준이 회차 시작 30분 후에서 20분 후로 바뀝니다.', '데굴데굴 놀이터는 36개월 이하 영유아와 보호자를 위한 공간입니다.', '대기공간의 물품보관함은 해당 관람 회차 동안 이용할 수 있습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: seoul-family-venues-0563099e15b4';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'seoul-kids-cafe-e66b9c09efd3' AND source IS NOT DISTINCT FROM 'seoul_kids_cafe' AND source_event_id IS NOT DISTINCT FROM '2001-SP260101' AND csv_sequence IS NOT DISTINCT FROM 170
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['박물관에 수유실이 있으며 유모차를 대여할 수 있습니다. 차량은 올림픽공원 북2문 쪽 P4 주차장을 이용해 주세요.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '박물관에서 유모차 대여 가능' AND nursing_room_details IS NOT DISTINCT FROM '박물관 내 수유실' AND parking_details IS NOT DISTINCT FROM '올림픽공원 북2문 쪽 P4 주차장' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY[]::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: seoul-kids-cafe-e66b9c09efd3';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'discovery-0a10016b02f715da5917c5ed' AND source IS NOT DISTINCT FROM 'external:baekjemuseum.seoul.go.kr' AND source_event_id IS NOT DISTINCT FROM '0a10016b02f715da5917c5ed' AND csv_sequence IS NOT DISTINCT FROM 253
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['특별전 별도 예약은 없지만 상설전시 입장 조건이 적용됩니다. 주말·공휴일은 회차별 사전예약 또는 현장접수이며 사전예약을 권장합니다.', '화~금 09:00~18:00, 주말·공휴일 09:30~17:30. 매주 월요일 휴관합니다.', '장소는 올림픽로 424 서울백제어린이박물관입니다. 한성백제박물관 본관과 구분해 주세요.', '박물관에 수유실이 있으며 유모차를 대여할 수 있습니다. 차량은 올림픽공원 북2문 쪽 P4 주차장을 이용해 주세요.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM '화~금 09:00~18:00, 주말·공휴일 09:30~17:30. 매주 월요일 휴관합니다.' AND stroller_details IS NOT DISTINCT FROM '박물관에서 유모차 대여 가능' AND nursing_room_details IS NOT DISTINCT FROM '박물관 내 수유실' AND parking_details IS NOT DISTINCT FROM '올림픽공원 북2문 쪽 P4 주차장' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['특별전 별도 예약은 없지만 상설전시 입장 조건이 적용됩니다. 주말·공휴일은 회차별 사전예약 또는 현장접수이며 사전예약을 권장합니다.', '장소는 올림픽로 424 서울백제어린이박물관입니다. 한성백제박물관 본관과 구분해 주세요.']::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: discovery-0a10016b02f715da5917c5ed';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'seoul-family-venues-692deed7e533' AND source IS NOT DISTINCT FROM 'seoul_family_venues' AND source_event_id IS NOT DISTINCT FROM 'police-museum-admission' AND csv_sequence IS NOT DISTINCT FROM 185
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['일반 관람은 연령 제한 없음. 3층 시뮬레이션 사격장은 11세(초등학교 4학년) 이상 체험 가능.', '물품보관함은 4층 안내데스크 옆에 있으며, 사용 후 100원이 반환됩니다.', '36개월 이하 유아는 4층 안내데스크에서 유모차를 무료로 빌릴 수 있습니다.', '수유실은 3층 장애인 화장실 옆에 있으며, 기저귀 교환대와 수유의자가 있습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '36개월 이하 유아는 4층 안내데스크에서 유모차를 무료로 빌릴 수 있습니다.' AND nursing_room_details IS NOT DISTINCT FROM '수유실은 3층 장애인 화장실 옆에 있으며, 기저귀 교환대와 수유의자가 있습니다.' AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['일반 관람은 연령 제한 없음. 3층 시뮬레이션 사격장은 11세(초등학교 4학년) 이상 체험 가능.', '물품보관함은 4층 안내데스크 옆에 있으며, 사용 후 100원이 반환됩니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: seoul-family-venues-692deed7e533';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'seoul-family-venues-27571018fdf4' AND source IS NOT DISTINCT FROM 'seoul_family_venues' AND source_event_id IS NOT DISTINCT FROM 'lotteworld-aquarium-admission' AND csv_sequence IS NOT DISTINCT FROM 187 AND nursing_room IS NOT DISTINCT FROM TRUE
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['일반 관람은 전 연령 가능하며 사전 예약은 필수가 아닙니다. 수유실이 있으며, 엘리베이터로 유모차를 동반해 층간 이동할 수 있습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '엘리베이터로 유모차 동반 층간 이동 가능' AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['일반 관람은 전 연령 가능하며 사전 예약은 필수가 아닙니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: seoul-family-venues-27571018fdf4';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'seoul-family-venues-8f6e028cdf48' AND source IS NOT DISTINCT FROM 'seoul_family_venues' AND source_event_id IS NOT DISTINCT FROM 'seoul-water-recycling-museum-admission' AND csv_sequence IS NOT DISTINCT FROM 189 AND nursing_room IS NOT DISTINCT FROM TRUE
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['일반 관람 안내입니다. 초등 5학년 이상 단체를 위한 물재생센터 현장 견학과는 별도 프로그램입니다.', '무료이며 어린이는 성인 보호자와 함께 입장해야 합니다. 예약 잔여인원에 한해 현장 선착순 입장이 가능하므로 예약을 권장합니다.', '화~일 10:00~12:00/12:30~14:30/15:00~17:00. 매주 월요일·법정공휴일·지정일 휴관합니다.', '일반 관람은 연령 제한이 없습니다.', '수유실과 무료 주차장이 있습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM '화~일 10:00~12:00/12:30~14:30/15:00~17:00. 매주 월요일·법정공휴일·지정일 휴관합니다.' AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM '무료 주차장' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['일반 관람 안내입니다. 초등 5학년 이상 단체를 위한 물재생센터 현장 견학과는 별도 프로그램입니다.', '무료이며 어린이는 성인 보호자와 함께 입장해야 합니다. 예약 잔여인원에 한해 현장 선착순 입장이 가능하므로 예약을 권장합니다.', '일반 관람은 연령 제한이 없습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: seoul-family-venues-8f6e028cdf48';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'seoul-family-venues-7c152da04a57' AND source IS NOT DISTINCT FROM 'seoul_family_venues' AND source_event_id IS NOT DISTINCT FROM 'seoul-childrens-museum-admission' AND csv_sequence IS NOT DISTINCT FROM 190
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['36개월은 요금 구분이며 입장 최저 연령이 아닙니다. 무료 대상은 증빙서류를 지참해 주세요.', '개인 관람은 온라인 사전예약을 권장하며 혼잡하면 입장이 어려울 수 있습니다. 단체는 온라인 예약이 필수입니다.', '36개월 미만 영유아 2명당 보호자 1명이 필요하며, 10세 이하 어린이는 보호자와 동행해야 합니다. 어린이를 동반하지 않은 성인·청소년은 관람이 제한됩니다.', '10:00~18:00, 입장 마감 17:00. 매주 월요일·1월 1일·설/추석 연휴·보수 기간 휴관합니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM '10:00~18:00, 입장 마감 17:00. 매주 월요일·1월 1일·설/추석 연휴·보수 기간 휴관합니다.' AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['36개월은 요금 구분이며 입장 최저 연령이 아닙니다. 무료 대상은 증빙서류를 지참해 주세요.', '개인 관람은 온라인 사전예약을 권장하며 혼잡하면 입장이 어려울 수 있습니다. 단체는 온라인 예약이 필수입니다.', '36개월 미만 영유아 2명당 보호자 1명이 필요하며, 10세 이하 어린이는 보호자와 동행해야 합니다. 어린이를 동반하지 않은 성인·청소년은 관람이 제한됩니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: seoul-family-venues-7c152da04a57';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'seoul-family-venues-2bc00e59fb78' AND source IS NOT DISTINCT FROM 'seoul_family_venues' AND source_event_id IS NOT DISTINCT FROM 'war-memorial-kids-museum-admission' AND csv_sequence IS NOT DISTINCT FROM 192 AND nursing_room IS NOT DISTINCT FROM TRUE
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['일반 관람은 연령 제한이 없습니다.', '어린이박물관 전시실에는 유모차를 반입할 수 없습니다.', '수유실이 있습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '어린이박물관 전시실에는 유모차를 반입할 수 없습니다.' AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['일반 관람은 연령 제한이 없습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: seoul-family-venues-2bc00e59fb78';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'discovery-05fc74a3d5c243dbc0718be7' AND source IS NOT DISTINCT FROM 'external:www.sejongpac.or.kr' AND source_event_id IS NOT DISTINCT FROM '05fc74a3d5c243dbc0718be7' AND csv_sequence IS NOT DISTINCT FROM 252
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.', '세종문화회관은 단차 없는 출입 동선과 엘리베이터가 있으며 유아차 대여가 가능합니다. 수유실은 중앙계단 2층 아이들세상 인근입니다.', '세종로 공영주차장을 이용할 수 있고 공연 관객은 주차 할인 대상입니다. 주차장이 혼잡할 수 있습니다.', '객석은 공연 30분 전부터 입장 가능하며 10분 전까지 입장을 권장합니다. 세종문화회관 예매 취소·변경은 관람 전날 17시까지이며, 당일 취소·변경·환불은 불가합니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '세종문화회관은 단차 없는 출입 동선과 엘리베이터가 있으며 유아차 대여가 가능합니다.' AND nursing_room_details IS NOT DISTINCT FROM '수유실은 중앙계단 2층 아이들세상 인근입니다.' AND parking_details IS NOT DISTINCT FROM '세종로 공영주차장을 이용할 수 있고 공연 관객은 주차 할인 대상입니다. 주차장이 혼잡할 수 있습니다.' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.', '객석은 공연 30분 전부터 입장 가능하며 10분 전까지 입장을 권장합니다. 세종문화회관 예매 취소·변경은 관람 전날 17시까지이며, 당일 취소·변경·환불은 불가합니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: discovery-05fc74a3d5c243dbc0718be7';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'discovery-74eb611ab04986b6f376f9cc' AND source IS NOT DISTINCT FROM 'external:www.sejongpac.or.kr' AND source_event_id IS NOT DISTINCT FROM '74eb611ab04986b6f376f9cc' AND csv_sequence IS NOT DISTINCT FROM 257
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.', '세종문화회관은 단차 없는 출입 동선과 엘리베이터가 있으며 유아차 대여가 가능합니다. 수유실은 중앙계단 2층 아이들세상 인근입니다.', '세종로 공영주차장을 이용할 수 있고 공연 관객은 주차 할인 대상입니다. 주차장이 혼잡할 수 있습니다.', '공연 시작 후에는 안내원 안내에 따라 입장합니다. 세종문화회관 예매 취소·변경 및 환불 조건은 이 공연의 공식 예매 안내를 확인해 주세요.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '세종문화회관은 단차 없는 출입 동선과 엘리베이터가 있으며 유아차 대여가 가능합니다.' AND nursing_room_details IS NOT DISTINCT FROM '수유실은 중앙계단 2층 아이들세상 인근입니다.' AND parking_details IS NOT DISTINCT FROM '세종로 공영주차장을 이용할 수 있고 공연 관객은 주차 할인 대상입니다. 주차장이 혼잡할 수 있습니다.' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.', '공연 시작 후에는 안내원 안내에 따라 입장합니다. 세종문화회관 예매 취소·변경 및 환불 조건은 이 공연의 공식 예매 안내를 확인해 주세요.']::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: discovery-74eb611ab04986b6f376f9cc';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'discovery-83f1620860592cbe1c4cdeb5' AND source IS NOT DISTINCT FROM 'external:www.jfac.or.kr' AND source_event_id IS NOT DISTINCT FROM '83f1620860592cbe1c4cdeb5' AND csv_sequence IS NOT DISTINCT FROM 256
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['사전 예매가 필요합니다. 국민생활관 지하 1층 주차장은 공연 관람객 무료 정산이 가능하나 공간이 협소합니다.', '유아차는 1층 경사로로 진입해 지하 1층 로비 티켓부스 주변에 보관할 수 있습니다. 수유실과 기저귀 교환대는 지하 1층 어린이 화장실 옆에 있습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '유아차는 1층 경사로로 진입해 지하 1층 로비 티켓부스 주변에 보관할 수 있습니다.' AND nursing_room_details IS NOT DISTINCT FROM '수유실과 기저귀 교환대는 지하 1층 어린이 화장실 옆에 있습니다.' AND parking_details IS NOT DISTINCT FROM '국민생활관 지하 1층 주차장은 공연 관람객 무료 정산이 가능하나 공간이 협소합니다.' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['사전 예매가 필요합니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: discovery-83f1620860592cbe1c4cdeb5';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'seoul-culture-bdb26fa2d83e' AND source IS NOT DISTINCT FROM 'seoul_culture' AND source_event_id IS NOT DISTINCT FROM '160290' AND csv_sequence IS NOT DISTINCT FROM 258
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['공연 장소는 중랑구립정보도서관 4층 강당입니다. 유아차는 단차 없는 출입구와 엘리베이터로 이동할 수 있으며, 대여 없이 직접 지참해야 합니다.', '수유실은 1층 유아자료실에 있습니다. 도서관 공식 안내상 주차는 휴관일을 제외하고 무료입니다.', '도서관 어린이자료실 일반 운영은 평일 09:00~18:00, 주말 09:00~17:00입니다. 매월 둘째·넷째 월요일, 일요일을 제외한 법정공휴일 및 5월 1일은 휴관합니다. 공연 시간과는 별도입니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '유아차는 단차 없는 출입구와 엘리베이터로 이동할 수 있으며, 대여 없이 직접 지참해야 합니다.' AND nursing_room_details IS NOT DISTINCT FROM '수유실은 1층 유아자료실에 있습니다.' AND parking_details IS NOT DISTINCT FROM '도서관 공식 안내상 주차는 휴관일을 제외하고 무료입니다.' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['공연 장소는 중랑구립정보도서관 4층 강당입니다.', '도서관 어린이자료실 일반 운영은 평일 09:00~18:00, 주말 09:00~17:00입니다. 매월 둘째·넷째 월요일, 일요일을 제외한 법정공휴일 및 5월 1일은 휴관합니다. 공연 시간과는 별도입니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: seoul-culture-bdb26fa2d83e';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'discovery-d0a7e6aa008acd1e018bafb6' AND source IS NOT DISTINCT FROM 'external:www.museum.go.kr' AND source_event_id IS NOT DISTINCT FROM 'd0a7e6aa008acd1e018bafb6' AND csv_sequence IS NOT DISTINCT FROM 259
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['어린이박물관은 09:30~17:20, 80분씩 5회차로 운영하며 무료 온라인 예약제입니다. 1월 1일·설날·추석 및 지정일은 휴관합니다.', '전시실은 5~9세가 주 대상이며 입장 제한은 아닙니다. 5세 미만 동반 시 각별히 주의해 주세요. 36개월 이하 기준은 별도 데굴데굴놀이터에 적용됩니다.', '어린이박물관에 유아차 보관소가 있으며, 수유실은 본관 상설전시실 1층 기념품점 맞은편에 있습니다. 국립중앙박물관 유료 주차장을 이용할 수 있습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM '어린이박물관 09:30~17:20 · 80분씩 5회차. 1월 1일·설날·추석 및 지정일 휴관' AND stroller_details IS NOT DISTINCT FROM '어린이박물관 유아차 보관소' AND nursing_room_details IS NOT DISTINCT FROM '본관 상설전시실 1층 기념품점 맞은편' AND parking_details IS NOT DISTINCT FROM '국립중앙박물관 유료 주차장' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['무료 온라인 예약제입니다.', '전시실은 5~9세가 주 대상이며 입장 제한은 아닙니다. 5세 미만 동반 시 각별히 주의해 주세요. 36개월 이하 기준은 별도 데굴데굴놀이터에 적용됩니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: discovery-d0a7e6aa008acd1e018bafb6';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'discovery-117f6b85d4af9732ab01d135' AND source IS NOT DISTINCT FROM 'external:facility.ticketlink.co.kr' AND source_event_id IS NOT DISTINCT FROM '117f6b85d4af9732ab01d135' AND csv_sequence IS NOT DISTINCT FROM 260
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['12개월 미만은 입장할 수 없습니다. 어린이와 성인 모두 1인 1티켓이며 미취학 어린이의 보호자 동반을 권장합니다.', '지정 좌석 없이 이동하는 60분 공연입니다. 어두운 구간과 특수효과가 있어 시각·청각 자극에 민감한 어린이는 유의해 주세요.', '현장 구매는 잔여석이 있을 때 공연 50분 전부터 가능합니다. 원하는 회차의 예약·판매 여부를 확인해 주세요.', '월·화 공연 없음. 수 11:30, 목·금·공휴일 11:30/14:30, 토·일 11:30/14:30/16:30. 12/16·23·30과 12/24·25는 추가 회차가 있어 공식 일자별 시간표를 확인해 주세요.', '1차 예매 안내는 2027-01-31 공연까지이며 전체 공연은 2027-03-28까지입니다.', '사전 예매를 권장합니다. 영등포아트스퀘어 시설은 유아차 반입이 가능하나 공연 동선 안의 반입은 현장에 확인해 주세요. 자체 주차장은 없고 타임스퀘어 또는 인근 공영주차장을 이용할 수 있습니다.', '수유는 공연장이 있는 타임스퀘어 건물 지하 1층 유아휴게실에서 할 수 있습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM '월·화 공연 없음. 수 11:30, 목·금·공휴일 11:30/14:30, 토·일 11:30/14:30/16:30. 12/16·23·30과 12/24·25는 추가 회차가 있어 공식 일자별 시간표를 확인해 주세요.' AND stroller_details IS NOT DISTINCT FROM '영등포아트스퀘어 시설은 유아차 반입이 가능하나 공연 동선 안의 반입은 현장에 확인해 주세요.' AND nursing_room_details IS NOT DISTINCT FROM '수유는 공연장이 있는 타임스퀘어 건물 지하 1층 유아휴게실에서 할 수 있습니다.' AND parking_details IS NOT DISTINCT FROM '자체 주차장은 없고 타임스퀘어 또는 인근 공영주차장을 이용할 수 있습니다.' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['12개월 미만은 입장할 수 없습니다. 어린이와 성인 모두 1인 1티켓이며 미취학 어린이의 보호자 동반을 권장합니다.', '지정 좌석 없이 이동하는 60분 공연입니다. 어두운 구간과 특수효과가 있어 시각·청각 자극에 민감한 어린이는 유의해 주세요.', '현장 구매는 잔여석이 있을 때 공연 50분 전부터 가능합니다. 원하는 회차의 예약·판매 여부를 확인해 주세요.', '1차 예매 안내는 2027-01-31 공연까지이며 전체 공연은 2027-03-28까지입니다.', '사전 예매를 권장합니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: discovery-117f6b85d4af9732ab01d135';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'discovery-1368581bd84639764ed13139' AND source IS NOT DISTINCT FROM 'external:craftmuseum.seoul.go.kr' AND source_event_id IS NOT DISTINCT FROM '1368581bd84639764ed13139' AND csv_sequence IS NOT DISTINCT FROM 261
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['무료이며 어린이박물관 온라인 사전예약 후 교육동 1층에서 예약을 확인합니다. 보호자와 어린이 등 모든 이용자가 예약해야 합니다.', '확인한 2026년 주간 회차는 보호자 동반 연나이 3~9세를 기준으로 하며, 형제자매 동반 예외가 있습니다. 연령은 고정 월령이 아니므로 방문할 회차의 출생연도 기준과 증빙을 확인해 주세요.', '확인한 주간 운영은 화~일 10:00/13:10/14:50/16:30부터 80분입니다. 미래 회차의 운영·잔여석과 2027년 연령 기준은 공식 예약 화면에서 확인해 주세요.', '3층은 보호자와 어린이 모두 양말을 착용해 주세요. 박물관 주차는 장애인 공간만 운영합니다.', '서울공예박물관 어린이박물관은 화~일 10:00~17:50에 운영하며 월요일·1월 1일·지정일은 휴관합니다. 일반 차량은 외부 주차장을 이용해 주세요. 관람 대상은 어린이박물관 공식 안내와 방문 회차의 예약 조건을 함께 확인해 주세요.', '수유실은 교육동 4층과 전시3동 1층에 있습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM '서울공예박물관 어린이박물관은 화~일 10:00~17:50에 운영하며 월요일·1월 1일·지정일은 휴관합니다. 확인한 주간 운영은 화~일 10:00/13:10/14:50/16:30부터 80분입니다.' AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM '수유실은 교육동 4층과 전시3동 1층에 있습니다.' AND parking_details IS NOT DISTINCT FROM '박물관 주차는 장애인 공간만 운영합니다. 일반 차량은 외부 주차장을 이용해 주세요.' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['무료이며 어린이박물관 온라인 사전예약 후 교육동 1층에서 예약을 확인합니다. 보호자와 어린이 등 모든 이용자가 예약해야 합니다.', '확인한 2026년 주간 회차는 보호자 동반 연나이 3~9세를 기준으로 하며, 형제자매 동반 예외가 있습니다. 연령은 고정 월령이 아니므로 방문할 회차의 출생연도 기준과 증빙을 확인해 주세요.', '미래 회차의 운영·잔여석과 2027년 연령 기준은 공식 예약 화면에서 확인해 주세요.', '3층은 보호자와 어린이 모두 양말을 착용해 주세요.', '관람 대상은 어린이박물관 공식 안내와 방문 회차의 예약 조건을 함께 확인해 주세요.']::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: discovery-1368581bd84639764ed13139';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events
    WHERE id IS NOT DISTINCT FROM 'discovery-5b58d241759c1c355477f9a5' AND source IS NOT DISTINCT FROM 'external:baekjemuseum.seoul.go.kr' AND source_event_id IS NOT DISTINCT FROM '5b58d241759c1c355477f9a5' AND csv_sequence IS NOT DISTINCT FROM 280
      AND ((operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['한성백제박물관 본관에서 유모차를 무료로 대여할 수 있습니다. 지하 1층에 아기쉼터(수유실)가 있고, 지하 2·3층 유료 주차장을 이용할 수 있습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"))
        OR (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '한성백제박물관 본관 유모차 무료 대여' AND nursing_room_details IS NOT DISTINCT FROM '본관 지하 1층 아기쉼터(수유실)' AND parking_details IS NOT DISTINCT FROM '본관 지하 2·3층 유료 주차장' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY[]::text[]) AS expected(note) ORDER BY note COLLATE "C")))) THEN
    RAISE EXCEPTION 'Unexpected visitor guide baseline: discovery-5b58d241759c1c355477f9a5';
  END IF;
END;
$visitor_guide$;

UPDATE public.events
SET operating_hours_text = '09:30~17:20 · 하루 5회 · 회차당 80분',
    stroller_details = '어린이박물관에 유아차 보관소 있음',
    nursing_room_details = '상설전시실 1층 기념품점 맞은편',
    parking_details = '국립중앙박물관 유료 주차장',
    visit_notes = ARRAY['5세 미만은 보호자의 각별한 주의가 필요합니다.', '무료 온라인 회차 예약제입니다. 36개월 미만 유아도 예약해야 하며 현장 발권은 불가능합니다. 다자녀 가족의 비예약 동반 예외는 공식 증빙 조건을 확인해 주세요.', '어린이는 성인 보호자와 함께 입장해야 합니다. 어린이를 동반하지 않은 관람객의 입장도 제한됩니다.', '2026-12-15부터 미입장 예약 자동취소 기준이 회차 시작 30분 후에서 20분 후로 바뀝니다.', '데굴데굴 놀이터는 36개월 이하 영유아와 보호자를 위한 공간입니다.', '대기공간의 물품보관함은 해당 관람 회차 동안 이용할 수 있습니다.']::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-0563099e15b4' AND NOT (operating_hours_text IS NOT DISTINCT FROM '09:30~17:20 · 하루 5회 · 회차당 80분' AND stroller_details IS NOT DISTINCT FROM '어린이박물관에 유아차 보관소 있음' AND nursing_room_details IS NOT DISTINCT FROM '상설전시실 1층 기념품점 맞은편' AND parking_details IS NOT DISTINCT FROM '국립중앙박물관 유료 주차장' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['5세 미만은 보호자의 각별한 주의가 필요합니다.', '무료 온라인 회차 예약제입니다. 36개월 미만 유아도 예약해야 하며 현장 발권은 불가능합니다. 다자녀 가족의 비예약 동반 예외는 공식 증빙 조건을 확인해 주세요.', '어린이는 성인 보호자와 함께 입장해야 합니다. 어린이를 동반하지 않은 관람객의 입장도 제한됩니다.', '2026-12-15부터 미입장 예약 자동취소 기준이 회차 시작 30분 후에서 20분 후로 바뀝니다.', '데굴데굴 놀이터는 36개월 이하 영유아와 보호자를 위한 공간입니다.', '대기공간의 물품보관함은 해당 관람 회차 동안 이용할 수 있습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET stroller_details = '박물관에서 유모차 대여 가능',
    nursing_room_details = '박물관 내 수유실',
    parking_details = '올림픽공원 북2문 쪽 P4 주차장',
    visit_notes = ARRAY[]::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-kids-cafe-e66b9c09efd3' AND NOT (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '박물관에서 유모차 대여 가능' AND nursing_room_details IS NOT DISTINCT FROM '박물관 내 수유실' AND parking_details IS NOT DISTINCT FROM '올림픽공원 북2문 쪽 P4 주차장' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY[]::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET operating_hours_text = '화~금 09:00~18:00, 주말·공휴일 09:30~17:30. 매주 월요일 휴관합니다.',
    stroller_details = '박물관에서 유모차 대여 가능',
    nursing_room_details = '박물관 내 수유실',
    parking_details = '올림픽공원 북2문 쪽 P4 주차장',
    visit_notes = ARRAY['특별전 별도 예약은 없지만 상설전시 입장 조건이 적용됩니다. 주말·공휴일은 회차별 사전예약 또는 현장접수이며 사전예약을 권장합니다.', '장소는 올림픽로 424 서울백제어린이박물관입니다. 한성백제박물관 본관과 구분해 주세요.']::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND NOT (operating_hours_text IS NOT DISTINCT FROM '화~금 09:00~18:00, 주말·공휴일 09:30~17:30. 매주 월요일 휴관합니다.' AND stroller_details IS NOT DISTINCT FROM '박물관에서 유모차 대여 가능' AND nursing_room_details IS NOT DISTINCT FROM '박물관 내 수유실' AND parking_details IS NOT DISTINCT FROM '올림픽공원 북2문 쪽 P4 주차장' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['특별전 별도 예약은 없지만 상설전시 입장 조건이 적용됩니다. 주말·공휴일은 회차별 사전예약 또는 현장접수이며 사전예약을 권장합니다.', '장소는 올림픽로 424 서울백제어린이박물관입니다. 한성백제박물관 본관과 구분해 주세요.']::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET stroller_details = '36개월 이하 유아는 4층 안내데스크에서 유모차를 무료로 빌릴 수 있습니다.',
    nursing_room_details = '수유실은 3층 장애인 화장실 옆에 있으며, 기저귀 교환대와 수유의자가 있습니다.',
    visit_notes = ARRAY['일반 관람은 연령 제한 없음. 3층 시뮬레이션 사격장은 11세(초등학교 4학년) 이상 체험 가능.', '물품보관함은 4층 안내데스크 옆에 있으며, 사용 후 100원이 반환됩니다.']::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-692deed7e533' AND NOT (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '36개월 이하 유아는 4층 안내데스크에서 유모차를 무료로 빌릴 수 있습니다.' AND nursing_room_details IS NOT DISTINCT FROM '수유실은 3층 장애인 화장실 옆에 있으며, 기저귀 교환대와 수유의자가 있습니다.' AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['일반 관람은 연령 제한 없음. 3층 시뮬레이션 사격장은 11세(초등학교 4학년) 이상 체험 가능.', '물품보관함은 4층 안내데스크 옆에 있으며, 사용 후 100원이 반환됩니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET stroller_details = '엘리베이터로 유모차 동반 층간 이동 가능',
    visit_notes = ARRAY['일반 관람은 전 연령 가능하며 사전 예약은 필수가 아닙니다.']::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-27571018fdf4' AND NOT (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '엘리베이터로 유모차 동반 층간 이동 가능' AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['일반 관람은 전 연령 가능하며 사전 예약은 필수가 아닙니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET operating_hours_text = '화~일 10:00~12:00/12:30~14:30/15:00~17:00. 매주 월요일·법정공휴일·지정일 휴관합니다.',
    parking_details = '무료 주차장',
    visit_notes = ARRAY['일반 관람 안내입니다. 초등 5학년 이상 단체를 위한 물재생센터 현장 견학과는 별도 프로그램입니다.', '무료이며 어린이는 성인 보호자와 함께 입장해야 합니다. 예약 잔여인원에 한해 현장 선착순 입장이 가능하므로 예약을 권장합니다.', '일반 관람은 연령 제한이 없습니다.']::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-8f6e028cdf48' AND NOT (operating_hours_text IS NOT DISTINCT FROM '화~일 10:00~12:00/12:30~14:30/15:00~17:00. 매주 월요일·법정공휴일·지정일 휴관합니다.' AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM '무료 주차장' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['일반 관람 안내입니다. 초등 5학년 이상 단체를 위한 물재생센터 현장 견학과는 별도 프로그램입니다.', '무료이며 어린이는 성인 보호자와 함께 입장해야 합니다. 예약 잔여인원에 한해 현장 선착순 입장이 가능하므로 예약을 권장합니다.', '일반 관람은 연령 제한이 없습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET operating_hours_text = '10:00~18:00, 입장 마감 17:00. 매주 월요일·1월 1일·설/추석 연휴·보수 기간 휴관합니다.',
    visit_notes = ARRAY['36개월은 요금 구분이며 입장 최저 연령이 아닙니다. 무료 대상은 증빙서류를 지참해 주세요.', '개인 관람은 온라인 사전예약을 권장하며 혼잡하면 입장이 어려울 수 있습니다. 단체는 온라인 예약이 필수입니다.', '36개월 미만 영유아 2명당 보호자 1명이 필요하며, 10세 이하 어린이는 보호자와 동행해야 합니다. 어린이를 동반하지 않은 성인·청소년은 관람이 제한됩니다.']::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-7c152da04a57' AND NOT (operating_hours_text IS NOT DISTINCT FROM '10:00~18:00, 입장 마감 17:00. 매주 월요일·1월 1일·설/추석 연휴·보수 기간 휴관합니다.' AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['36개월은 요금 구분이며 입장 최저 연령이 아닙니다. 무료 대상은 증빙서류를 지참해 주세요.', '개인 관람은 온라인 사전예약을 권장하며 혼잡하면 입장이 어려울 수 있습니다. 단체는 온라인 예약이 필수입니다.', '36개월 미만 영유아 2명당 보호자 1명이 필요하며, 10세 이하 어린이는 보호자와 동행해야 합니다. 어린이를 동반하지 않은 성인·청소년은 관람이 제한됩니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET stroller_details = '어린이박물관 전시실에는 유모차를 반입할 수 없습니다.',
    visit_notes = ARRAY['일반 관람은 연령 제한이 없습니다.']::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-2bc00e59fb78' AND NOT (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '어린이박물관 전시실에는 유모차를 반입할 수 없습니다.' AND nursing_room_details IS NOT DISTINCT FROM NULL AND parking_details IS NOT DISTINCT FROM NULL AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['일반 관람은 연령 제한이 없습니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET stroller_details = '세종문화회관은 단차 없는 출입 동선과 엘리베이터가 있으며 유아차 대여가 가능합니다.',
    nursing_room_details = '수유실은 중앙계단 2층 아이들세상 인근입니다.',
    parking_details = '세종로 공영주차장을 이용할 수 있고 공연 관객은 주차 할인 대상입니다. 주차장이 혼잡할 수 있습니다.',
    visit_notes = ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.', '객석은 공연 30분 전부터 입장 가능하며 10분 전까지 입장을 권장합니다. 세종문화회관 예매 취소·변경은 관람 전날 17시까지이며, 당일 취소·변경·환불은 불가합니다.']::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-05fc74a3d5c243dbc0718be7' AND NOT (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '세종문화회관은 단차 없는 출입 동선과 엘리베이터가 있으며 유아차 대여가 가능합니다.' AND nursing_room_details IS NOT DISTINCT FROM '수유실은 중앙계단 2층 아이들세상 인근입니다.' AND parking_details IS NOT DISTINCT FROM '세종로 공영주차장을 이용할 수 있고 공연 관객은 주차 할인 대상입니다. 주차장이 혼잡할 수 있습니다.' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.', '객석은 공연 30분 전부터 입장 가능하며 10분 전까지 입장을 권장합니다. 세종문화회관 예매 취소·변경은 관람 전날 17시까지이며, 당일 취소·변경·환불은 불가합니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET stroller_details = '세종문화회관은 단차 없는 출입 동선과 엘리베이터가 있으며 유아차 대여가 가능합니다.',
    nursing_room_details = '수유실은 중앙계단 2층 아이들세상 인근입니다.',
    parking_details = '세종로 공영주차장을 이용할 수 있고 공연 관객은 주차 할인 대상입니다. 주차장이 혼잡할 수 있습니다.',
    visit_notes = ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.', '공연 시작 후에는 안내원 안내에 따라 입장합니다. 세종문화회관 예매 취소·변경 및 환불 조건은 이 공연의 공식 예매 안내를 확인해 주세요.']::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-74eb611ab04986b6f376f9cc' AND NOT (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '세종문화회관은 단차 없는 출입 동선과 엘리베이터가 있으며 유아차 대여가 가능합니다.' AND nursing_room_details IS NOT DISTINCT FROM '수유실은 중앙계단 2층 아이들세상 인근입니다.' AND parking_details IS NOT DISTINCT FROM '세종로 공영주차장을 이용할 수 있고 공연 관객은 주차 할인 대상입니다. 주차장이 혼잡할 수 있습니다.' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.', '공연 시작 후에는 안내원 안내에 따라 입장합니다. 세종문화회관 예매 취소·변경 및 환불 조건은 이 공연의 공식 예매 안내를 확인해 주세요.']::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET stroller_details = '유아차는 1층 경사로로 진입해 지하 1층 로비 티켓부스 주변에 보관할 수 있습니다.',
    nursing_room_details = '수유실과 기저귀 교환대는 지하 1층 어린이 화장실 옆에 있습니다.',
    parking_details = '국민생활관 지하 1층 주차장은 공연 관람객 무료 정산이 가능하나 공간이 협소합니다.',
    visit_notes = ARRAY['사전 예매가 필요합니다.']::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-83f1620860592cbe1c4cdeb5' AND NOT (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '유아차는 1층 경사로로 진입해 지하 1층 로비 티켓부스 주변에 보관할 수 있습니다.' AND nursing_room_details IS NOT DISTINCT FROM '수유실과 기저귀 교환대는 지하 1층 어린이 화장실 옆에 있습니다.' AND parking_details IS NOT DISTINCT FROM '국민생활관 지하 1층 주차장은 공연 관람객 무료 정산이 가능하나 공간이 협소합니다.' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['사전 예매가 필요합니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET stroller_details = '유아차는 단차 없는 출입구와 엘리베이터로 이동할 수 있으며, 대여 없이 직접 지참해야 합니다.',
    nursing_room_details = '수유실은 1층 유아자료실에 있습니다.',
    parking_details = '도서관 공식 안내상 주차는 휴관일을 제외하고 무료입니다.',
    visit_notes = ARRAY['공연 장소는 중랑구립정보도서관 4층 강당입니다.', '도서관 어린이자료실 일반 운영은 평일 09:00~18:00, 주말 09:00~17:00입니다. 매월 둘째·넷째 월요일, 일요일을 제외한 법정공휴일 및 5월 1일은 휴관합니다. 공연 시간과는 별도입니다.']::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-culture-bdb26fa2d83e' AND NOT (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '유아차는 단차 없는 출입구와 엘리베이터로 이동할 수 있으며, 대여 없이 직접 지참해야 합니다.' AND nursing_room_details IS NOT DISTINCT FROM '수유실은 1층 유아자료실에 있습니다.' AND parking_details IS NOT DISTINCT FROM '도서관 공식 안내상 주차는 휴관일을 제외하고 무료입니다.' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['공연 장소는 중랑구립정보도서관 4층 강당입니다.', '도서관 어린이자료실 일반 운영은 평일 09:00~18:00, 주말 09:00~17:00입니다. 매월 둘째·넷째 월요일, 일요일을 제외한 법정공휴일 및 5월 1일은 휴관합니다. 공연 시간과는 별도입니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET operating_hours_text = '어린이박물관 09:30~17:20 · 80분씩 5회차. 1월 1일·설날·추석 및 지정일 휴관',
    stroller_details = '어린이박물관 유아차 보관소',
    nursing_room_details = '본관 상설전시실 1층 기념품점 맞은편',
    parking_details = '국립중앙박물관 유료 주차장',
    visit_notes = ARRAY['무료 온라인 예약제입니다.', '전시실은 5~9세가 주 대상이며 입장 제한은 아닙니다. 5세 미만 동반 시 각별히 주의해 주세요. 36개월 이하 기준은 별도 데굴데굴놀이터에 적용됩니다.']::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6' AND NOT (operating_hours_text IS NOT DISTINCT FROM '어린이박물관 09:30~17:20 · 80분씩 5회차. 1월 1일·설날·추석 및 지정일 휴관' AND stroller_details IS NOT DISTINCT FROM '어린이박물관 유아차 보관소' AND nursing_room_details IS NOT DISTINCT FROM '본관 상설전시실 1층 기념품점 맞은편' AND parking_details IS NOT DISTINCT FROM '국립중앙박물관 유료 주차장' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['무료 온라인 예약제입니다.', '전시실은 5~9세가 주 대상이며 입장 제한은 아닙니다. 5세 미만 동반 시 각별히 주의해 주세요. 36개월 이하 기준은 별도 데굴데굴놀이터에 적용됩니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET operating_hours_text = '월·화 공연 없음. 수 11:30, 목·금·공휴일 11:30/14:30, 토·일 11:30/14:30/16:30. 12/16·23·30과 12/24·25는 추가 회차가 있어 공식 일자별 시간표를 확인해 주세요.',
    stroller_details = '영등포아트스퀘어 시설은 유아차 반입이 가능하나 공연 동선 안의 반입은 현장에 확인해 주세요.',
    nursing_room_details = '수유는 공연장이 있는 타임스퀘어 건물 지하 1층 유아휴게실에서 할 수 있습니다.',
    parking_details = '자체 주차장은 없고 타임스퀘어 또는 인근 공영주차장을 이용할 수 있습니다.',
    visit_notes = ARRAY['12개월 미만은 입장할 수 없습니다. 어린이와 성인 모두 1인 1티켓이며 미취학 어린이의 보호자 동반을 권장합니다.', '지정 좌석 없이 이동하는 60분 공연입니다. 어두운 구간과 특수효과가 있어 시각·청각 자극에 민감한 어린이는 유의해 주세요.', '현장 구매는 잔여석이 있을 때 공연 50분 전부터 가능합니다. 원하는 회차의 예약·판매 여부를 확인해 주세요.', '1차 예매 안내는 2027-01-31 공연까지이며 전체 공연은 2027-03-28까지입니다.', '사전 예매를 권장합니다.']::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND NOT (operating_hours_text IS NOT DISTINCT FROM '월·화 공연 없음. 수 11:30, 목·금·공휴일 11:30/14:30, 토·일 11:30/14:30/16:30. 12/16·23·30과 12/24·25는 추가 회차가 있어 공식 일자별 시간표를 확인해 주세요.' AND stroller_details IS NOT DISTINCT FROM '영등포아트스퀘어 시설은 유아차 반입이 가능하나 공연 동선 안의 반입은 현장에 확인해 주세요.' AND nursing_room_details IS NOT DISTINCT FROM '수유는 공연장이 있는 타임스퀘어 건물 지하 1층 유아휴게실에서 할 수 있습니다.' AND parking_details IS NOT DISTINCT FROM '자체 주차장은 없고 타임스퀘어 또는 인근 공영주차장을 이용할 수 있습니다.' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['12개월 미만은 입장할 수 없습니다. 어린이와 성인 모두 1인 1티켓이며 미취학 어린이의 보호자 동반을 권장합니다.', '지정 좌석 없이 이동하는 60분 공연입니다. 어두운 구간과 특수효과가 있어 시각·청각 자극에 민감한 어린이는 유의해 주세요.', '현장 구매는 잔여석이 있을 때 공연 50분 전부터 가능합니다. 원하는 회차의 예약·판매 여부를 확인해 주세요.', '1차 예매 안내는 2027-01-31 공연까지이며 전체 공연은 2027-03-28까지입니다.', '사전 예매를 권장합니다.']::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET operating_hours_text = '서울공예박물관 어린이박물관은 화~일 10:00~17:50에 운영하며 월요일·1월 1일·지정일은 휴관합니다. 확인한 주간 운영은 화~일 10:00/13:10/14:50/16:30부터 80분입니다.',
    nursing_room_details = '수유실은 교육동 4층과 전시3동 1층에 있습니다.',
    parking_details = '박물관 주차는 장애인 공간만 운영합니다. 일반 차량은 외부 주차장을 이용해 주세요.',
    visit_notes = ARRAY['무료이며 어린이박물관 온라인 사전예약 후 교육동 1층에서 예약을 확인합니다. 보호자와 어린이 등 모든 이용자가 예약해야 합니다.', '확인한 2026년 주간 회차는 보호자 동반 연나이 3~9세를 기준으로 하며, 형제자매 동반 예외가 있습니다. 연령은 고정 월령이 아니므로 방문할 회차의 출생연도 기준과 증빙을 확인해 주세요.', '미래 회차의 운영·잔여석과 2027년 연령 기준은 공식 예약 화면에서 확인해 주세요.', '3층은 보호자와 어린이 모두 양말을 착용해 주세요.', '관람 대상은 어린이박물관 공식 안내와 방문 회차의 예약 조건을 함께 확인해 주세요.']::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-1368581bd84639764ed13139' AND NOT (operating_hours_text IS NOT DISTINCT FROM '서울공예박물관 어린이박물관은 화~일 10:00~17:50에 운영하며 월요일·1월 1일·지정일은 휴관합니다. 확인한 주간 운영은 화~일 10:00/13:10/14:50/16:30부터 80분입니다.' AND stroller_details IS NOT DISTINCT FROM NULL AND nursing_room_details IS NOT DISTINCT FROM '수유실은 교육동 4층과 전시3동 1층에 있습니다.' AND parking_details IS NOT DISTINCT FROM '박물관 주차는 장애인 공간만 운영합니다. 일반 차량은 외부 주차장을 이용해 주세요.' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY['무료이며 어린이박물관 온라인 사전예약 후 교육동 1층에서 예약을 확인합니다. 보호자와 어린이 등 모든 이용자가 예약해야 합니다.', '확인한 2026년 주간 회차는 보호자 동반 연나이 3~9세를 기준으로 하며, 형제자매 동반 예외가 있습니다. 연령은 고정 월령이 아니므로 방문할 회차의 출생연도 기준과 증빙을 확인해 주세요.', '미래 회차의 운영·잔여석과 2027년 연령 기준은 공식 예약 화면에서 확인해 주세요.', '3층은 보호자와 어린이 모두 양말을 착용해 주세요.', '관람 대상은 어린이박물관 공식 안내와 방문 회차의 예약 조건을 함께 확인해 주세요.']::text[]) AS expected(note) ORDER BY note COLLATE "C"));

UPDATE public.events
SET stroller_details = '한성백제박물관 본관 유모차 무료 대여',
    nursing_room_details = '본관 지하 1층 아기쉼터(수유실)',
    parking_details = '본관 지하 2·3층 유료 주차장',
    visit_notes = ARRAY[]::text[],
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-5b58d241759c1c355477f9a5' AND NOT (operating_hours_text IS NOT DISTINCT FROM NULL AND stroller_details IS NOT DISTINCT FROM '한성백제박물관 본관 유모차 무료 대여' AND nursing_room_details IS NOT DISTINCT FROM '본관 지하 1층 아기쉼터(수유실)' AND parking_details IS NOT DISTINCT FROM '본관 지하 2·3층 유료 주차장' AND ARRAY(SELECT note FROM unnest(visit_notes) AS notes(note) ORDER BY note COLLATE "C") IS NOT DISTINCT FROM ARRAY(SELECT note FROM unnest(ARRAY[]::text[]) AS expected(note) ORDER BY note COLLATE "C"));

COMMIT;
