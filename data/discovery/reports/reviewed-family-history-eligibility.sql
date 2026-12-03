-- Apply after the event age eligibility migration.
-- Accept either the prior catalog workaround or the original unset month bounds.
BEGIN;
DO $$
BEGIN
  UPDATE public.events
  SET age_min_months = NULL,
      age_max_months = NULL,
      elem_grade_min = 1,
      elem_grade_max = 6,
      updated_at = CURRENT_TIMESTAMP
  WHERE id = 'discovery-5b58d241759c1c355477f9a5'
    AND ((age_min_months = 84 AND age_max_months = 144)
         OR (age_min_months IS NULL AND age_max_months IS NULL))
    AND elem_grade_min IS NULL
    AND elem_grade_max IS NULL;
  IF NOT FOUND AND NOT EXISTS (
    SELECT 1 FROM public.events
    WHERE id = 'discovery-5b58d241759c1c355477f9a5'
      AND age_min_months IS NULL AND age_max_months IS NULL
      AND elem_grade_min = 1 AND elem_grade_max = 6
  ) THEN
    RAISE EXCEPTION 'Family history workshop eligibility differs from the reviewed baseline';
  END IF;
END $$;
COMMIT;
