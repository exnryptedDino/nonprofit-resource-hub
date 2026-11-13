-- Shared Better Auth rate-limit buckets. SQLite REAL stores the millisecond
-- timestamp without the 2038 overflow risk of a 32-bit integer.
CREATE TABLE "rateLimit" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "lastRequest" REAL NOT NULL
);

CREATE UNIQUE INDEX "rateLimit_key_key" ON "rateLimit"("key");
CREATE INDEX "rateLimit_lastRequest_idx" ON "rateLimit"("lastRequest");

-- Grant applications are listed and joined by grant; the composite
-- (userId, grantId) unique index does not serve grant-first queries.
CREATE INDEX "GrantApplication_grantId_idx" ON "GrantApplication"("grantId");
