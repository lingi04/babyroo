-- Publish the 21 reviewed events. Run against the intended catalog database.
BEGIN;

DO $publish$
DECLARE
  requested_ids CONSTANT text[] := ARRAY[
    'discovery-d0a7e6aa008acd1e018bafb6',
    'namu-2e234db2f824',
    'seoul-culture-bdb26fa2d83e',
    'discovery-117f6b85d4af9732ab01d135',
    'namu-363252d238ea',
    'namu-6569e645dcdf',
    'namu-be302ed29712',
    'discovery-5b58d241759c1c355477f9a5',
    'namu-6e64ab82da03',
    'namu-be154c358d48',
    'namu-1e31ae308fdc',
    'discovery-1368581bd84639764ed13139',
    'namu-8f56e70ef980',
    'namu-5922c5ee552d',
    'namu-52a636be9990',
    'namu-5798dcc7f283',
    'namu-5c0a8a39fb5d',
    'namu-2f21bf75ce98',
    'namu-aad86b8fd435',
    'namu-4dee25352223',
    'namu-de6dc281837c'
  ];
  missing_ids text[];
  changed_count integer;
BEGIN
  PERFORM id FROM public.events
  WHERE id = ANY(requested_ids)
  ORDER BY id
  FOR UPDATE;

  SELECT array_agg(requested.id ORDER BY requested.id)
  INTO missing_ids
  FROM unnest(requested_ids) AS requested(id)
  WHERE NOT EXISTS (SELECT 1 FROM public.events AS e WHERE e.id = requested.id);

  IF missing_ids IS NOT NULL THEN
    RAISE EXCEPTION 'Missing event IDs: %', missing_ids;
  END IF;

  UPDATE public.events
  SET publication_status = 'published',
      updated_at = CURRENT_TIMESTAMP
  WHERE id = ANY(requested_ids)
    AND publication_status IS DISTINCT FROM 'published';

  GET DIAGNOSTICS changed_count = ROW_COUNT;
  RAISE NOTICE 'Published % of % requested events (others already published)',
    changed_count, cardinality(requested_ids);
END
$publish$;

COMMIT;
