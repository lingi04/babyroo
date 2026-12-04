-- Prerequisite: deploy visit_notes/visit_policy migration before applying.
-- Reviewed venue amenities for the two Baekje museum locations, Times Square, and SeMoCA.
-- Baseline catalog commit: 399027375c0d29f208d4d49fdffbf105e676a931
-- Abort the entire transaction on a missing identity or unexpected amenity value.
-- Append new evidence and visit notes to current DB arrays, keeping existing entries.
-- Already-applied values are accepted; exact replay does not refresh timestamps.
BEGIN;

LOCK TABLE public.events IN SHARE ROW EXCLUSIVE MODE;

DO $reviewed_patch$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND "source" IS NOT DISTINCT FROM 'external:baekjemuseum.seoul.go.kr' AND "source_event_id" IS NOT DISTINCT FROM '0a10016b02f715da5917c5ed' AND "csv_sequence" IS NOT DISTINCT FROM 253) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-0a10016b02f715da5917c5ed';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND NOT ("indoor" IS NOT DISTINCT FROM NULL OR "indoor" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-0a10016b02f715da5917c5ed:indoor';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND NOT ("nursing_room" IS NOT DISTINCT FROM NULL OR "nursing_room" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-0a10016b02f715da5917c5ed:nursing_room';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND NOT ("parking" IS NOT DISTINCT FROM NULL OR "parking" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-0a10016b02f715da5917c5ed:parking';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND NOT ("stroller_friendly" IS NOT DISTINCT FROM NULL OR "stroller_friendly" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-0a10016b02f715da5917c5ed:stroller_friendly';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-kids-cafe-e66b9c09efd3' AND "source" IS NOT DISTINCT FROM 'seoul_kids_cafe' AND "source_event_id" IS NOT DISTINCT FROM '2001-SP260101' AND "csv_sequence" IS NOT DISTINCT FROM 170) THEN
    RAISE EXCEPTION 'Missing or changed event identity: seoul-kids-cafe-e66b9c09efd3';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-kids-cafe-e66b9c09efd3' AND NOT ("nursing_room" IS NOT DISTINCT FROM NULL OR "nursing_room" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-kids-cafe-e66b9c09efd3:nursing_room';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-kids-cafe-e66b9c09efd3' AND NOT ("parking" IS NOT DISTINCT FROM NULL OR "parking" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-kids-cafe-e66b9c09efd3:parking';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'seoul-kids-cafe-e66b9c09efd3' AND NOT ("stroller_friendly" IS NOT DISTINCT FROM NULL OR "stroller_friendly" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: seoul-kids-cafe-e66b9c09efd3:stroller_friendly';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-5b58d241759c1c355477f9a5' AND "source" IS NOT DISTINCT FROM 'external:baekjemuseum.seoul.go.kr' AND "source_event_id" IS NOT DISTINCT FROM '5b58d241759c1c355477f9a5' AND "csv_sequence" IS NOT DISTINCT FROM 280) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-5b58d241759c1c355477f9a5';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-5b58d241759c1c355477f9a5' AND NOT ("indoor" IS NOT DISTINCT FROM NULL OR "indoor" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-5b58d241759c1c355477f9a5:indoor';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-5b58d241759c1c355477f9a5' AND NOT ("nursing_room" IS NOT DISTINCT FROM NULL OR "nursing_room" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-5b58d241759c1c355477f9a5:nursing_room';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-5b58d241759c1c355477f9a5' AND NOT ("parking" IS NOT DISTINCT FROM NULL OR "parking" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-5b58d241759c1c355477f9a5:parking';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-5b58d241759c1c355477f9a5' AND NOT ("stroller_friendly" IS NOT DISTINCT FROM NULL OR "stroller_friendly" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-5b58d241759c1c355477f9a5:stroller_friendly';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND "source" IS NOT DISTINCT FROM 'external:facility.ticketlink.co.kr' AND "source_event_id" IS NOT DISTINCT FROM '117f6b85d4af9732ab01d135' AND "csv_sequence" IS NOT DISTINCT FROM 260) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-117f6b85d4af9732ab01d135';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND NOT ("nursing_room" IS NOT DISTINCT FROM NULL OR "nursing_room" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-117f6b85d4af9732ab01d135:nursing_room';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-1368581bd84639764ed13139' AND "source" IS NOT DISTINCT FROM 'external:craftmuseum.seoul.go.kr' AND "source_event_id" IS NOT DISTINCT FROM '1368581bd84639764ed13139' AND "csv_sequence" IS NOT DISTINCT FROM 261) THEN
    RAISE EXCEPTION 'Missing or changed event identity: discovery-1368581bd84639764ed13139';
  END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = 'discovery-1368581bd84639764ed13139' AND NOT ("nursing_room" IS NOT DISTINCT FROM NULL OR "nursing_room" IS NOT DISTINCT FROM TRUE)) THEN
    RAISE EXCEPTION 'Unexpected reviewed field: discovery-1368581bd84639764ed13139:nursing_room';
  END IF;
END;
$reviewed_patch$;

UPDATE public.events
SET
  "evidence_urls" = COALESCE("evidence_urls", ARRAY[]::text[]) || ARRAY(
    SELECT item FROM unnest(ARRAY['https://baekjemuseum.seoul.go.kr/dreamvillage/contents.jsp?mpid=SDM0102000000', 'https://baekjemuseum.seoul.go.kr/dreamvillage/contents.jsp?mpid=SDM0103000000', 'https://korean.visitseoul.net/area/SeoulBaekjeChildrensMuseum/KOPeenv2i', 'https://mediahub.seoul.go.kr/archives/2018417', 'https://baekjemuseum.seoul.go.kr/dreamvillage/board/notice/index.jsp?boardid=SDM0401000000&mmode=content&mpid=SDM0401000000&skin=notice&pid=23594&pg=1&cpage=1']::text[]) WITH ORDINALITY AS added(item, position)
    WHERE NOT (COALESCE("evidence_urls", ARRAY[]::text[]) @> ARRAY[item]) ORDER BY position
  ),
  "indoor" = TRUE,
  "nursing_room" = TRUE,
  "parking" = TRUE,
  "stroller_friendly" = TRUE,
  "visit_notes" = COALESCE("visit_notes", ARRAY[]::text[]) || ARRAY(
    SELECT item FROM unnest(ARRAY['박물관에 수유실이 있으며 유모차를 대여할 수 있습니다. 차량은 올림픽공원 북2문 쪽 P4 주차장을 이용해 주세요.']::text[]) WITH ORDINALITY AS added(item, position)
    WHERE NOT (COALESCE("visit_notes", ARRAY[]::text[]) @> ARRAY[item]) ORDER BY position
  ),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-0a10016b02f715da5917c5ed' AND (NOT (COALESCE("evidence_urls", ARRAY[]::text[]) @> ARRAY['https://baekjemuseum.seoul.go.kr/dreamvillage/contents.jsp?mpid=SDM0102000000', 'https://baekjemuseum.seoul.go.kr/dreamvillage/contents.jsp?mpid=SDM0103000000', 'https://korean.visitseoul.net/area/SeoulBaekjeChildrensMuseum/KOPeenv2i', 'https://mediahub.seoul.go.kr/archives/2018417', 'https://baekjemuseum.seoul.go.kr/dreamvillage/board/notice/index.jsp?boardid=SDM0401000000&mmode=content&mpid=SDM0401000000&skin=notice&pid=23594&pg=1&cpage=1']::text[]) OR "indoor" IS DISTINCT FROM TRUE OR "nursing_room" IS DISTINCT FROM TRUE OR "parking" IS DISTINCT FROM TRUE OR "stroller_friendly" IS DISTINCT FROM TRUE OR NOT (COALESCE("visit_notes", ARRAY[]::text[]) @> ARRAY['박물관에 수유실이 있으며 유모차를 대여할 수 있습니다. 차량은 올림픽공원 북2문 쪽 P4 주차장을 이용해 주세요.']::text[]));

UPDATE public.events
SET
  "evidence_urls" = COALESCE("evidence_urls", ARRAY[]::text[]) || ARRAY(
    SELECT item FROM unnest(ARRAY['https://baekjemuseum.seoul.go.kr/dreamvillage/contents.jsp?mpid=SDM0103000000', 'https://korean.visitseoul.net/area/SeoulBaekjeChildrensMuseum/KOPeenv2i', 'https://mediahub.seoul.go.kr/archives/2018417', 'https://baekjemuseum.seoul.go.kr/dreamvillage/board/notice/index.jsp?boardid=SDM0401000000&mmode=content&mpid=SDM0401000000&skin=notice&pid=23594&pg=1&cpage=1']::text[]) WITH ORDINALITY AS added(item, position)
    WHERE NOT (COALESCE("evidence_urls", ARRAY[]::text[]) @> ARRAY[item]) ORDER BY position
  ),
  "nursing_room" = TRUE,
  "parking" = TRUE,
  "stroller_friendly" = TRUE,
  "visit_notes" = COALESCE("visit_notes", ARRAY[]::text[]) || ARRAY(
    SELECT item FROM unnest(ARRAY['박물관에 수유실이 있으며 유모차를 대여할 수 있습니다. 차량은 올림픽공원 북2문 쪽 P4 주차장을 이용해 주세요.']::text[]) WITH ORDINALITY AS added(item, position)
    WHERE NOT (COALESCE("visit_notes", ARRAY[]::text[]) @> ARRAY[item]) ORDER BY position
  ),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'seoul-kids-cafe-e66b9c09efd3' AND (NOT (COALESCE("evidence_urls", ARRAY[]::text[]) @> ARRAY['https://baekjemuseum.seoul.go.kr/dreamvillage/contents.jsp?mpid=SDM0103000000', 'https://korean.visitseoul.net/area/SeoulBaekjeChildrensMuseum/KOPeenv2i', 'https://mediahub.seoul.go.kr/archives/2018417', 'https://baekjemuseum.seoul.go.kr/dreamvillage/board/notice/index.jsp?boardid=SDM0401000000&mmode=content&mpid=SDM0401000000&skin=notice&pid=23594&pg=1&cpage=1']::text[]) OR "nursing_room" IS DISTINCT FROM TRUE OR "parking" IS DISTINCT FROM TRUE OR "stroller_friendly" IS DISTINCT FROM TRUE OR NOT (COALESCE("visit_notes", ARRAY[]::text[]) @> ARRAY['박물관에 수유실이 있으며 유모차를 대여할 수 있습니다. 차량은 올림픽공원 북2문 쪽 P4 주차장을 이용해 주세요.']::text[]));

UPDATE public.events
SET
  "evidence_urls" = COALESCE("evidence_urls", ARRAY[]::text[]) || ARRAY(
    SELECT item FROM unnest(ARRAY['https://baekjemuseum.seoul.go.kr/m/contents.jsp?mpid=SMM0101000000', 'https://baekjemuseum.seoul.go.kr/contents.jsp?mpid=SBM0109000000', 'https://baekjemuseum.seoul.go.kr/m/board/index.jsp?boardid=SBM0501000000&cpage=15&d_s_que=&mmode=content&mpid=SMM0501000000&pid=21284&skin=board&strsearch=']::text[]) WITH ORDINALITY AS added(item, position)
    WHERE NOT (COALESCE("evidence_urls", ARRAY[]::text[]) @> ARRAY[item]) ORDER BY position
  ),
  "indoor" = TRUE,
  "nursing_room" = TRUE,
  "parking" = TRUE,
  "stroller_friendly" = TRUE,
  "visit_notes" = COALESCE("visit_notes", ARRAY[]::text[]) || ARRAY(
    SELECT item FROM unnest(ARRAY['한성백제박물관 본관에서 유모차를 무료로 대여할 수 있습니다. 지하 1층에 아기쉼터(수유실)가 있고, 지하 2·3층 유료 주차장을 이용할 수 있습니다.']::text[]) WITH ORDINALITY AS added(item, position)
    WHERE NOT (COALESCE("visit_notes", ARRAY[]::text[]) @> ARRAY[item]) ORDER BY position
  ),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-5b58d241759c1c355477f9a5' AND (NOT (COALESCE("evidence_urls", ARRAY[]::text[]) @> ARRAY['https://baekjemuseum.seoul.go.kr/m/contents.jsp?mpid=SMM0101000000', 'https://baekjemuseum.seoul.go.kr/contents.jsp?mpid=SBM0109000000', 'https://baekjemuseum.seoul.go.kr/m/board/index.jsp?boardid=SBM0501000000&cpage=15&d_s_que=&mmode=content&mpid=SMM0501000000&pid=21284&skin=board&strsearch=']::text[]) OR "indoor" IS DISTINCT FROM TRUE OR "nursing_room" IS DISTINCT FROM TRUE OR "parking" IS DISTINCT FROM TRUE OR "stroller_friendly" IS DISTINCT FROM TRUE OR NOT (COALESCE("visit_notes", ARRAY[]::text[]) @> ARRAY['한성백제박물관 본관에서 유모차를 무료로 대여할 수 있습니다. 지하 1층에 아기쉼터(수유실)가 있고, 지하 2·3층 유료 주차장을 이용할 수 있습니다.']::text[]));

UPDATE public.events
SET
  "evidence_urls" = COALESCE("evidence_urls", ARRAY[]::text[]) || ARRAY(
    SELECT item FROM unnest(ARRAY['https://www.timessquare.co.kr/web/www/amenities']::text[]) WITH ORDINALITY AS added(item, position)
    WHERE NOT (COALESCE("evidence_urls", ARRAY[]::text[]) @> ARRAY[item]) ORDER BY position
  ),
  "nursing_room" = TRUE,
  "visit_notes" = COALESCE("visit_notes", ARRAY[]::text[]) || ARRAY(
    SELECT item FROM unnest(ARRAY['수유는 공연장이 있는 타임스퀘어 건물 지하 1층 유아휴게실에서 할 수 있습니다.']::text[]) WITH ORDINALITY AS added(item, position)
    WHERE NOT (COALESCE("visit_notes", ARRAY[]::text[]) @> ARRAY[item]) ORDER BY position
  ),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-117f6b85d4af9732ab01d135' AND (NOT (COALESCE("evidence_urls", ARRAY[]::text[]) @> ARRAY['https://www.timessquare.co.kr/web/www/amenities']::text[]) OR "nursing_room" IS DISTINCT FROM TRUE OR NOT (COALESCE("visit_notes", ARRAY[]::text[]) @> ARRAY['수유는 공연장이 있는 타임스퀘어 건물 지하 1층 유아휴게실에서 할 수 있습니다.']::text[]));

UPDATE public.events
SET
  "evidence_urls" = COALESCE("evidence_urls", ARRAY[]::text[]) || ARRAY(
    SELECT item FROM unnest(ARRAY['https://craftmuseum.seoul.go.kr/preview/facilities']::text[]) WITH ORDINALITY AS added(item, position)
    WHERE NOT (COALESCE("evidence_urls", ARRAY[]::text[]) @> ARRAY[item]) ORDER BY position
  ),
  "nursing_room" = TRUE,
  "visit_notes" = COALESCE("visit_notes", ARRAY[]::text[]) || ARRAY(
    SELECT item FROM unnest(ARRAY['수유실은 교육동 4층과 전시3동 1층에 있습니다.']::text[]) WITH ORDINALITY AS added(item, position)
    WHERE NOT (COALESCE("visit_notes", ARRAY[]::text[]) @> ARRAY[item]) ORDER BY position
  ),
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'discovery-1368581bd84639764ed13139' AND (NOT (COALESCE("evidence_urls", ARRAY[]::text[]) @> ARRAY['https://craftmuseum.seoul.go.kr/preview/facilities']::text[]) OR "nursing_room" IS DISTINCT FROM TRUE OR NOT (COALESCE("visit_notes", ARRAY[]::text[]) @> ARRAY['수유실은 교육동 4층과 전시3동 1층에 있습니다.']::text[]));

COMMIT;
