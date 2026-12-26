import Link from "next/link";
import type { LeadStage, PublicLeadKind } from "@prisma/client";
import { requireAdminPagePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { NEXT_ACADEMY_SEGMENT } from "@/lib/leads/next-academy";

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
  "RENEWAL_UPSELL",
];

export default async function PublicLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ after?: string; reference?: string; stage?: string; campaign?: string }>;
}) {
  await requireAdminPagePermission("crm:manage");

  const { after, reference: rawReference, stage: rawStage, campaign } = await searchParams;
  const nextOnly = campaign === NEXT_ACADEMY_SEGMENT;
  const reference = typeof rawReference === "string" ? rawReference.trim().slice(0, 64).toUpperCase() : "";
  const activeStage =
    typeof rawStage === "string" && VALID_STAGES.includes(rawStage as LeadStage)
      ? (rawStage as LeadStage)
      : undefined;
  const cursor =
    typeof after === "string" && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(after)
      ? after
      : undefined;

  const [results, summary, sources, plannerCount, unassignedCount, nextCount] = await Promise.all([
    prisma.publicLeadSubmission.findMany({
      where: {
        lead: {
          deletedAt: null,
          ...(activeStage ? { stage: activeStage } : {}),
          ...(nextOnly ? { segment: NEXT_ACADEMY_SEGMENT } : {}),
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
            segment: true,
            code: true,
            stage: true,
            score: true,
            ownerId: true,
            utmJson: true,
            notification: { select: { status: true } },
          },
        },
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      take: pageSize + 1,
    }),
    prisma.$queryRaw<{ kind: PublicLeadKind; stage: LeadStage; total: bigint }[]>`
      SELECT submission.kind::text, lead.stage::text, COUNT(*) AS total
      FROM "PublicLeadSubmission" submission JOIN "Lead" lead ON lead.id = submission."leadId"
      WHERE lead."deletedAt" IS NULL
      GROUP BY submission.kind, lead.stage
    `,
    prisma.$queryRaw<{ source: string; total: bigint }[]>`
      SELECT COALESCE(NULLIF(lower(left(btrim(lead."utmJson"->>'utm_source'), 80)), ''), 'direct / organic') AS source,
        COUNT(*) AS total
      FROM "PublicLeadSubmission" submission JOIN "Lead" lead ON lead.id = submission."leadId"
      WHERE lead."deletedAt" IS NULL
      GROUP BY 1
      ORDER BY total DESC, source
      LIMIT 5
    `,
    prisma.tnaSubmission.count({ where: { lead: { deletedAt: null, publicSubmission: { isNot: null } }, gapsJson: { path: ["requestOrigin"], equals: "HRD_PLANNER" } } }),
    prisma.lead.count({ where: { deletedAt: null, ownerId: null, publicSubmission: { isNot: null }, stage: { in: ["NEW", "CONTACTED", "QUALIFIED", "QUOTE_SENT", "NEGOTIATION"] } } }),
    prisma.publicLeadSubmission.count({ where: { lead: { deletedAt: null, segment: NEXT_ACADEMY_SEGMENT }, consent: { revokedAt: null } } }),
  ]);

  const visible = results.slice(0, pageSize);
  const nextCursor = results.length > pageSize ? visible.at(-1)?.id : undefined;

  // Funnel KPI Calculations
  const totalLeads = summary.reduce((sum, { total }) => sum + Number(total), 0);
  const activePipeline = summary.reduce((sum, { stage, total }) =>
    ["QUALIFIED", "QUOTE_SENT", "NEGOTIATION"].includes(stage) ? sum + Number(total) : sum, 0);
  const wonCount = summary.reduce((sum, { stage, total }) =>
    ["WON", "DELIVERED", "RENEWAL_UPSELL"].includes(stage) ? sum + Number(total) : sum, 0);
  const conversionRate = totalLeads > 0 ? Math.round((wonCount / totalLeads) * 100) : 0;

  const kindCounts = summary.reduce<Record<string, number>>((acc, { kind, total }) => {
    acc[kind] = (acc[kind] ?? 0) + Number(total);
    return acc;
  }, {});
  const topSources = sources.map(({ source, total }) => [source, Number(total)] as const);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Prospek Masuk &amp; Funnel CRM</h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Ringkasan seluruh pengajuan TNA, RFQ, HRD Training Planner, Request Tema, pra-pendaftaran NeXT Academy, dan pembukaan harga.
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

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rti-card p-4"><p className="text-sm">RFQ dari HRD Planner 2.0</p><p className="text-2xl font-bold">{plannerCount}</p></div>
        <div className="rti-card p-4"><p className="text-sm">Prospek aktif tanpa PIC</p><p className="text-2xl font-bold">{unassignedCount}</p></div>
        <div className="rti-card p-4"><p className="text-sm">Prospek baru (perlu review)</p><p className="text-2xl font-bold">{summary.reduce((n, item) => n + (item.stage === "NEW" ? Number(item.total) : 0), 0)}</p></div>
      </div>
      <p className="text-xs text-[var(--text-secondary)]">Atribusi hanya berasal dari pengajuan tercatat. Klik, draft proposal dan simulasi anggaran bukan lead atau kontrak. Data GA4 dan Search Console belum ditampilkan di sini.</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/admin/prospek?campaign=next-academy" className={`rounded-full border px-4 py-2 text-sm font-bold ${nextOnly ? "bg-[var(--navy)] text-white" : "border-[var(--border-strong)]"}`}>
          NeXT Academy ({nextCount} minat aktif)
        </Link>
        {nextOnly && <Link href="/admin/prospek" className="inline-flex items-center text-sm font-semibold underline">Lihat semua prospek</Link>}
      </div>
      {/* Stage Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <Link
          href={{ pathname: "/admin/prospek", query: { ...(reference ? { reference } : {}), ...(nextOnly ? { campaign: NEXT_ACADEMY_SEGMENT } : {}) } }}
          className={`rounded-lg px-3 py-1.5 font-semibold transition ${
            !activeStage
              ? "bg-[var(--navy)] text-white dark:bg-[var(--gold)] dark:text-[#071528]"
              : "border border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-secondary)]"
          }`}
        >
          Semua status{nextOnly ? "" : ` (${totalLeads})`}
        </Link>
        {VALID_STAGES.map((stage) => (
          <Link
            key={stage}
            href={{ pathname: "/admin/prospek", query: { stage, ...(reference ? { reference } : {}), ...(nextOnly ? { campaign: NEXT_ACADEMY_SEGMENT } : {}) } }}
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
        {nextOnly && <input type="hidden" name="campaign" value={NEXT_ACADEMY_SEGMENT} />}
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
                  {submission.organization} · {submission.lead.segment === NEXT_ACADEMY_SEGMENT ? "NeXT Academy · Pra-pendaftaran" : submission.kind} · {dateFormat.format(submission.createdAt)}
                  {utmLabel ? ` · utm:${utmLabel}` : ""}
                </p>
              </div>
              <p className="text-xs font-semibold">
                {submission.lead.stage} · Skor {submission.lead.score} · {submission.lead.ownerId ? "PIC tersedia" : "Belum ada PIC"} · Notifikasi {submission.lead.notification?.status ?? "—"}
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
              ...(nextOnly ? { campaign: NEXT_ACADEMY_SEGMENT } : {}),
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
