import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireAdminPermission } from "@/lib/auth/session";
import { readJsonBody, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { writeAuditEntry } from "@/lib/audit/logger";
import { prisma } from "@/lib/db/prisma";
import { eraseTrainerData } from "@/lib/trainers/directory";
import { TrainerProfileSchema } from "@/lib/trainers/registration";
import { getRticoreConfig, syncPendingTrainers, syncTrainersAfterResponse } from "@/lib/trainers/rticore";
import { slugify } from "@/lib/utils";

const notes = z.string().trim().min(5, "Tulis alasan singkat").max(800);
const revision = z.number().int().positive();
const Action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("approve"), revision, notes }),
  z.object({ action: z.literal("reject"), revision, notes }),
  z.object({ action: z.literal("deactivate"), revision, notes }),
  z.object({ action: z.literal("reactivate"), revision, notes }),
  z.object({ action: z.literal("edit"), revision, profile: TrainerProfileSchema }),
  z.object({ action: z.literal("check-credentials"), revision }),
  z.object({ action: z.literal("record-publication-consent"), revision, reference: z.string().trim().min(3, "Isi nomor arsip persetujuan").max(120) }),
  z.object({ action: z.literal("withdraw-publication-consent"), revision }),
  z.object({ action: z.literal("publish"), revision }),
  z.object({ action: z.literal("unpublish"), revision }),
  z.object({ action: z.literal("erase"), revision, confirmation: z.string().trim() }),
  z.object({ action: z.literal("sync") }),
]);

