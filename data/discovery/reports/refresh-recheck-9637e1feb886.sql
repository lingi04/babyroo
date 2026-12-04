-- No schema changes (DDL) required; apply existing Prisma migrations first.

-- Review before executing. New events are published; existing DB-owned fields are preserved.

BEGIN;

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.nfm.go.kr/kids/nfmkid/education/selectEducation.do?e_seq=13909&pageIndex=1&subType=I']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "summary" = '어린이박물관 상설전시 연계 체험입니다. 2020~2021년생 유물 찾기는 5월 7일까지, 2017~2019년생 빛공해 미션은 12월 31일까지 운영한다고 안내합니다. 상설전 4회차 예약자를 대상으로 13:40에 현장 접수합니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-856f90572864';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.nfm.go.kr/home/subIndex/1196.do']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-ce2dc366a355';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/bbs/participation_faq/list']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "stroller_friendly" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-46cfe0b823d7';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.nfm.go.kr/user/eduPlan/home/85/dataView.do?eduPlanIdx=3005']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-929f262e1ec3';

UPDATE public.events
SET
  "indoor" = TRUE,
  "needs_recheck" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-ecb08e737059b0e653dab24e';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.seoul.go.kr/seoulgallery/eng/index.do']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "indoor" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-c407d73d3456faf50075cc29';

UPDATE public.events
SET
  "age_min_months" = NULL,
  "age_year_basis" = 'unspecified',
  "age_year_min" = 7,
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.culture.go.kr/portal/cltInfo/oneCltInfo/oneCltInfoView.do?menuNo=200010&pblprfrSn=402377']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-05fc74a3d5c243dbc0718be7';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://popga.co.kr/content/magazine/648']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-83f1620860592cbe1c4cdeb5';

UPDATE public.events
SET
  "age_min_months" = NULL,
  "age_year_basis" = 'unspecified',
  "age_year_min" = 4,
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.sejongpac.or.kr/portal/performance/performance/performTicket.do?menuNo=200320&performIdx=37726']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-74eb611ab04986b6f376f9cc';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.jnfac.or.kr/app/show/view/17556']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-culture-bdb26fa2d83e';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.museum.go.kr/CHILDENG/contents/CE102000000.do']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://culture.seoul.go.kr/culture/culture/cultureEvent/view.do?cultcode=160085&menuNo=200110']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-1368581bd84639764ed13139';

COMMIT;
