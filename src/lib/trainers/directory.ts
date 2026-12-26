import type { Prisma } from "@prisma/client";
import { TRAINERS } from "@/data/experts";
import { prisma } from "@/lib/db/prisma";

export interface TrainerCard {
  slug: string;
  name: string;
  headline: string;
  academyCodes: string[];
  credentials: string[];
  experience: string[];
}

const card = { slug: true, name: true, headline: true, academyCodes: true, credentials: true, experience: true } as const;

/**
 * Profil yang boleh tampil: trainer aktif yang memberi izin publikasi.
 * `registrationOpen` bernilai false bila tabel trainer belum ada, sehingga pendaftaran belum dapat dibuka.
 */
export async function getTrainerDirectory(): Promise<{ trainers: TrainerCard[]; registrationOpen: boolean }> {
  try {
    const rows = await prisma.associateTrainer.findMany({
      where: { status: "APPROVED", publishedAt: { not: null }, publicationConsentAt: { not: null }, slug: { not: null } },
      select: card,
      orderBy: { name: "asc" },
      take: 200,
    });
    return { trainers: [...TRAINERS, ...rows.map((row) => ({ ...row, slug: row.slug! }))], registrationOpen: true };
  } catch (error) {
    console.error("Trainer directory unavailable", { errorType: error instanceof Error ? error.name : "Unknown" });
    return { trainers: TRAINERS, registrationOpen: false };
  }
}

/** Menghapus data pribadi, menyisakan nomor pendaftaran untuk jejak audit dan pemberitahuan ke RTICORE. */
export async function eraseTrainerData(tx: Prisma.TransactionClient, id: string) {
  const { consentRecordId } = await tx.associateTrainer.update({
    where: { id },
    data: {
      status: "ERASED", name: "Data dihapus", email: "", whatsapp: "", city: "", headline: "",
      academyCodes: [], deliveryModes: [], experience: [], credentials: [], linkedinUrl: null, note: null, reviewNotes: null,
      publicationConsentAt: null, credentialsCheckedAt: null, publishedAt: null, slug: null, revision: { increment: 1 }, syncError: null,
    },
    select: { consentRecordId: true },
  });
  await tx.trainerCv.deleteMany({ where: { trainerId: id } });
  await tx.consentRecord.update({ where: { id: consentRecordId }, data: { revokedAt: new Date(), ipHash: null, userAgent: null } });
}
