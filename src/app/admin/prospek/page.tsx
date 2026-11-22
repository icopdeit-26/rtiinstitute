import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";

const pageSize = 30;
const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });

export default async function PublicLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ after?: string; reference?: string }>;
}) {
  const session = await getAdminSession();
  if (!session?.totpVerified) redirect("/admin/login");
  if (!hasPermission(session.roleCode, "crm:manage")) redirect("/admin");
  const { after, reference: rawReference } = await searchParams;
  const reference = typeof rawReference === "string" ? rawReference.trim().slice(0, 64).toUpperCase() : "";
  const cursor = typeof after === "string" && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(after) ? after : undefined;
  const results = await prisma.publicLeadSubmission.findMany({
    where: {
      lead: { deletedAt: null },
      ...(reference ? { OR: [{ referenceCode: reference }, { lead: { code: reference, deletedAt: null } }] } : {}),
    },
    select: {
      id: true, referenceCode: true, kind: true, organization: true, createdAt: true,
      lead: { select: { code: true, stage: true, notification: { select: { status: true } } } },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    take: pageSize + 1,
  });
  const visible = results.slice(0, pageSize);
  const nextCursor = results.length > pageSize ? visible.at(-1)?.id : undefined;

  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-bold text-[var(--text-primary)]">Prospek masuk</h1>
      <form action="/admin/prospek" className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1 text-sm">
          Nomor referensi
          <input name="reference" defaultValue={reference} maxLength={64} className="rti-input" />
        </label>
        <button type="submit" className="rounded-lg bg-[var(--royal)] px-4 py-2 text-sm font-semibold text-white">Cari</button>
      </form>
      <ul className="grid gap-2">
        {visible.map((submission) => (
          <li key={submission.id} className="rti-card flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <div>
              <Link
                href={`/admin/prospek/${submission.id}`}
                prefetch={false}
                className="break-all font-semibold text-[var(--royal)] underline"
              >
                {submission.referenceCode}
              </Link>
              <p>{submission.organization} · {submission.kind} · {dateFormat.format(submission.createdAt)}</p>
            </div>
            <p>{submission.lead.stage} · Notifikasi {submission.lead.notification?.status ?? "—"}</p>
          </li>
        ))}
        {visible.length === 0 && <li className="text-sm text-[var(--text-secondary)]">Belum ada pengajuan yang cocok.</li>}
      </ul>
      {nextCursor && (
        <Link
          href={{ pathname: "/admin/prospek", query: { after: nextCursor, ...(reference ? { reference } : {}) } }}
          className="text-sm font-semibold text-[var(--royal)] underline"
        >
          Pengajuan berikutnya
        </Link>
      )}
    </section>
  );
}
