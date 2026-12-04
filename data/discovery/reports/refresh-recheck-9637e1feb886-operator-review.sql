-- PR #11 operator review. Apply after the existing Prisma migrations and
-- both preceding PR #11 data SQL files (original refresh, then follow-up).
-- Requires visit_notes and needs_recheck columns. Do not replay prior SQL.
-- Baseline catalog commit: bd24232be21e5d71a7ff74baf176d6ee0afd2ff4
-- Abort the entire transaction on a missing identity or unexpected edited value.
-- Already-applied values are accepted; exact replay does not refresh timestamps.
BEGIN;

LOCK TABLE public.events IN SHARE ROW EXCLUSIVE MODE;

DO $reviewed_patch$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-ce2dc366a355' AND "source" IS NOT DISTINCT FROM 'nfm_kids' AND "source_event_id" IS NOT DISTINCT FROM 'admission' AND "csv_sequence" IS NOT DISTINCT FROM 9) THEN
    RAISE EXCEPTION 'Missing or changed event identity: nfm-kids-ce2dc366a355';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-ce2dc366a355' AND NOT ("age_max_months" IS NOT DISTINCT FROM 144 OR "age_max_months" IS NOT DISTINCT FROM NULL)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: nfm-kids-ce2dc366a355:age_max_months';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-ce2dc366a355' AND NOT ("age_min_months" IS NOT DISTINCT FROM 0 OR "age_min_months" IS NOT DISTINCT FROM NULL)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: nfm-kids-ce2dc366a355:age_min_months';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-ce2dc366a355' AND NOT ("needs_recheck" IS NOT DISTINCT FROM TRUE OR "needs_recheck" IS NOT DISTINCT FROM FALSE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: nfm-kids-ce2dc366a355:needs_recheck';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-ce2dc366a355' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['연령 제한은 없으며 유아부터 초등학교 3학년까지 관람을 권장합니다. 기존 보호자 동반 조건은 적용됩니다.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: nfm-kids-ce2dc366a355:visit_notes';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-46cfe0b823d7' AND "source" IS NOT DISTINCT FROM 'namu' AND "source_event_id" IS NOT DISTINCT FROM 'admission' AND "csv_sequence" IS NOT DISTINCT FROM 11) THEN
    RAISE EXCEPTION 'Missing or changed event identity: namu-46cfe0b823d7';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-46cfe0b823d7' AND NOT ("age_max_months" IS NOT DISTINCT FROM 155 OR "age_max_months" IS NOT DISTINCT FROM NULL)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: namu-46cfe0b823d7:age_max_months';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-46cfe0b823d7' AND NOT ("age_min_months" IS NOT DISTINCT FROM 0 OR "age_min_months" IS NOT DISTINCT FROM NULL)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: namu-46cfe0b823d7:age_min_months';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-46cfe0b823d7' AND NOT ("needs_recheck" IS NOT DISTINCT FROM TRUE OR "needs_recheck" IS NOT DISTINCT FROM FALSE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: namu-46cfe0b823d7:needs_recheck';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-46cfe0b823d7' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['입장 연령 제한은 없으며, 만 4세 이하 영유아는 무료입니다.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: namu-46cfe0b823d7:visit_notes';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-929f262e1ec3' AND "source" IS NOT DISTINCT FROM 'nfm_kids' AND "source_event_id" IS NOT DISTINCT FROM 'education-13916' AND "csv_sequence" IS NOT DISTINCT FROM 193) THEN
    RAISE EXCEPTION 'Missing or changed event identity: nfm-kids-929f262e1ec3';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-929f262e1ec3' AND NOT ("needs_recheck" IS NOT DISTINCT FROM TRUE OR "needs_recheck" IS NOT DISTINCT FROM FALSE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: nfm-kids-929f262e1ec3:needs_recheck';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-80d7d26e11d1' AND "source" IS NOT DISTINCT FROM 'namu' AND "source_event_id" IS NOT DISTINCT FROM 'exhibition-event-current-093c6972ccf7f560217d' AND "csv_sequence" IS NOT DISTINCT FROM 218) THEN
    RAISE EXCEPTION 'Missing or changed event identity: namu-80d7d26e11d1';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-80d7d26e11d1' AND NOT ("needs_recheck" IS NOT DISTINCT FROM TRUE OR "needs_recheck" IS NOT DISTINCT FROM FALSE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: namu-80d7d26e11d1:needs_recheck';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-80d7d26e11d1' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['전시 자체의 별도 연령 제한은 없으며, 서대문자연사박물관 관람 기준을 따릅니다.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: namu-80d7d26e11d1:visit_notes';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-01933f33b291' AND "source" IS NOT DISTINCT FROM 'namu' AND "source_event_id" IS NOT DISTINCT FROM 'exhibition-special-current-238a5e5c5f1091737301' AND "csv_sequence" IS NOT DISTINCT FROM 219) THEN
    RAISE EXCEPTION 'Missing or changed event identity: namu-01933f33b291';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-01933f33b291' AND NOT ("needs_recheck" IS NOT DISTINCT FROM TRUE OR "needs_recheck" IS NOT DISTINCT FROM FALSE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: namu-01933f33b291:needs_recheck';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-01933f33b291' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['전시 자체의 별도 연령 제한은 없으며, 서대문자연사박물관 관람 기준을 따릅니다.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: namu-01933f33b291:visit_notes';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-c407d73d3456faf50075cc29' AND "source" IS NOT DISTINCT FROM 'external:mediahub.seoul.go.kr' AND "source_event_id" IS NOT DISTINCT FROM 'c407d73d3456faf50075cc29' AND "csv_sequence" IS NOT DISTINCT FROM 251) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-c407d73d3456faf50075cc29';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-c407d73d3456faf50075cc29' AND NOT ("needs_recheck" IS NOT DISTINCT FROM TRUE OR "needs_recheck" IS NOT DISTINCT FROM FALSE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-c407d73d3456faf50075cc29:needs_recheck';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-c407d73d3456faf50075cc29' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY[]::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['전시 입장 연령 제한은 없으며, 활동지는 유아용과 초등학생용으로 나뉩니다.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-c407d73d3456faf50075cc29:visit_notes';
  END IF;
END;
$reviewed_patch$;

UPDATE public.events
SET
  "age_max_months" = NULL,
  "age_min_months" = NULL,
  "needs_recheck" = FALSE,
  "visit_notes" = ARRAY['연령 제한은 없으며 유아부터 초등학교 3학년까지 관람을 권장합니다. 기존 보호자 동반 조건은 적용됩니다.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-ce2dc366a355' AND ("age_max_months" IS DISTINCT FROM NULL OR "age_min_months" IS DISTINCT FROM NULL OR "needs_recheck" IS DISTINCT FROM FALSE OR "visit_notes" IS DISTINCT FROM ARRAY['연령 제한은 없으며 유아부터 초등학교 3학년까지 관람을 권장합니다. 기존 보호자 동반 조건은 적용됩니다.']::text[]);

UPDATE public.events
SET
  "age_max_months" = NULL,
  "age_min_months" = NULL,
  "needs_recheck" = FALSE,
  "visit_notes" = ARRAY['입장 연령 제한은 없으며, 만 4세 이하 영유아는 무료입니다.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-46cfe0b823d7' AND ("age_max_months" IS DISTINCT FROM NULL OR "age_min_months" IS DISTINCT FROM NULL OR "needs_recheck" IS DISTINCT FROM FALSE OR "visit_notes" IS DISTINCT FROM ARRAY['입장 연령 제한은 없으며, 만 4세 이하 영유아는 무료입니다.']::text[]);

UPDATE public.events
SET
  "needs_recheck" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-929f262e1ec3' AND ("needs_recheck" IS DISTINCT FROM FALSE);

UPDATE public.events
SET
  "needs_recheck" = FALSE,
  "visit_notes" = ARRAY['전시 자체의 별도 연령 제한은 없으며, 서대문자연사박물관 관람 기준을 따릅니다.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-80d7d26e11d1' AND ("needs_recheck" IS DISTINCT FROM FALSE OR "visit_notes" IS DISTINCT FROM ARRAY['전시 자체의 별도 연령 제한은 없으며, 서대문자연사박물관 관람 기준을 따릅니다.']::text[]);

UPDATE public.events
SET
  "needs_recheck" = FALSE,
  "visit_notes" = ARRAY['전시 자체의 별도 연령 제한은 없으며, 서대문자연사박물관 관람 기준을 따릅니다.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-01933f33b291' AND ("needs_recheck" IS DISTINCT FROM FALSE OR "visit_notes" IS DISTINCT FROM ARRAY['전시 자체의 별도 연령 제한은 없으며, 서대문자연사박물관 관람 기준을 따릅니다.']::text[]);

UPDATE public.events
SET
  "needs_recheck" = FALSE,
  "visit_notes" = ARRAY['전시 입장 연령 제한은 없으며, 활동지는 유아용과 초등학생용으로 나뉩니다.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-c407d73d3456faf50075cc29' AND ("needs_recheck" IS DISTINCT FROM FALSE OR "visit_notes" IS DISTINCT FROM ARRAY['전시 입장 연령 제한은 없으며, 활동지는 유아용과 초등학생용으로 나뉩니다.']::text[]);

COMMIT;
