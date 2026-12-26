BEGIN;

-- CreateEnum
CREATE TYPE "TrainerStatus" AS ENUM ('SUBMITTED', 'APPROVED', 'REJECTED', 'INACTIVE', 'ERASED');

-- CreateTable
CREATE TABLE "AssociateTrainer" (
    "id" UUID NOT NULL,
    "registrationNumber" TEXT NOT NULL,
    "idempotencyKey" VARCHAR(64) NOT NULL,
    "payloadDigest" VARCHAR(64) NOT NULL,
    "status" "TrainerStatus" NOT NULL DEFAULT 'SUBMITTED',
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "headline" TEXT NOT NULL,
    "academyCodes" TEXT[],
    "deliveryModes" TEXT[],
    "experience" TEXT[],
    "credentials" TEXT[],
    "linkedinUrl" TEXT,
    "note" TEXT,
    "consentRecordId" UUID NOT NULL,
    "publicationConsentAt" TIMESTAMP(3),
    "credentialsCheckedAt" TIMESTAMP(3),
    "slug" TEXT,
    "publishedAt" TIMESTAMP(3),
    "reviewNotes" TEXT,
    "reviewedById" UUID,
    "reviewedAt" TIMESTAMP(3),
    "revision" INTEGER NOT NULL DEFAULT 1,
    "syncedRevision" INTEGER NOT NULL DEFAULT 0,
    "syncedAt" TIMESTAMP(3),
    "syncError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssociateTrainer_pkey" PRIMARY KEY ("id"),
    -- Profil hanya boleh terbit untuk trainer aktif yang memberi izin publikasi.
    CONSTRAINT "AssociateTrainer_published_with_consent" CHECK (
        "publishedAt" IS NULL OR ("status" = 'APPROVED' AND "publicationConsentAt" IS NOT NULL AND "slug" IS NOT NULL)
    )
);

-- CreateTable
CREATE TABLE "TrainerCv" (
    "trainerId" UUID NOT NULL,
    "fileName" TEXT NOT NULL,
    "content" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrainerCv_pkey" PRIMARY KEY ("trainerId")
);

-- CreateIndex
CREATE UNIQUE INDEX "AssociateTrainer_registrationNumber_key" ON "AssociateTrainer"("registrationNumber");

-- CreateIndex
CREATE UNIQUE INDEX "AssociateTrainer_idempotencyKey_key" ON "AssociateTrainer"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "AssociateTrainer_consentRecordId_key" ON "AssociateTrainer"("consentRecordId");

-- CreateIndex
CREATE UNIQUE INDEX "AssociateTrainer_slug_key" ON "AssociateTrainer"("slug");

-- CreateIndex
CREATE INDEX "AssociateTrainer_status_createdAt_idx" ON "AssociateTrainer"("status", "createdAt");

-- CreateIndex
CREATE INDEX "AssociateTrainer_email_idx" ON "AssociateTrainer"("email");

-- AddForeignKey
ALTER TABLE "AssociateTrainer" ADD CONSTRAINT "AssociateTrainer_consentRecordId_fkey" FOREIGN KEY ("consentRecordId") REFERENCES "ConsentRecord"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainerCv" ADD CONSTRAINT "TrainerCv_trainerId_fkey" FOREIGN KEY ("trainerId") REFERENCES "AssociateTrainer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
