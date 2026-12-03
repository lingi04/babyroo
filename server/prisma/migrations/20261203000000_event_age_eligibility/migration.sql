ALTER TABLE "events"
  ADD COLUMN "age_year_min" INTEGER,
  ADD COLUMN "age_year_max" INTEGER,
  ADD COLUMN "elem_grade_min" INTEGER,
  ADD COLUMN "elem_grade_max" INTEGER,
  ADD CONSTRAINT "events_age_year_bounds" CHECK ("age_year_min" >= 0 AND "age_year_max" >= 0 AND "age_year_min" <= "age_year_max"),
  ADD CONSTRAINT "events_elem_grade_bounds" CHECK ("elem_grade_min" BETWEEN 1 AND 6 AND "elem_grade_max" BETWEEN 1 AND 6 AND "elem_grade_min" <= "elem_grade_max");
