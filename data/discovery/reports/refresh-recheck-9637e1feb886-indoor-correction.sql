-- PR #11 indoor correction. Apply preceding PR #11 SQL first.
-- Baseline catalog commit: 7969b6433c2811a48b31e6c4f87839631750e407
-- Abort the entire transaction on a missing identity or unexpected edited value.
-- Already-applied values are accepted; exact replay does not refresh timestamps.
BEGIN;

LOCK TABLE public.events IN SHARE ROW EXCLUSIVE MODE;

DO $reviewed_patch$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-856f90572864' AND "source" IS NOT DISTINCT FROM 'nfm_kids' AND "source_event_id" IS NOT DISTINCT FROM 'education-13909' AND "csv_sequence" IS NOT DISTINCT FROM 3) THEN
    RAISE EXCEPTION 'Missing or changed event identity: nfm-kids-856f90572864';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'nfm-kids-856f90572864' AND NOT ("indoor" IS NOT DISTINCT FROM NULL OR "indoor" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: nfm-kids-856f90572864:indoor';
  END IF;
END;
$reviewed_patch$;

UPDATE public.events
SET
  "indoor" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-856f90572864' AND ("indoor" IS DISTINCT FROM TRUE);

COMMIT;
