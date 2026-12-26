import { Prisma } from "@prisma/client";
import { prisma } from "../src/lib/db/prisma";
import { eraseTrainerData, getTrainerDirectory } from "../src/lib/trainers/directory";

async function main() {
  const execute = process.argv.includes("--execute");
  const days = Number(process.env.RTI_PUBLIC_FORM_RETENTION_DAYS);
  if (!Number.isSafeInteger(days) || days < 1 || days > 3650) {
    throw new Error("Tetapkan RTI_PUBLIC_FORM_RETENTION_DAYS ke jumlah hari yang sudah disetujui.");
  }
  const cutoff = new Date(Date.now() - days * 86_400_000);
  const where = {
    OR: [
      { createdAt: { lt: cutoff }, lead: { stage: { in: ["WON", "LOST", "DELIVERED"] } } },
      { consent: { revokedAt: { not: null } } },
    ],
    lead: { NOT: { notification: { status: { in: ["PENDING", "SENDING"] } } } },
  } satisfies Prisma.PublicLeadSubmissionWhereInput;
  const preferences = {
    sessionId: { startsWith: "sid_" }, contactId: null, publicSubmission: null, consentedAt: { lt: cutoff },
  } satisfies Prisma.ConsentRecordWhereInput;
  let removed = 0;
  let removedPreferences = 0;
  // Pelamar trainer yang ditolak. Trainer aktif dan pelamar yang menunggu keputusan tidak disentuh.
  const rejectedTrainers = { status: "REJECTED", reviewedAt: { lt: cutoff } } satisfies Prisma.AssociateTrainerWhereInput;
  const { registrationOpen: trainersReady } = await getTrainerDirectory();
  let erasedTrainers = 0;
  if (execute) {
    while (true) {
      const result = await prisma.$transaction(async tx => {
        const rows = await tx.publicLeadSubmission.findMany({
          where, select: { id: true, leadId: true, consentRecordId: true, formRecordId: true }, take: 100,
        });
        if (!rows.length) return 0;
        const leads = rows.map(row => row.leadId);
        await tx.publicLeadSubmission.deleteMany({ where: { id: { in: rows.map(row => row.id) } } });
        await tx.consentRecord.deleteMany({ where: { id: { in: rows.map(row => row.consentRecordId) } } });
        await tx.tnaSubmission.deleteMany({
          where: { id: { in: rows.flatMap(row => row.formRecordId ? [row.formRecordId] : []) } },
        });
        await tx.lead.updateMany({
          where: { id: { in: leads } },
          data: { needSummary: null, utmJson: Prisma.DbNull },
        });
        await tx.auditLog.create({
          data: { action: "PUBLIC_FORM_DATA_PURGED", entityType: "LEAD", afterJson: { count: rows.length } },
        });
        return rows.length;
      }, { isolationLevel: "Serializable" });
      removed += result;
      if (result < 100) break;
    }
    removedPreferences = (await prisma.consentRecord.deleteMany({ where: preferences })).count;
    for (const { id } of trainersReady ? await prisma.associateTrainer.findMany({ where: rejectedTrainers, select: { id: true } }) : []) {
      await prisma.$transaction(async tx => {
        await eraseTrainerData(tx, id);
        await tx.auditLog.create({ data: { action: "TRAINER_ERASE", entityType: "ASSOCIATE_TRAINER", entityId: id, afterJson: { reason: "retention" } } });
      });
      erasedTrainers++;
    }
  }
  const expired = await prisma.publicLeadSubmission.count({ where });
  const awaitingReview = await prisma.publicLeadSubmission.count({ where: { createdAt: { lt: cutoff }, NOT: where } });
  const expiredPreferences = await prisma.consentRecord.count({ where: preferences });
  const expiredTrainers = trainersReady ? await prisma.associateTrainer.count({ where: rejectedTrainers }) : 0;
  console.log(JSON.stringify({ execute, cutoff: cutoff.toISOString(), removed, expired, awaitingReview, removedPreferences, expiredPreferences, erasedTrainers, expiredTrainers }));
}

main().catch(error => {
  console.error(error instanceof Prisma.PrismaClientKnownRequestError ? error.code : "Operasi retensi gagal. Periksa konfigurasi basis data dan durasi.");
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
