import Link from "next/link";
import type { TrainerStatus } from "@prisma/client";
import { requireAdminPagePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { getTrainerDirectory } from "@/lib/trainers/directory";
import { TRAINER_STATUS_LABELS } from "@/lib/trainers/registration";
import { getRticoreConfig, pendingSyncWhere } from "@/lib/trainers/rticore";

const pageSize = 50;
const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });
const isStatus = (value: unknown): value is TrainerStatus => typeof value === "string" && Object.hasOwn(TRAINER_STATUS_LABELS, value);

export default async function TrainerManagementPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  await requireAdminPagePermission("trainers:manage");
  if (!(await getTrainerDirectory()).registrationOpen) {
    return <p role="status" className="rti-card p-5 text-sm">Data trainer belum dapat dibuka. Migrasi database untuk associate trainer perlu dijalankan lebih dulu.</p>;
  }
  const params = await searchParams;
  const status = isStatus(params.status) ? params.status : undefined;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const page = Math.min(200, Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1));
  const contains = { contains: q, mode: "insensitive" as const };

  const [rows, counts, unsynced] = await Promise.all([
    prisma.associateTrainer.findMany({
      where: {
        status: status ?? { not: "ERASED" },
        ...(q ? { OR: [{ name: contains }, { registrationNumber: contains }, { city: contains }, { academyCodes: { has: q.toUpperCase() } }] } : {}),
      },
      select: { id: true, registrationNumber: true, name: true, headline: true, city: true, status: true, academyCodes: true, publishedAt: true, createdAt: true },
      orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize + 1,
    }),
    prisma.associateTrainer.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.associateTrainer.count({ where: pendingSyncWhere() }),
  ]);
  const total = new Map(counts.map((row) => [row.status, row._count._all]));
  const query = (extra: Record<string, string | undefined>) => ({ pathname: "/admin/trainer", query: Object.fromEntries(Object.entries({ status, q, ...extra }).filter(([, value]) => value)) });
  const pill = (active: boolean) => `rounded-lg px-3 py-1.5 text-xs font-semibold ${active ? "bg-[var(--navy)] text-white dark:bg-[var(--gold)] dark:text-[#071528]" : "border border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-secondary)]"}`;

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Associate Trainer</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Seleksi pendaftar, atur profil publik, dan kirim trainer aktif ke RTICORE untuk penugasan dan honor.
        </p>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          {getRticoreConfig()
            ? unsynced ? `${unsynced} data belum terkirim ke RTICORE. Buka salah satunya lalu pilih Kirim ulang.` : "Semua data trainer sudah sama dengan RTICORE."
            : "Sambungan ke RTICORE belum dikonfigurasi. Data tersimpan di sini dan terkirim setelah sambungan aktif."}
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Link href={query({ status: undefined })} className={pill(!status)}>Semua</Link>
        {(Object.keys(TRAINER_STATUS_LABELS) as TrainerStatus[]).map((key) => (
          <Link key={key} href={query({ status: key })} className={pill(status === key)}>{TRAINER_STATUS_LABELS[key]} ({total.get(key) ?? 0})</Link>
        ))}
      </div>
      <form action="/admin/trainer" className="flex flex-wrap items-end gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <label className="grid gap-1 text-sm">Nama, nomor, kota, atau kode academy<input name="q" defaultValue={q} maxLength={80} className="rti-input" /></label>
        <button type="submit" className="min-h-[44px] rounded-lg bg-[var(--royal)] px-4 text-sm font-semibold text-white">Cari</button>
      </form>
      <ul className="grid gap-2">
        {rows.slice(0, pageSize).map((row) => (
          <li key={row.id} className="rti-card flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <div className="min-w-0">
              <Link href={`/admin/trainer/${row.id}`} prefetch={false} className="font-semibold text-[var(--royal)] underline">{row.name}</Link>
              <p className="text-xs text-[var(--text-secondary)]">{[row.headline, row.city].filter(Boolean).join(" · ")}</p>
              <p className="text-xs text-[var(--text-secondary)]">{row.registrationNumber} · {dateFormat.format(row.createdAt)} · {row.academyCodes.join(", ")}</p>
            </div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">{TRAINER_STATUS_LABELS[row.status]}{row.publishedAt && " · Tampil di situs"}</p>
          </li>
        ))}
        {!rows.length && <li className="text-sm text-[var(--text-secondary)]">Belum ada trainer yang cocok.</li>}
      </ul>
      <div className="flex gap-4 text-sm font-semibold text-[var(--royal)]">
        {page > 1 && <Link href={query({ page: String(page - 1) })} className="underline">Sebelumnya</Link>}
        {rows.length > pageSize && <Link href={query({ page: String(page + 1) })} className="underline">Berikutnya</Link>}
      </div>
    </section>
  );
}
