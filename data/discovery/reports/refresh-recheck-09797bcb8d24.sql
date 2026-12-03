-- No schema changes (DDL) required; apply existing Prisma migrations first.

-- Review before executing. New events are published; existing DB-owned fields are preserved.

BEGIN;

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.nfm.go.kr/kids/main.do']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'nfm-kids-ce2dc366a355';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.dikidiki.co.kr/facility_info.do']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'dikidiki-3be712ce058b';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/contents/guide_info_time', 'https://namu.sdm.go.kr/web/main/contents/museum_introduction_2']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "nursing_room" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-46cfe0b823d7';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.policemuseum.go.kr/pm_reservation_new/tourguide.asp']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "nursing_room" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-692deed7e533';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.museum.go.kr/CHILD/contents/C0102000000.do', 'https://www.museum.go.kr/CHILD/contents/C0202000000.do?schM=view&exT=&schExiId=23', 'https://www.museum.go.kr/MUSEUM/contents/M0104010000.do']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-0563099e15b4';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://aquarium.lotteworld.com/facilities/floor-info/list?selectedTab=HQ00301&selectedFloor=HQ00101&selectedFloorName=B1F&selectedTabName=Exhibition+Facilities&viewMode=list', 'https://aquarium.lotteworld.com/usage-guide/service/operation-information/list', 'https://aquarium.lotteworld.com/price/ticket/price']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-27571018fdf4';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://arisu.seoul.go.kr/home/sub?menukey=7533', 'https://arisu.seoul.go.kr/home/sub?menukey=7531']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "indoor" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-6fed95eedc42';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.swr.or.kr/museum/cpage/contents/C0002.do?menu_cd=C0002']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-8f6e028cdf48';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://seoulchildrensmuseum.org/reservation/viewAdmission.do', 'https://seoulchildrensmuseum.org/reservation/individualregistration.do']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "needs_recheck" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-7c152da04a57';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.visitsealife.com/coex-seoul/plan-your-visit/information/help-center/', 'https://www.visitsealife.com/coex-seoul/tickets-passes/']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "guardian_required" = TRUE,
  "needs_recheck" = FALSE,
  "reservation_required" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-8aca213df603';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.warmemo.or.kr:8443/Kids/K20000/K20100/html']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "stroller_friendly" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-family-venues-2bc00e59fb78';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/contents/guide_info_fee', 'https://namu.sdm.go.kr/web/main/contents/guide_info_time']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "indoor" = TRUE,
  "price_type" = 'paid',
  "reservation_required" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-80d7d26e11d1';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/contents/guide_info_fee', 'https://namu.sdm.go.kr/web/main/contents/guide_info_time']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "indoor" = TRUE,
  "price_type" = 'paid',
  "reservation_required" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-01933f33b291';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.sciencecenter.go.kr/csc/', 'https://jeonsimap.com/venue/%EA%B5%AD%EB%A6%BD%EC%96%B4%EB%A6%B0%EC%9D%B4%EA%B3%BC%ED%95%99%EA%B4%80/']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "price_text" = '성인 2,000원, 청소년·초등학생 1,000원, 연나이 6세 이하 무료',
  "reservation_required" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-57644efdf34470f6dd53ccf7';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.sejongpac.or.kr/portal/bbs/B0000065/view.do?nttId=50066&menuNo=200568&pageIndex=1']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-ecb08e737059b0e653dab24e';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.seoul.go.kr/seoulgallery/www/bbs/view.do?key=2509020018&pstSn=881']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-c407d73d3456faf50075cc29';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://classicbiz.kr/View.aspx?No=4324920']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-05fc74a3d5c243dbc0718be7';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://mediahub.seoul.go.kr/archives/2020125']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-0a10016b02f715da5917c5ed';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://yongsanculture.or.kr/site/main/performance/FESTIVAL/view/237']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-06574c2afa42d6e9073a9bd1';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://dongnemudae.com/p/PF304831']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "summary" = '선물 공장에서 산타가 사라지자 여섯 요정이 사람들 세상으로 찾아 나섭니다. 도시의 소리와 요정들의 모험을 밴드 신나는섬의 라이브 연주로 들려주는 가족극입니다.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-83f1620860592cbe1c4cdeb5';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://www.sejongpac.or.kr/portal/performance/performance/performTicket.do?menuNo=200004&performIdx=37726', 'https://sejongpac.or.kr/portal/main/contents.do?menuNo=200352']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-74eb611ab04986b6f376f9cc';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://yeyak.seoul.go.kr/web/reservation/selectReservView.do?rsv_svc_id=S240318163200931852']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-culture-bdb26fa2d83e';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://mvcm.museum.go.kr/CHILD/contents/C0104010000.do', 'https://www.museum.go.kr/CHILD/contents/C0102000000.do', 'https://www.museum.go.kr/MUSEUM/contents/M0104010000.do']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "guardian_required" = TRUE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-d0a7e6aa008acd1e018bafb6';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://booking.naver.com/booking/12/bizes/1760721?theme=place&service-target=map-pc&lang=ko&area=bmp&map-search=1']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-117f6b85d4af9732ab01d135';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://craftmuseum.seoul.go.kr/chimsm/exhibit/plan/view/204', 'https://craftmuseum.seoul.go.kr/chimsm/introduce']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-1368581bd84639764ed13139';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/contents/guide_directions_subway']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-363252d238ea';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/education/tour/list']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  "needs_recheck" = FALSE,
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-8f56e70ef980';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/bbs/newsevent_news_notice/60488']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-5922c5ee552d';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/bbs/newsevent_news_notice/60488']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-6e64ab82da03';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/bbs/newsevent_news_notice/60488']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-2e234db2f824';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/contents/guide_directions_subway']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-7bb7a35d4d38';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/contents/guide_directions_subway']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-de6fe3c51f94';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/education/tour/list?calYear=2026&calMonth=12']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-be154c358d48';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/education/tour/list?calYear=2026&calMonth=12']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-1e31ae308fdc';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/education/tour/list?calYear=2026&calMonth=12']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-6569e645dcdf';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/education/tour/list?calYear=2026&calMonth=12']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-be302ed29712';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/education/tour/list?calYear=2026&calMonth=12']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-5798dcc7f283';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://namu.sdm.go.kr/web/main/education/tour/list?calYear=2026&calMonth=12']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-5c0a8a39fb5d';

UPDATE public.events
SET
  "evidence_urls" = ARRAY(SELECT url FROM unnest("evidence_urls" || ARRAY['https://yeyak.seoul.go.kr/web/reservation/selectReservView.do?rsv_svc_id=S261109140548424901&currentPage=1']::text[]) WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position)),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-5b58d241759c1c355477f9a5';

COMMIT;
