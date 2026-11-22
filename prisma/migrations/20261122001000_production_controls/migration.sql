BEGIN;

-- CreateEnum
CREATE TYPE "PublicLeadKind" AS ENUM ('TNA', 'RFQ', 'TOPIC', 'PRICE_UNLOCK');

-- CreateEnum
CREATE TYPE "LeadNotificationStatus" AS ENUM ('PENDING', 'SENDING', 'SENT', 'DEAD');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "totpLastUsedStep" BIGINT;

-- CreateTable
CREATE TABLE "TrainingAssetBinary" (
    "assetId" UUID NOT NULL,
    "content" BYTEA NOT NULL,

    CONSTRAINT "TrainingAssetBinary_pkey" PRIMARY KEY ("assetId")
);

-- CreateTable
CREATE TABLE "AdminSession" (
    "tokenHash" VARCHAR(64) NOT NULL,
    "userId" UUID NOT NULL,
    "totpVerified" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminSession_pkey" PRIMARY KEY ("tokenHash")
);

-- CreateTable
CREATE TABLE "AuthRateLimit" (
    "key" VARCHAR(64) NOT NULL,
    "counter" INTEGER NOT NULL,
    "windowStartedAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AuthRateLimit_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "PublicLeadSubmission" (
    "id" UUID NOT NULL,
    "leadId" UUID NOT NULL,
    "consentRecordId" UUID NOT NULL,
    "kind" "PublicLeadKind" NOT NULL,
    "idempotencyKey" VARCHAR(64) NOT NULL,
    "payloadDigest" VARCHAR(64) NOT NULL,
    "referenceCode" TEXT NOT NULL,
    "formRecordId" UUID,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "organization" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PublicLeadSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeadNotificationOutbox" (
    "leadId" UUID NOT NULL,
    "status" "LeadNotificationStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leaseUntil" TIMESTAMP(3),
    "claimToken" UUID,
    "sentAt" TIMESTAMP(3),
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeadNotificationOutbox_pkey" PRIMARY KEY ("leadId")
);

-- CreateIndex
CREATE INDEX "AdminSession_userId_idx" ON "AdminSession"("userId");

-- CreateIndex
CREATE INDEX "AdminSession_expiresAt_idx" ON "AdminSession"("expiresAt");

-- CreateIndex
CREATE INDEX "AuthRateLimit_expiresAt_idx" ON "AuthRateLimit"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "PublicLeadSubmission_leadId_key" ON "PublicLeadSubmission"("leadId");

-- CreateIndex
CREATE UNIQUE INDEX "PublicLeadSubmission_consentRecordId_key" ON "PublicLeadSubmission"("consentRecordId");

-- CreateIndex
CREATE UNIQUE INDEX "PublicLeadSubmission_idempotencyKey_key" ON "PublicLeadSubmission"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "PublicLeadSubmission_referenceCode_key" ON "PublicLeadSubmission"("referenceCode");

-- CreateIndex
CREATE INDEX "PublicLeadSubmission_createdAt_idx" ON "PublicLeadSubmission"("createdAt");

-- CreateIndex
CREATE INDEX "LeadNotificationOutbox_status_nextAttemptAt_idx" ON "LeadNotificationOutbox"("status", "nextAttemptAt");

-- CreateIndex
CREATE INDEX "LeadNotificationOutbox_status_leaseUntil_idx" ON "LeadNotificationOutbox"("status", "leaseUntil");

-- AddForeignKey
ALTER TABLE "TrainingAssetBinary" ADD CONSTRAINT "TrainingAssetBinary_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "ProgramTrainingAsset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminSession" ADD CONSTRAINT "AdminSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PublicLeadSubmission" ADD CONSTRAINT "PublicLeadSubmission_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PublicLeadSubmission" ADD CONSTRAINT "PublicLeadSubmission_consentRecordId_fkey" FOREIGN KEY ("consentRecordId") REFERENCES "ConsentRecord"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeadNotificationOutbox" ADD CONSTRAINT "LeadNotificationOutbox_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Audit entries can only be appended by the application.
CREATE FUNCTION prevent_audit_log_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'AuditLog entries are append-only';
END;
$$;

CREATE TRIGGER audit_log_no_modify
BEFORE UPDATE OR DELETE ON "AuditLog"
FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_mutation();

CREATE TRIGGER audit_log_no_truncate
BEFORE TRUNCATE ON "AuditLog"
FOR EACH STATEMENT EXECUTE FUNCTION prevent_audit_log_mutation();

COMMIT;
