-- Reviewed Namu event updates. Run against the intended catalog database.
-- Reference: namu-46cfe0b823d7. Guardian accompaniment is unknown.
BEGIN;

DO $review$
BEGIN
  IF (SELECT count(*) FROM public.events AS e
      JOIN (VALUES
    ('namu-52a636be9990', 'education-tour-26268-2026-12-12-1'),
    ('namu-2f21bf75ce98', 'education-tour-26269-2026-12-12-2'),
    ('namu-aad86b8fd435', 'education-tour-26270-2026-12-12-3'),
    ('namu-4dee25352223', 'education-tour-26271-2026-12-12-4'),
    ('namu-de6dc281837c', 'education-tour-26272-2026-12-13-1'),
    ('namu-8f56e70ef980', 'education-tour-26273-2026-12-13-2'),
    ('namu-5922c5ee552d', 'education-moon-26291-2026-12-16-1'),
    ('namu-6e64ab82da03', 'education-moon-26292-2026-12-16-2'),
    ('namu-2e234db2f824', 'education-moon-26293-2026-12-16-3'),
    ('namu-be154c358d48', 'education-tour-26263-2026-12-05-1'),
    ('namu-1e31ae308fdc', 'education-tour-26262-2026-12-05-2'),
    ('namu-6569e645dcdf', 'education-tour-26265-2026-12-05-3'),
    ('namu-be302ed29712', 'education-tour-26264-2026-12-05-4'),
    ('namu-5798dcc7f283', 'education-tour-26266-2026-12-06-1'),
    ('namu-5c0a8a39fb5d', 'education-tour-26267-2026-12-06-2'),
    ('namu-de6fe3c51f94', 'education-science-26294-2026-12-04-1')
      ) AS requested(id, source_event_id)
        ON e.id = requested.id AND e.source_event_id = requested.source_event_id
      WHERE e.source = 'namu') <> 16 THEN
    RAISE EXCEPTION 'Expected all 16 Namu event identities';
  END IF;
END
$review$;

UPDATE public.events
SET indoor = TRUE, stroller_friendly = TRUE, nursing_room = TRUE, parking = TRUE, updated_at = CURRENT_TIMESTAMP
WHERE source = 'namu' AND id IN (
  'namu-52a636be9990', 'namu-2f21bf75ce98', 'namu-aad86b8fd435', 'namu-4dee25352223', 'namu-de6dc281837c', 'namu-8f56e70ef980', 'namu-5922c5ee552d', 'namu-6e64ab82da03', 'namu-2e234db2f824', 'namu-be154c358d48', 'namu-1e31ae308fdc', 'namu-6569e645dcdf', 'namu-be302ed29712', 'namu-5798dcc7f283', 'namu-5c0a8a39fb5d'
)
AND ROW(indoor, stroller_friendly, nursing_room, parking) IS DISTINCT FROM ROW(TRUE, TRUE, TRUE, TRUE);

UPDATE public.events
SET publication_status = 'archived', updated_at = CURRENT_TIMESTAMP
WHERE id = 'namu-de6fe3c51f94' AND source = 'namu'
  AND source_event_id = 'education-science-26294-2026-12-04-1'
  AND publication_status IS DISTINCT FROM 'archived';

COMMIT;
