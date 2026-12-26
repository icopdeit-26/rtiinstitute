import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { TrainerActions } from "@/components/admin/TrainerActions";
import { requireAdminPagePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { DELIVERY_MODES, TRAINER_STATUS_LABELS } from "@/lib/trainers/registration";
import { getRticoreConfig } from "@/lib/trainers/rticore";
import { buildWhatsAppUrl } from "@/lib/utils";

const dateTime = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });
const when = (date: Date | null) => (date ? dateTime.format(date) : "Belum");

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-[var(--border-subtle)] py-2.5 text-sm first:border-t-0 sm:grid-cols-[11rem_1fr]">
      <dt className="text-[var(--text-secondary)]">{label}</dt>
      <dd className="min-w-0 break-words text-[var(--text-primary)]">{children}</dd>
    </div>
  );
}
const bullets = (items: string[]) => items.length ? <ul className="list-disc space-y-1 pl-5">{items.map((item) => <li key={item}>{item}</li>)}</ul> : "Tidak diisi";

export default async function TrainerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminPagePermission("trainers:manage");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [trainer, academies] = await Promise.all([
    prisma.associateTrainer.findUnique({
      where: { id },
      include: { cv: { select: { fileName: true } }, consent: { select: { policyVersion: true, consentedAt: true, revokedAt: true } } },
    }),
    prisma.academy.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: "asc" }, select: { code: true, nameId: true } }),
  ]);
  if (!trainer) notFound();
  const [reviewer, twins] = await Promise.all([
    trainer.reviewedById ? prisma.user.findUnique({ where: { id: trainer.reviewedById }, select: { name: true } }) : null,
    trainer.email ? prisma.associateTrainer.findMany({ where: { email: trainer.email, id: { not: id } }, select: { id: true, registrationNumber: true } }) : [],
  ]);
  await prisma.auditLog.create({ data: { action: "TRAINER_VIEWED", actorId: session.userId, entityType: "ASSOCIATE_TRAINER", entityId: id } });
  const erased = trainer.status === "ERASED";
  const synced = trainer.syncedRevision >= trainer.revision;
  const { registrationNumber, revision, status, name, headline, academyCodes, experience, credentials, email, whatsapp, city, linkedinUrl } = trainer;

  return (
    <section className="space-y-6">
      <div>
        <Link href="/admin/trainer" className="text-sm font-semibold text-[var(--royal)] underline">Semua trainer</Link>
        <h1 className="mt-2 text-2xl font-bold text-[var(--text-primary)]">{name}</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">{registrationNumber} · {TRAINER_STATUS_LABELS[status]}{trainer.publishedAt && " · Tampil di situs"}</p>
      </div>
      {twins.length > 0 && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          Email yang sama dipakai pada {twins.map((twin, index) => <span key={twin.id}>{index > 0 && ", "}<Link href={`/admin/trainer/${twin.id}`} className="underline">{twin.registrationNumber}</Link></span>)}.
        </p>
      )}
      <div className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
        <dl className="rti-card px-5 py-2.5">
          {!erased && <>
            <Row label="Peran">{headline}</Row>
            <Row label="Bidang">{academies.filter(({ code }) => academyCodes.includes(code)).map(({ nameId }) => nameId).join(", ")}</Row>
            <Row label="Pengalaman">{bullets(experience)}</Row>
            <Row label="Sertifikasi">{bullets(credentials)}</Row>
            <Row label="Email"><a href={`mailto:${email}`} className="text-[var(--royal)] underline">{email}</a></Row>
            <Row label="WhatsApp"><a href={buildWhatsAppUrl(whatsapp, "")} target="_blank" rel="noopener noreferrer" className="text-[var(--royal)] underline">{whatsapp}</a></Row>
            <Row label="Domisili">{city}</Row>
            <Row label="Cara mengajar">{trainer.deliveryModes.map((mode) => DELIVERY_MODES[mode as keyof typeof DELIVERY_MODES] ?? mode).join(", ")}</Row>
            <Row label="LinkedIn">{linkedinUrl ? <a href={linkedinUrl} target="_blank" rel="noopener noreferrer nofollow" className="text-[var(--royal)] underline">{linkedinUrl}</a> : "Tidak diisi"}</Row>
            <Row label="CV">{trainer.cv ? <a href={`/api/admin/trainer/${id}/cv`} className="text-[var(--royal)] underline">Unduh {trainer.cv.fileName}</a> : "Tidak dilampirkan"}</Row>
            <Row label="Catatan pelamar">{trainer.note || "Tidak diisi"}</Row>
          </>}
          <Row label="Persetujuan data">{when(trainer.consent.consentedAt)} (versi {trainer.consent.policyVersion}){trainer.consent.revokedAt && `, ditarik ${when(trainer.consent.revokedAt)}`}</Row>
          <Row label="Izin publikasi">{when(trainer.publicationConsentAt)}</Row>
          <Row label="Bukti sertifikasi">{credentials.length ? `Diperiksa: ${when(trainer.credentialsCheckedAt)}` : "Tidak ada sertifikasi"}</Row>
          <Row label="Keputusan terakhir">{trainer.reviewedAt ? `${when(trainer.reviewedAt)}, ${reviewer?.name ?? "staf"}: ${trainer.reviewNotes ?? ""}` : "Belum ada"}</Row>
        </dl>
        <TrainerActions
          key={revision}
          trainer={{
            id, registrationNumber, revision, status, published: Boolean(trainer.publishedAt), publicationConsent: Boolean(trainer.publicationConsentAt),
            credentialsPending: credentials.length > 0 && !trainer.credentialsCheckedAt,
            profile: { name, headline, academyCodes, experience, credentials, email, whatsapp, city, deliveryModes: trainer.deliveryModes, linkedinUrl: linkedinUrl ?? "" },
          }}
          academies={academies}
          sync={{
            configured: Boolean(getRticoreConfig()), synced, relevant: status === "APPROVED" || trainer.syncedRevision > 0,
            detail: synced ? `Terkirim ${when(trainer.syncedAt)}` : trainer.syncError ? `Gagal: ${trainer.syncError}` : "Menunggu dikirim",
          }}
        />
      </div>
    </section>
  );
}