class Rejected extends Error {}
const requireState = (condition: unknown, message: string) => { if (!condition) throw new Rejected(message); };

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    requireSameOrigin(request);
    const staff = await requireAdminPermission("trainers:manage");
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) return NextResponse.json({ error: "Trainer tidak ditemukan" }, { status: 404 });
    const parsed = Action.safeParse(await readJsonBody(request, 32 * 1024));
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Tindakan tidak valid" }, { status: 400 });
    const input = parsed.data;

    if (input.action === "sync") {
      if (!getRticoreConfig()) return NextResponse.json({ error: "Sambungan ke RTICORE belum dikonfigurasi" }, { status: 409 });
      const result = await syncPendingTrainers();
      return result.failed
        ? NextResponse.json({ error: "RTICORE belum menerima data. Lihat keterangan pada kartu sinkronisasi." }, { status: 502 })
        : NextResponse.json({ ok: true });
    }

    await prisma.$transaction(async (tx) => {
      const trainer = await tx.associateTrainer.findUnique({ where: { id } });
      requireState(trainer && trainer.status !== "ERASED", "Trainer tidak ditemukan atau datanya sudah dihapus");
      const current = trainer!;
      requireState(current.revision === input.revision, "Data sudah diubah orang lain. Muat ulang halaman.");
      const save = (data: Prisma.AssociateTrainerUpdateInput) => tx.associateTrainer.update({ where: { id }, data: { ...data, revision: { increment: 1 } } });
      const reviewed = { reviewedById: staff.userId, reviewedAt: new Date() };
      const requireUniqueEmail = async (email: string) => {
        const twin = await tx.associateTrainer.findFirst({ where: { id: { not: id }, email, status: "APPROVED" }, select: { registrationNumber: true } });
        requireState(!twin, `Email ini sudah dipakai trainer aktif ${twin?.registrationNumber}`);
      };

      switch (input.action) {
        case "approve":
        case "reactivate": {
          requireState(input.action === "approve" ? ["SUBMITTED", "REJECTED"].includes(current.status) : current.status === "INACTIVE", "Status trainer tidak sesuai");
          await requireUniqueEmail(current.email);
          await save({ status: "APPROVED", reviewNotes: input.notes, ...reviewed });
          break;
        }
        case "reject":
          requireState(current.status === "SUBMITTED", "Status trainer tidak sesuai");
          await save({ status: "REJECTED", reviewNotes: input.notes, ...reviewed });
          break;
        case "deactivate":
          requireState(current.status === "APPROVED", "Status trainer tidak sesuai");
          await save({ status: "INACTIVE", publishedAt: null, reviewNotes: input.notes, ...reviewed });
          break;
        case "edit": {
          const { linkedinUrl, ...profile } = input.profile;
          const codes = [...new Set(profile.academyCodes)];
          requireState(await tx.academy.count({ where: { code: { in: codes }, deletedAt: null } }) === codes.length, "Bidang academy tidak dikenali");
          if (current.status === "APPROVED") await requireUniqueEmail(profile.email);
          const credentialsChanged = JSON.stringify(profile.credentials) !== JSON.stringify(current.credentials);
          // Sertifikasi baru belum diperiksa, jadi profil turun sampai buktinya diperiksa lagi.
          await save({
            ...profile, academyCodes: codes, linkedinUrl: linkedinUrl || null,
            ...(credentialsChanged ? { credentialsCheckedAt: null, publishedAt: null } : {}),
          });
          break;
        }
        case "check-credentials":
          await save({ credentialsCheckedAt: new Date() });
          break;
        case "record-publication-consent":
          requireState(!current.publicationConsentAt, "Izin publikasi sudah tercatat");
          await save({ publicationConsentAt: new Date() });
          break;
        case "withdraw-publication-consent":
          requireState(current.publicationConsentAt, "Izin publikasi belum pernah diberikan");
          await save({ publicationConsentAt: null, publishedAt: null });
          break;
        case "publish": {
          requireState(current.status === "APPROVED", "Hanya trainer aktif yang dapat ditampilkan");
          requireState(current.publicationConsentAt, "Trainer belum memberi izin publikasi");
          requireState(!current.credentials.length || current.credentialsCheckedAt, "Periksa bukti sertifikasi lebih dulu");
          const base = slugify(current.name) || "trainer";
          const taken = await tx.associateTrainer.findFirst({ where: { slug: base, id: { not: id } }, select: { id: true } });
          await save({ publishedAt: new Date(), slug: current.slug ?? (taken ? `${base}-${id.slice(0, 6)}` : base) });
          break;
        }
        case "unpublish":
          await save({ publishedAt: null });
          break;
        case "erase":
          requireState(input.confirmation === current.registrationNumber, "Ketik nomor pendaftaran untuk menghapus data");
          await eraseTrainerData(tx, id);
          break;
      }
      await writeAuditEntry(tx, {
        actorId: staff.userId, actorEmail: staff.email,
        action: `TRAINER_${input.action.replaceAll("-", "_").toUpperCase()}`,
        entityType: "ASSOCIATE_TRAINER", entityId: id,
        // Isi profil dan catatan seleksi tidak disalin ke audit, karena data pribadi harus tetap dapat dihapus.
        before: { status: current.status, revision: current.revision },
        after: input.action === "record-publication-consent" ? { reference: input.reference } : undefined,
      });
    }, { isolationLevel: "Serializable" });
    syncTrainersAfterResponse();
    return NextResponse.json({ ok: true });
  } catch (error) {
    const secured = requestSecurityResponse(error);
    if (secured) return secured;
    if (error instanceof Rejected) return NextResponse.json({ error: error.message }, { status: 409 });
    if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2034", "P2002"].includes(error.code)) {
      return NextResponse.json({ error: "Data sedang diubah orang lain. Muat ulang halaman." }, { status: 409 });
    }
    const code = error instanceof Error ? error.message : "";
    if (code === "UNAUTHORIZED" || code === "FORBIDDEN") return NextResponse.json({ error: "Akses ditolak" }, { status: code === "FORBIDDEN" ? 403 : 401 });
    console.error("Trainer update failed", { errorType: error instanceof Error ? error.name : "Unknown" });
    return NextResponse.json({ error: "Perubahan belum tersimpan. Coba lagi." }, { status: 503 });
  }
}
