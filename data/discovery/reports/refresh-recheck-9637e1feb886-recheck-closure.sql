-- PR #11 recheck closure. Apply existing migrations and preceding PR #11 SQL in order.
-- Requires needs_recheck. Do not replay prior SQL.
-- Baseline catalog commit: 55184cbf7bdce87793b963640a2c5e2c1dfd9fe2
-- Abort the entire transaction on a missing identity or unexpected edited value.
-- Already-applied values are accepted; exact replay does not refresh timestamps.
BEGIN;

LOCK TABLE public.events IN SHARE ROW EXCLUSIVE MODE;

DO $reviewed_patch$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-856f90572864' AND "source" IS NOT DISTINCT FROM 'nfm_kids' AND "source_event_id" IS NOT DISTINCT FROM 'education-13909' AND "csv_sequence" IS NOT DISTINCT FROM 3) THEN
    RAISE EXCEPTION 'Missing or changed event identity: nfm-kids-856f90572864';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-856f90572864' AND NOT ("needs_recheck" IS NOT DISTINCT FROM TRUE OR "needs_recheck" IS NOT DISTINCT FROM FALSE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: nfm-kids-856f90572864:needs_recheck';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-83f1620860592cbe1c4cdeb5' AND "source" IS NOT DISTINCT FROM 'external:www.jfac.or.kr' AND "source_event_id" IS NOT DISTINCT FROM '83f1620860592cbe1c4cdeb5' AND "csv_sequence" IS NOT DISTINCT FROM 256) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-83f1620860592cbe1c4cdeb5';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-83f1620860592cbe1c4cdeb5' AND NOT ("needs_recheck" IS NOT DISTINCT FROM TRUE OR "needs_recheck" IS NOT DISTINCT FROM FALSE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-83f1620860592cbe1c4cdeb5:needs_recheck';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6' AND "source" IS NOT DISTINCT FROM 'external:www.museum.go.kr' AND "source_event_id" IS NOT DISTINCT FROM 'd0a7e6aa008acd1e018bafb6' AND "csv_sequence" IS NOT DISTINCT FROM 259) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-d0a7e6aa008acd1e018bafb6';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6' AND NOT ("needs_recheck" IS NOT DISTINCT FROM TRUE OR "needs_recheck" IS NOT DISTINCT FROM FALSE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-d0a7e6aa008acd1e018bafb6:needs_recheck';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND "source" IS NOT DISTINCT FROM 'external:facility.ticketlink.co.kr' AND "source_event_id" IS NOT DISTINCT FROM '117f6b85d4af9732ab01d135' AND "csv_sequence" IS NOT DISTINCT FROM 260) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-117f6b85d4af9732ab01d135';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND NOT ("needs_recheck" IS NOT DISTINCT FROM TRUE OR "needs_recheck" IS NOT DISTINCT FROM FALSE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-117f6b85d4af9732ab01d135:needs_recheck';
  END IF;
END;
$reviewed_patch$;

UPDATE public.events
SET
  "needs_recheck" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-856f90572864' AND ("needs_recheck" IS DISTINCT FROM FALSE);

UPDATE public.events
SET
  "needs_recheck" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-83f1620860592cbe1c4cdeb5' AND ("needs_recheck" IS DISTINCT FROM FALSE);

UPDATE public.events
SET
  "needs_recheck" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6' AND ("needs_recheck" IS DISTINCT FROM FALSE);

UPDATE public.events
SET
  "needs_recheck" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND ("needs_recheck" IS DISTINCT FROM FALSE);

COMMIT;
