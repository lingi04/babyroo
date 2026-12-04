-- No schema changes (DDL) required; apply existing Prisma migrations first.

-- Review before executing. New events are published; existing DB-owned fields are preserved.

BEGIN;

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.mcst.go.kr/site/s_culture/culture/cultureView.jsp?pSeq=76652']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-05fc74a3d5c243dbc0718be7';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://culture.seoul.go.kr/culture/culture/cultureEvent/view.do?cultcode=160158&menuNo=200008']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-0a10016b02f715da5917c5ed';

UPDATE public.events
SET
  "summary" = '왕자가 된 호두까기인형과 클라라는 눈송이 요정들의 축복 속에 사슴 썰매를 타고 환상의 나라로 여행을 떠난다. 초콜릿, 사탕 등 과자를 의인화한 세계 각국의 개성있는 민속춤이 펼쳐진다. 2022년생 및 이전 출생자만 관람할 수 있습니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-74eb611ab04986b6f376f9cc';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://artgram.kr/art-event/jnfac_20261202/']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-culture-bdb26fa2d83e';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://mediahub.seoul.go.kr/archives/2019942']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-1368581bd84639764ed13139';

COMMIT;
