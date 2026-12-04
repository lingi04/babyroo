-- PR #11 visitor-facing admission copy. Apply preceding PR #11 SQL first.
-- Requires visit_notes. Do not replay prior SQL.
-- Baseline catalog commit: 46ff4063fbc2c5f574ee1536c2e3379b3d33c8c1
-- Abort the entire transaction on a missing identity or unexpected edited value.
-- Already-applied values are accepted; exact replay does not refresh timestamps.
BEGIN;

LOCK TABLE public.events IN SHARE ROW EXCLUSIVE MODE;

DO $reviewed_patch$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-80d7d26e11d1' AND "source" IS NOT DISTINCT FROM 'namu' AND "source_event_id" IS NOT DISTINCT FROM 'exhibition-event-current-093c6972ccf7f560217d' AND "csv_sequence" IS NOT DISTINCT FROM 218) THEN
    RAISE EXCEPTION 'Missing or changed event identity: namu-80d7d26e11d1';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-80d7d26e11d1' AND NOT ("price_text" IS NOT DISTINCT FROM '박물관 관람료 적용' OR "price_text" IS NOT DISTINCT FROM '개인 관람료(만 나이): 4세 이하·65세 이상 무료, 5~12세 3,000원, 13~18세 4,000원, 19~64세 7,000원')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: namu-80d7d26e11d1:price_text';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-80d7d26e11d1' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY['전시 자체의 별도 연령 제한은 없으며, 서대문자연사박물관 관람 기준을 따릅니다.']::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['나이에 상관없이 관람할 수 있어요. 사전 예매는 받지 않으며, 입장권은 박물관 현장에서 발권해 주세요.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: namu-80d7d26e11d1:visit_notes';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-01933f33b291' AND "source" IS NOT DISTINCT FROM 'namu' AND "source_event_id" IS NOT DISTINCT FROM 'exhibition-special-current-238a5e5c5f1091737301' AND "csv_sequence" IS NOT DISTINCT FROM 219) THEN
    RAISE EXCEPTION 'Missing or changed event identity: namu-01933f33b291';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-01933f33b291' AND NOT ("price_text" IS NOT DISTINCT FROM '박물관 관람료 적용' OR "price_text" IS NOT DISTINCT FROM '개인 관람료(만 나이): 4세 이하·65세 이상 무료, 5~12세 3,000원, 13~18세 4,000원, 19~64세 7,000원')) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: namu-01933f33b291:price_text';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'namu-01933f33b291' AND NOT ("visit_notes" IS NOT DISTINCT FROM ARRAY['전시 자체의 별도 연령 제한은 없으며, 서대문자연사박물관 관람 기준을 따릅니다.']::text[] OR "visit_notes" IS NOT DISTINCT FROM ARRAY['나이에 상관없이 관람할 수 있어요. 사전 예매는 받지 않으며, 입장권은 박물관 현장에서 발권해 주세요.']::text[])) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: namu-01933f33b291:visit_notes';
  END IF;
END;
$reviewed_patch$;

UPDATE public.events
SET
  "price_text" = '개인 관람료(만 나이): 4세 이하·65세 이상 무료, 5~12세 3,000원, 13~18세 4,000원, 19~64세 7,000원',
  "visit_notes" = ARRAY['나이에 상관없이 관람할 수 있어요. 사전 예매는 받지 않으며, 입장권은 박물관 현장에서 발권해 주세요.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-80d7d26e11d1' AND ("price_text" IS DISTINCT FROM '개인 관람료(만 나이): 4세 이하·65세 이상 무료, 5~12세 3,000원, 13~18세 4,000원, 19~64세 7,000원' OR "visit_notes" IS DISTINCT FROM ARRAY['나이에 상관없이 관람할 수 있어요. 사전 예매는 받지 않으며, 입장권은 박물관 현장에서 발권해 주세요.']::text[]);

UPDATE public.events
SET
  "price_text" = '개인 관람료(만 나이): 4세 이하·65세 이상 무료, 5~12세 3,000원, 13~18세 4,000원, 19~64세 7,000원',
  "visit_notes" = ARRAY['나이에 상관없이 관람할 수 있어요. 사전 예매는 받지 않으며, 입장권은 박물관 현장에서 발권해 주세요.']::text[],
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-01933f33b291' AND ("price_text" IS DISTINCT FROM '개인 관람료(만 나이): 4세 이하·65세 이상 무료, 5~12세 3,000원, 13~18세 4,000원, 19~64세 7,000원' OR "visit_notes" IS DISTINCT FROM ARRAY['나이에 상관없이 관람할 수 있어요. 사전 예매는 받지 않으며, 입장권은 박물관 현장에서 발권해 주세요.']::text[]);

COMMIT;
