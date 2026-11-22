import Link from "next/link";
import { redirect } from "next/navigation";
import type { LeadStage } from "@prisma/client";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";

const pageSize = 30;
const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });
const VALID_STAGES: LeadStage[] = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "QUOTE_SENT",
  "NEGOTIATION",
  "WON",
  "LOST",
  "DELIVERED",
];

export default async function PublicLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ after?: string; reference?: string; stage?: string }>;
}) {
  const session = await getAdminSession();
  if (!session?.totpVerified) redirect("/admin/login");
  if (!hasPermission(session.roleCode, "crm:manage")) redirect("/admin");

  const { after, reference: rawReference, stage: rawStage } = await searchParams;
  const reference = typeof rawReference === "string" ? rawReference.trim().slice(0, 64).toUpperCase() : "";
  const activeStage =
    typeof rawStage === "string" && VALID_STAGES.includes(rawStage as LeadStage)
      ? (rawStage as LeadStage)
      : undefined;
  const cursor =
    typeof after === "string" && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(after)
      ? after
      : undefined;

  const [results, allSummaryRows] = await Promise.all([
    prisma.publicLeadSubmission.findMany({
      where: {
        lead: {
          deletedAt: null,
          ...(activeStage ? { stage: activeStage } : {}),
        },
        ...(reference ? { OR: [{ referenceCode: reference }, { lead: { code: reference, deletedAt: null } }] } : {}),
      },
      select: {
        id: true,
        referenceCode: true,
        kind: true,
        organization: true,
        createdAt: true,
        lead: {
          select: {
            code: true,
            stage: true,
            utmJson: true,
            notification: { select: { status: true } },
          },
        },
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      take: pageSize + 1,
    }),
    prisma.publicLeadSubmission.findMany({
      where: { lead: { deletedAt: null } },
      select: {
        kind: true,
        lead: { select: { stage: true, utmJson: true } },
      },
    }),
  ]);

  const visible = results.slice(0, pageSize);
  const nextCursor = results.length > pageSize ? visible.at(-1)?.id : undefined;

  // Funnel KPI Calculations
  const totalLeads = allSummaryRows.length;
  const activePipeline = allSummaryRows.filter((r) =>
    ["QUALIFIED", "QUOTE_SENT", "NEGOTIATION"].includes(r.lead.stage)
  ).length;
  const wonCount = allSummaryRows.filter((r) =>
    ["WON", "DELIVERED", "RENEWAL_UPSELL"].includes(r.lead.stage)
  ).length;
  const conversionRate = totalLeads > 0 ? Math.round((wonCount / totalLeads) * 100) : 0;

  const kindCounts = allSummaryRows.reduce<Record<string, number>>((acc, row) => {
    acc[row.kind] = (acc[row.kind] ?? 0) + 1;
    return acc;
  }, {});

  const utmCounts = allSummaryRows.reduce<Record<string, number>>((acc, row) => {
    const utm = row.lead.utmJson as Record<string, unknown> | null;
    const source = typeof utm?.utm_source === "string" && utm.utm_source.trim()
      ? utm.utm_source.trim().toLowerCase()
      : "direct / organic";
    acc[source] = (acc[source] ?? 0) + 1;
    return acc;
  }, {});
  const topSources = Object.entries(utmCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Prospek Masuk &amp; Funnel CRM</h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Ringkasan seluruh pengajuan TNA, RFQ, HRD Training Planner, Request Tema, dan pembukaan harga.
        </p>
      </div>

      {/* KPI Funnel Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rti-card p-4">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Total Prospek Masuk</span>
          <p className="mt-1.5 font-editorial text-3xl font-bold text-[var(--navy)] dark:text-[var(--gold)]">
            {totalLeads}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            RFQ: {kindCounts.RFQ ?? 0} · TNA: {kindCounts.TNA ?? 0} · Topik: {kindCounts.TOPIC ?? 0}
          </p>
        </div>

        <div className="rti-card p-4">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Pipeline Aktif</span>
          <p className="mt-1.5 font-editorial text-3xl font-bold text-[var(--royal)]">
            {activePipeline}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            Qualified, Proposal Terkirim &amp; Negosiasi
          </p>
        </div>

        <div className="rti-card p-4">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Won / Selesai</span>
          <p className="mt-1.5 font-editorial text-3xl font-bold text-[var(--teal)]">
            {wonCount}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            Rasio Konversi: <strong>{conversionRate}%</strong>
          </p>
        </div>

        <div className="rti-card p-4">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Atribusi Sumber (UTM)</span>
          <ul className="mt-2 space-y-1 text-[11px] text-[var(--text-secondary)]">
            {topSources.length === 0 ? (
              <li>Belum ada data atribusi</li>
            ) : (
              topSources.map(([src, count]) => (
                <li key={src} className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono">{src}</span>
                  <strong className="text-[var(--text-primary)]">{count}</strong>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      {/* Stage Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <Link
          href={reference ? `/admin/prospek?reference=${encodeURIComponent(reference)}` : "/admin/prospek"}
          className={`rounded-lg px-3 py-1.5 font-semibold transition ${
            !activeStage
              ? "bg-[var(--navy)] text-white dark:bg-[var(--gold)] dark:text-[#071528]"
              : "border border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-secondary)]"
          }`}
        >
          Semua ({totalLeads})
        </Link>
        {VALID_STAGES.map((stage) => (
          <Link
            key={stage}
            href={{ pathname: "/admin/prospek", query: { stage, ...(reference ? { reference } : {}) } }}
            className={`rounded-lg px-3 py-1.5 font-semibold transition ${
              activeStage === stage
                ? "bg-[var(--royal)] text-white"
                : "border border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-secondary)]"
            }`}
          >
            {stage}
          </Link>
        ))}
      </div>

      <form action="/admin/prospek" className="flex flex-wrap items-end gap-2">
        {activeStage && <input type="hidden" name="stage" value={activeStage} />}
        <label className="grid gap-1 text-sm">
          Nomor referensi
          <input name="reference" defaultValue={reference} maxLength={64} className="rti-input" />
        </label>
        <button type="submit" className="rounded-lg bg-[var(--royal)] px-4 py-2 text-sm font-semibold text-white">
          Cari
        </button>
      </form>

      <ul className="grid gap-2">
        {visible.map((submission) => {
          const utm = submission.lead.utmJson as Record<string, unknown> | null;
          const utmLabel = typeof utm?.utm_source === "string" ? utm.utm_source : null;
          return (
            <li key={submission.id} className="rti-card flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <Link
                  href={`/admin/prospek/${submission.id}`}
                  prefetch={false}
                  className="break-all font-semibold text-[var(--royal)] underline"
                >
                  {submission.referenceCode}
                </Link>
                <p className="text-xs text-[var(--text-secondary)]">
                  {submission.organization} · {submission.kind} · {dateFormat.format(submission.createdAt)}
                  {utmLabel ? ` · utm:${utmLabel}` : ""}
                </p>
              </div>
              <p className="text-xs font-semibold">
                {submission.lead.stage} · Notifikasi {submission.lead.notification?.status ?? "—"}
              </p>
            </li>
          );
        })}
        {visible.length === 0 && (
          <li className="text-sm text-[var(--text-secondary)]">Belum ada pengajuan yang cocok.</li>
        )}
      </ul>

      {nextCursor && (
        <Link
          href={{
            pathname: "/admin/prospek",
            query: {
              after: nextCursor,
              ...(reference ? { reference } : {}),
              ...(activeStage ? { stage: activeStage } : {}),
            },
          }}
          className="text-sm font-semibold text-[var(--royal)] underline"
        >
          Pengajuan berikutnya
        </Link>
      )}
    </section>
  );
}
