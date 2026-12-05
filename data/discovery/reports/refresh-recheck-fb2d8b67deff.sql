-- No schema changes (DDL) required; apply existing Prisma migrations first.

-- Review before executing. New events are published; existing DB-owned fields are preserved.

BEGIN;

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://baekjemuseum.seoul.go.kr/dreamvillage/']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-0a10016b02f715da5917c5ed';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.culture.go.kr/portal/cltInfo/oneCltInfo/oneCltInfoView.do?menuNo=200010&pblprfrSn=407036']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-1368581bd84639764ed13139';

COMMIT;
