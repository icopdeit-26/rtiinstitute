import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { hasPermission } from "@/lib/auth/rbac";
import { getAdminSession } from "@/lib/auth/session";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session || !session.totpVerified) redirect("/admin/login");
  const canReadPricing = hasPermission(session.roleCode, "pricing:read");
  const canReadAudit = hasPermission(session.roleCode, "audit:read");
  const canManageCrm = hasPermission(session.roleCode, "crm:manage");

  const [
    academiesCount,
    programsCount,
    flagshipsCount,
    tiersCount,
    leadsCount,
    consentCount,
    recentAudits,
  ] = await Promise.all([
    prisma.academy.count({ where: { deletedAt: null } }),
    prisma.program.count({ where: { deletedAt: null } }),
    prisma.flagship.count({ where: { deletedAt: null } }),
    canReadPricing ? prisma.priceTier.count({ where: { deletedAt: null } }) : null,
    canManageCrm ? prisma.publicLeadSubmission.count({ where: { lead: { deletedAt: null } } }) : null,
    canReadAudit ? prisma.consentRecord.count() : null,
    canReadAudit ? prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }) : null,
  ]);

  const cards = [
    { label: "Academy Aktif", value: academiesCount, href: "/admin/katalog" },
    { label: "Total Program Katalog", value: programsCount, href: "/admin/katalog" },
    { label: "Program Flagship", value: flagshipsCount, href: "/admin/katalog" },
    { label: "Prospek Masuk (CRM)", value: leadsCount, href: "/admin/prospek" },
    { label: "Tier Harga Aktif", value: tiersCount, href: "/admin/harga" },
    { label: "Catatan Consent PDP", value: consentCount, href: "/admin/audit#consent-pdp" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-bold text-[var(--text-primary)]">
          Dashboard Pengelolaan RTI Institute
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Semua perubahan konten, harga, tema, dan kontak langsung dipublikasikan ke situs publik tanpa deploy ulang.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.filter((card) => card.value !== null).map((c) => (
          <Link key={c.label} href={c.href} className="rti-card rti-card-hover p-5">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">{c.label}</span>
            <p className="mt-2 font-editorial text-3xl font-bold text-[var(--navy)] dark:text-[var(--gold)]">
              {c.value}
            </p>
          </Link>
        ))}
      </div>

      {recentAudits && (
      <div className="rti-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
            Aktivitas Audit Terbaru
          </h2>
          <Link href="/admin/audit" className="text-xs font-bold text-[var(--royal)] hover:underline">
            Lihat Semua →
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="py-2 pr-3">Waktu</th>
                <th className="py-2 pr-3">Aktor (Masked)</th>
                <th className="py-2 pr-3">Aksi</th>
                <th className="py-2">Entitas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {recentAudits.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-[var(--text-secondary)]">
                    Belum ada log aktivitas tercatat.
                  </td>
                </tr>
              ) : (
                recentAudits.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">
                      {new Date(log.createdAt).toLocaleString("id-ID")}
                    </td>
                    <td className="py-2.5 pr-3 font-mono">{log.actorEmail || "system"}</td>
                    <td className="py-2.5 pr-3 font-bold text-[var(--royal)]">{log.action}</td>
                    <td className="py-2.5">{log.entityType}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
}
