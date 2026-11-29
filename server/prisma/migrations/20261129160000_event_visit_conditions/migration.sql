-- Additive schema only; deploy before the separately reviewed data correction.
ALTER TABLE public.events
  ADD COLUMN visit_notes TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN visit_policy JSONB;
