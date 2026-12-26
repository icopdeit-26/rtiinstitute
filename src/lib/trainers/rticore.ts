import { after } from "next/server";
import type { AssociateTrainer, Prisma, TrainerStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

/**
 * Mengirim data associate trainer ke RTICORE lewat API antarserver. Data hanya mengalir satu arah:
 * situs ini memegang profil dan persetujuan, RTICORE memegang penugasan dan honor.
 */
const SYNCED_STATUSES: TrainerStatus[] = ["APPROVED", "INACTIVE", "ERASED"];
const RTICORE_STATUS = { APPROVED: "active", INACTIVE: "inactive", ERASED: "erased" } as const;

export function getRticoreConfig(environment = process.env): { url: URL; token: string } | null {
  const url = URL.parse(environment.RTICORE_TRAINER_SYNC_URL?.trim() ?? "");
  const token = environment.RTICORE_TRAINER_SYNC_TOKEN?.trim() ?? "";
  if (!url || url.username || url.password || url.search || url.hash) return null;
  const local = environment.NODE_ENV !== "production" && ["localhost", "127.0.0.1"].includes(url.hostname);
  if (url.protocol !== "https:" && !local) return null;
  return /^\S{32,256}$/.test(token) ? { url, token } : null;
}

export function rticorePayload(trainer: AssociateTrainer) {
  const erased = trainer.status === "ERASED";
  return {
    schemaVersion: "rti-trainer/1",
    sourceSystem: "RTIINSTITUTE",
    trainerId: trainer.id,
    revision: trainer.revision,
    status: RTICORE_STATUS[trainer.status as keyof typeof RTICORE_STATUS],
    registrationNumber: trainer.registrationNumber,
    name: trainer.name,
    headline: erased ? null : trainer.headline,
    email: erased ? null : trainer.email,
    whatsapp: erased ? null : trainer.whatsapp,
    city: erased ? null : trainer.city,
    academyCodes: trainer.academyCodes,
    deliveryModes: trainer.deliveryModes,
  };
}

/** Trainer yang belum pernah terkirim lalu dinonaktifkan atau dihapus tidak perlu dikenal RTICORE. */
export const pendingSyncWhere = (): Prisma.AssociateTrainerWhereInput => ({
  status: { in: SYNCED_STATUSES },
  syncedRevision: { lt: prisma.associateTrainer.fields.revision },
  OR: [{ status: "APPROVED" }, { syncedRevision: { gt: 0 } }],
});

async function send(config: { url: URL; token: string }, trainer: AssociateTrainer): Promise<string | null> {
  try {
    const response = await fetch(config.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.token}` },
      body: JSON.stringify(rticorePayload(trainer)),
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    const result = await response.json().catch(() => null) as { ok?: boolean; code?: string; revision?: number } | null;
    if (response.ok && result?.ok && result.revision === trainer.revision) return null;
    return /^[A-Z_]{3,60}$/.test(result?.code ?? "") ? result!.code! : `HTTP_${response.status}`;
  } catch {
    return "RTICORE_TIDAK_TERJANGKAU";
  }
}

export async function syncPendingTrainers(limit = 10) {
  const config = getRticoreConfig();
  if (!config) return { sent: 0, failed: 0 };
  const trainers = await prisma.associateTrainer.findMany({ where: pendingSyncWhere(), orderBy: { updatedAt: "asc" }, take: limit });
  const result = { sent: 0, failed: 0 };
  for (const trainer of trainers) {
    const syncError = await send(config, trainer);
    // Bersyarat pada revisi, supaya perubahan yang masuk selama pengiriman tetap dikirim berikutnya.
    await prisma.associateTrainer.updateMany({
      where: { id: trainer.id, syncedRevision: { lt: trainer.revision } },
      data: syncError ? { syncError } : { syncError: null, syncedRevision: trainer.revision, syncedAt: new Date() },
    });
    if (syncError) result.failed++;
    else result.sent++;
  }
  return result;
}

export function syncTrainersAfterResponse() {
  if (!getRticoreConfig()) return;
  after(() => syncPendingTrainers().then(() => undefined, (error) => {
    console.error("Trainer sync failed", { errorType: error instanceof Error ? error.name : "Unknown" });
  }));
}
