ALTER TABLE "events"
  ADD COLUMN "evidence_urls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

UPDATE "events"
SET "evidence_urls" = array_append("evidence_urls", "source_url")
WHERE btrim("source_url") <> ''
  AND array_position("evidence_urls", "source_url") IS NULL;
