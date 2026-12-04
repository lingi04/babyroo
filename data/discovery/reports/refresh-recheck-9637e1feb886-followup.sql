-- Incremental follow-up for PR #11. Apply its original refresh SQL first; do not replay it.
-- Prerequisite: apply the existing visit_notes migration.
-- Baseline catalog commit: 6771c83674b4f15c09bb85398327e44527792b41
-- Abort the entire transaction on a missing identity or unexpected edited value.
-- Already-applied values are accepted; exact replay does not refresh timestamps.
BEGIN;

LOCK TABLE public.events IN SHARE ROW EXCLUSIVE MODE;

DO $reviewed_patch$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-856f90572864' AND "source" IS NOT DISTINCT FROM 'nfm_kids' AND "source_event_id" IS NOT DISTINCT FROM 'education-13909' AND "csv_sequence" IS NOT DISTINCT FROM 3) THEN
    RAISE EXCEPTION 'Missing or changed event identity: nfm-kids-856f90572864';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-856f90572864' AND NOT ("age_max_months" IS NOT DISTINCT FROM 131 OR "age_max_months" IS NOT DISTINCT FROM NULL)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: nfm-kids-856f90572864:age_max_months';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-856f90572864' AND NOT ("age_min_months" IS NOT DISTINCT FROM 72 OR "age_min_months" IS NOT DISTINCT FROM NULL)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: nfm-kids-856f90572864:age_min_months';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-856f90572864' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['‘총총! 별이 빛나는 밤’: 2017~2019년생 대상, 2026년 12월 31일까지 화·목 13:50에 진행(공휴일 제외).', '‘숨어 있는 유물을 찾아라!’: 2020~2021년생 대상, 2026년 5월 7일 종료.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: nfm-kids-856f90572864:visit_notes';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-929f262e1ec3' AND "source" IS NOT DISTINCT FROM 'nfm_kids' AND "source_event_id" IS NOT DISTINCT FROM 'education-13916' AND "csv_sequence" IS NOT DISTINCT FROM 193) THEN
    RAISE EXCEPTION 'Missing or changed event identity: nfm-kids-929f262e1ec3';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-929f262e1ec3' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['단체 사전 신청: 인터넷 선착순 접수 → 전화로 접수 확인 → 참가신청서 이메일 제출.', '공식 신청 페이지에 표시된 추가 회차: 2026년 12월 10일 09:00~11:30, 12월 17일 10:00~12:00. 접수 및 잔여 자리 여부는 신청 페이지에서 확인하세요.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: nfm-kids-929f262e1ec3:visit_notes';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-05fc74a3d5c243dbc0718be7' AND "source" IS NOT DISTINCT FROM 'external:www.sejongpac.or.kr' AND "source_event_id" IS NOT DISTINCT FROM '05fc74a3d5c243dbc0718be7' AND "csv_sequence" IS NOT DISTINCT FROM 252) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-05fc74a3d5c243dbc0718be7';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-05fc74a3d5c243dbc0718be7' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-05fc74a3d5c243dbc0718be7:visit_notes';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-74eb611ab04986b6f376f9cc' AND "source" IS NOT DISTINCT FROM 'external:www.sejongpac.or.kr' AND "source_event_id" IS NOT DISTINCT FROM '74eb611ab04986b6f376f9cc' AND "csv_sequence" IS NOT DISTINCT FROM 257) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-74eb611ab04986b6f376f9cc';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-74eb611ab04986b6f376f9cc' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-74eb611ab04986b6f376f9cc:visit_notes';
  END IF;
END;
$reviewed_patch$;

UPDATE public.events
SET
  "age_max_months" = NULL,
  "age_min_months" = NULL,
  "visit_notes" = ARRAY['‘총총! 별이 빛나는 밤’: 2017~2019년생 대상, 2026년 12월 31일까지 화·목 13:50에 진행(공휴일 제외).', '‘숨어 있는 유물을 찾아라!’: 2020~2021년생 대상, 2026년 5월 7일 종료.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-856f90572864' AND ("age_max_months" IS DISTINCT FROM NULL OR "age_min_months" IS DISTINCT FROM NULL OR "visit_notes" IS DISTINCT FROM ARRAY['‘총총! 별이 빛나는 밤’: 2017~2019년생 대상, 2026년 12월 31일까지 화·목 13:50에 진행(공휴일 제외).', '‘숨어 있는 유물을 찾아라!’: 2020~2021년생 대상, 2026년 5월 7일 종료.']::text[]);

UPDATE public.events
SET
  "visit_notes" = ARRAY['단체 사전 신청: 인터넷 선착순 접수 → 전화로 접수 확인 → 참가신청서 이메일 제출.', '공식 신청 페이지에 표시된 추가 회차: 2026년 12월 10일 09:00~11:30, 12월 17일 10:00~12:00. 접수 및 잔여 자리 여부는 신청 페이지에서 확인하세요.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-929f262e1ec3' AND ("visit_notes" IS DISTINCT FROM ARRAY['단체 사전 신청: 인터넷 선착순 접수 → 전화로 접수 확인 → 참가신청서 이메일 제출.', '공식 신청 페이지에 표시된 추가 회차: 2026년 12월 10일 09:00~11:30, 12월 17일 10:00~12:00. 접수 및 잔여 자리 여부는 신청 페이지에서 확인하세요.']::text[]);

UPDATE public.events
SET
  "visit_notes" = ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-05fc74a3d5c243dbc0718be7' AND ("visit_notes" IS DISTINCT FROM ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.']::text[]);

UPDATE public.events
SET
  "visit_notes" = ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-74eb611ab04986b6f376f9cc' AND ("visit_notes" IS DISTINCT FROM ARRAY['세종문화티켓 일반 약관상 당일 잔여석이 있으면 공연장 매표소에서 구매할 수 있습니다. 이 공연의 현장 판매 및 잔여석은 공연장에 확인하세요.']::text[]);

COMMIT;
