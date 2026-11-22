import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { hasPermission } from "@/lib/auth/rbac";
import { getAdminSession } from "@/lib/auth/session";

const consentLabels = {
  essential: "Esensial",
  analytics: "Analitik",
  marketing: "Pemasaran",
  whatsapp: "WhatsApp",
  aiChat: "AI Chat",
};

function summarizeConsent(categories: Prisma.JsonValue) {
  if (!categories || typeof categories !== "object" || Array.isArray(categories)) return "—";
  return Object.entries(consentLabels)
    .filter(([key]) => categories[key] === true)
    .map(([, label]) => label)
    .join(", ") || "—";
}

export default async function AdminAuditPage() {
  const session = await getAdminSession();
  if (!session || !session.totpVerified) redirect("/admin/login");
  if (!hasPermission(session.roleCode, "audit:read")) redirect("/admin");

  const [logs, consents] = await Promise.all([
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
    prisma.consentRecord.findMany({
      orderBy: { consentedAt: "desc" },
      take: 100,
      select: { id: true, consentedAt: true, categoriesJson: true, policyVersion: true, revokedAt: true },
    }),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-sans text-2xl font-bold text-[var(--text-primary)]">
          Audit Log
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Riwayat terbaru perubahan katalog, harga, pengaturan, dan autentikasi. Email aktor disamarkan.
        </p>
      </div>

      <section id="consent-pdp" aria-labelledby="consent-heading" className="rti-card overflow-x-auto p-5">
        <h2 id="consent-heading" className="text-base font-bold text-[var(--text-primary)]">Catatan Consent PDP</h2>
        <table className="mt-3 w-full min-w-[560px] text-left text-xs">
          <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
            <tr>
              <th scope="col" className="py-2 pr-3">Waktu</th>
              <th scope="col" className="py-2 pr-3">Versi Kebijakan</th>
              <th scope="col" className="py-2 pr-3">Kategori Disetujui</th>
              <th scope="col" className="py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {consents.length === 0 ? (
              <tr><td colSpan={4} className="py-4 text-center text-[var(--text-secondary)]">Belum ada catatan consent.</td></tr>
            ) : consents.map((record) => (
              <tr key={record.id}>
                <td className="whitespace-nowrap py-2.5 pr-3">{record.consentedAt.toLocaleString("id-ID")}</td>
                <td className="py-2.5 pr-3">{record.policyVersion}</td>
                <td className="py-2.5 pr-3">{summarizeConsent(record.categoriesJson)}</td>
                <td className="py-2.5">{record.revokedAt ? "Dicabut" : "Tercatat"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="rti-card overflow-x-auto p-5">
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
            <tr>
              <th className="py-2 pr-3">Waktu</th>
              <th className="py-2 pr-3">Aktor</th>
              <th className="py-2 pr-3">Aksi</th>
              <th className="py-2 pr-3">Entitas</th>
              <th className="py-2">Ringkasan Perubahan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-[var(--text-secondary)]">
                  Belum ada log tercatat.
                </td>
              </tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2.5 pr-3 whitespace-nowrap text-[var(--text-secondary)]">
                    {new Date(l.createdAt).toLocaleString("id-ID")}
                  </td>
                  <td className="py-2.5 pr-3 font-mono">{l.actorEmail || "system"}</td>
                  <td className="py-2.5 pr-3 font-bold text-[var(--royal)]">{l.action}</td>
                  <td className="py-2.5 pr-3">{l.entityType}</td>
                  <td className="py-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                    {l.afterJson ? JSON.stringify(l.afterJson).slice(0, 140) : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
