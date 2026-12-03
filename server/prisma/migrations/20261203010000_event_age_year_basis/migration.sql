ALTER TABLE "events" ADD COLUMN "age_year_basis" TEXT;
UPDATE "events" SET "age_year_basis" = 'unspecified'
WHERE "age_year_min" IS NOT NULL OR "age_year_max" IS NOT NULL;
ALTER TABLE "events" ADD CONSTRAINT "events_age_year_basis_check" CHECK (
  CASE WHEN "age_year_min" IS NULL AND "age_year_max" IS NULL THEN "age_year_basis" IS NULL
  ELSE "age_year_basis" IS NOT NULL AND "age_year_basis" IN
    ('international', 'korean_counting', 'calendar_year', 'unspecified') END
);
ALTER TABLE "children" ADD COLUMN "school_status" TEXT,
  ADD COLUMN "elem_grade" INTEGER, ADD COLUMN "school_year" INTEGER;
ALTER TABLE "children" ADD CONSTRAINT "children_school_info_check" CHECK (
  CASE WHEN "school_status" IS NULL THEN "elem_grade" IS NULL AND "school_year" IS NULL
  ELSE "school_status" IN ('pre_elementary', 'elementary', 'post_elementary', 'other')
    AND "school_year" IS NOT NULL AND "school_year" BETWEEN 1900 AND 9999
    AND CASE WHEN "school_status" = 'elementary' THEN "elem_grade" IS NOT NULL AND "elem_grade" BETWEEN 1 AND 6
      ELSE "elem_grade" IS NULL END END
);
