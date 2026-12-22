BEGIN;

CREATE TABLE "AdminPasswordReset" (
    "tokenHash" VARCHAR(64) NOT NULL,
    "userId" UUID NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AdminPasswordReset_pkey" PRIMARY KEY ("tokenHash")
);

CREATE INDEX "AdminPasswordReset_userId_idx" ON "AdminPasswordReset"("userId");
CREATE INDEX "AdminPasswordReset_expiresAt_idx" ON "AdminPasswordReset"("expiresAt");

ALTER TABLE "AdminPasswordReset"
ADD CONSTRAINT "AdminPasswordReset_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
