ALTER TABLE "recommendation_sessions" ADD COLUMN "started_at" TIMESTAMP(3), ADD COLUMN "expected_cost" INTEGER, ADD COLUMN "request_key" TEXT, ADD COLUMN "request_hash" TEXT, ADD COLUMN "claim_day" TEXT;
CREATE UNIQUE INDEX "recommendation_sessions_user_id_claim_day_key" ON "recommendation_sessions"("user_id","claim_day");
CREATE UNIQUE INDEX "recommendation_sessions_user_id_request_key_key" ON "recommendation_sessions"("user_id","request_key");
CREATE INDEX "recommendation_sessions_user_id_status_created_at_idx" ON "recommendation_sessions"("user_id","status","created_at");
