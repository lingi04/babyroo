ALTER TABLE "recommendation_sessions"
ADD COLUMN "offers_extra_results" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "extra_results_unlocked_at" TIMESTAMP(3);
