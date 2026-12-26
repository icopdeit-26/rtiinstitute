import type { ReactNode } from "react";
import { hasPermission } from "@/lib/auth/rbac";
import { requireAdminPagePermission } from "@/lib/auth/session";
import { getSeoReport, LEAD_WINDOW_DAYS, REVIEW_INTERVAL_DAYS } from "@/lib/seo/admin-report";
import { TITLE_LIMIT } from "@/lib/seo/metadata";

const DATE = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });
const LINK = "font-semibold text-[var(--royal)] underline underline-offset-2";

function Panel({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="rti-card p-5">
      <h2 className="text-base font-bold text-[var(--text-primary)]">{title}</h2>
      {note && <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)]">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Table({ head, rows, empty, wide = false }: { head: string[]; rows: ReactNode[][]; empty: string; wide?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full text-left text-xs ${wide ? "min-w-[560px]" : ""}`}>
        <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
          <tr>{head.map((label) => <th key={label} scope="col" className="py-2 pr-3 font-semibold last:pr-0">{label}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-primary)]">
          {rows.length
            ? rows.map((cells, index) => <tr key={index}>{cells.map((cell, column) => <td key={column} className="py-2.5 pr-3 align-top [overflow-wrap:anywhere] last:pr-0">{cell}</td>)}</tr>)
            : <tr><td colSpan={head.length} className="py-4 text-[var(--text-secondary)]">{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function Status({ ok, yes, no }: { ok: boolean; yes: string; no: string }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold ${ok ? "bg-[#0F766E]/12 text-[#0B5D56] dark:text-[#5EEAD4]" : "bg-[#A8843E]/15 text-[#7E5F22] dark:text-[#E2C78E]"}`}>
      {ok ? yes : no}
    </span>
  );
}

export default async function AdminSeoPage() {
  const session = await requireAdminPagePermission("pages:read");
  const report = await getSeoReport({ includeLeads: hasPermission(session.roleCode, "crm:manage") });
  const urls = report.sections.reduce((total, { urls: count }) => total + count, 0);
  const { duplicateTitles, duplicateDescriptions, longTitles } = report.metadata;
  const leadRows = (rows: Array<{ label: string; total: number; quoted: number }>) => rows.map((row) => [row.label, row.total, row.quoted]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-sans text-2xl font-bold text-[var(--text-primary)]">SEO dan konten</h1>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)]">
          Dihitung langsung dari katalog, konten, dan pengajuan yang tersimpan. Angka dari layanan yang belum terhubung tidak ditampilkan.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Sumber data pencarian" note="Impresi, klik, posisi, dan sesi organik baru tersedia setelah layanan berikut dihubungkan.">
          <Table
            head={["Layanan", "Status", "Data dan langkah berikutnya"]}
            empty=""
            rows={report.integrations.map((item) => [
              <span key="name" className="font-semibold">{item.name}</span>,
              <Status key="status" ok={item.connected} yes="TERKONFIGURASI" no="NOT CONNECTED" />,
              <span key="next" className="text-[var(--text-secondary)]">{item.provides}.{item.connected ? "" : ` ${item.next}.`}</span>,
            ])}
          />
        </Panel>

        <Panel title="Pengindeksan">
          <p className="text-sm text-[var(--text-primary)]">
            <Status ok={report.indexable} yes="BOLEH DIINDEKS" no="DITAHAN DARI PENGINDEKSAN" />
            <span className="ml-2">{urls} URL di sitemap, {report.redirects} pengalihan slug tersimpan.</span>
          </p>
          <div className="mt-3">
            <Table
              head={["Sitemap", "URL"]}
              empty="Sitemap kosong."
              rows={report.sections.map(({ section, urls: count }) => [<a key={section} href={`/sitemaps/${section}.xml`} className={LINK}>{section}.xml</a>, count])}
            />
          </div>
        </Panel>
      </div>

      <Panel title="Metadata program" note="Judul dan deskripsi disusun otomatis dari katalog bila editor tidak mengisinya. Perbaiki lewat Katalog & Excel.">
        <Table
          wide
          head={["Pemeriksaan", "Hasil", "Program"]}
          empty=""
          rows={[
            ["Judul ganda", duplicateTitles],
            ["Deskripsi ganda", duplicateDescriptions],
            [`Judul lebih dari ${TITLE_LIMIT} karakter`, longTitles.map((page) => [page])],
          ].map(([label, groups]) => {
            const list = groups as Array<Array<{ code: string }>>;
            return [
              label as string,
              <Status key="status" ok={!list.length} yes="TIDAK ADA" no={`${list.length} TEMUAN`} />,
              list.slice(0, 8).map((group) => group.map(({ code }) => code).join(" = ")).join(", ") || "Tidak ada",
            ];
          })}
        />
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Kelengkapan konten" note={`${report.openSessions} kelas publik terbuka. Data Event untuk mesin pencari baru dapat dibuat setelah ada jadwal.`}>
          <ul className="space-y-3">
            {report.completeness.map(({ label, done, total }) => (
              <li key={label} className="text-xs">
                <div className="flex justify-between gap-3 text-[var(--text-primary)]"><span>{label}</span><span className="font-bold tabular-nums">{done} dari {total}</span></div>
                <div aria-hidden="true" className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                  <div className="h-full rounded-full bg-[var(--royal)]" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
                </div>
              </li>
            ))}
          </ul>
          {report.draftSegments.length > 0 && (
            <p className="mt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
              Segmen yang belum terbit: {report.draftSegments.map(({ nameId }) => nameId).join(", ")}.
            </p>
          )}
        </Panel>

        <Panel title="Landing page dan kata kunci utama" note="Satu maksud pencarian diarahkan ke satu halaman.">
          <div className="max-h-96 overflow-y-auto">
            <Table
              head={["Halaman", "Kata kunci utama"]}
              empty=""
              rows={report.landingPages.map((page) => [<a key={page.path} href={page.path} className={LINK}>{page.label}</a>, page.keyword])}
            />
          </div>
        </Panel>
      </div>

      <Panel title="Artikel terbit" note={`Jatuh tempo tinjauan dihitung ${REVIEW_INTERVAL_DAYS} hari sejak pembaruan terakhir.`}>
        <Table
          wide
          head={["Artikel", "Peninjau", "Diperbarui", "Tinjau paling lambat"]}
          empty="Belum ada artikel terbit."
          rows={report.articles.map((article) => [
            <a key={article.slug} href={`/insight/${article.slug}`} className={LINK}>{article.title}</a>,
            article.reviewer, DATE.format(new Date(article.updatedAt)), DATE.format(article.dueAt),
          ])}
        />
      </Panel>

      <Panel title="Draf menunggu tinjauan ahli" note="Belum tampil di situs publik. Baca isinya di sini, lalu catat koreksi untuk tim konten.">
        <div className="space-y-2">
          {report.drafts.map((draft) => (
            <details key={draft.slug} className="rounded-xl border border-[var(--border-subtle)] px-4">
              <summary className="cursor-pointer py-3 text-sm font-semibold text-[var(--text-primary)]">{draft.title}</summary>
              <div className="max-w-3xl space-y-4 pb-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                <p>{draft.summary}</p>
                {draft.sections.map((section) => (
                  <div key={section.heading}>
                    <h3 className="font-sans text-sm font-bold text-[var(--text-primary)]">{section.heading}</h3>
                    {section.paragraphs.map((text) => <p key={text} className="mt-1.5">{text}</p>)}
                    {section.bullets && <ul className="mt-1.5 list-disc space-y-1 pl-5">{section.bullets.map((text) => <li key={text}>{text}</li>)}</ul>}
                  </div>
                ))}
                <p className="text-xs">Rujukan: {draft.references.join("; ")}</p>
              </div>
            </details>
          ))}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
          Rencana berikutnya: {report.backlog.map(({ title }) => title).join("; ")}.
        </p>
      </Panel>

      {report.leads && (
        <Panel title={`Pengajuan ${LEAD_WINDOW_DAYS} hari terakhir`} note="Kolom Penawaran menghitung prospek yang sudah dikirimi penawaran atau lebih jauh. Tahap Memenuhi kriteria tidak dipakai karena TNA dan RFQ masuk ke tahap itu secara otomatis. Kanal hanya tercatat bila pengunjung menyetujui analitik dan datang lewat tautan ber-UTM.">
          <div className="grid gap-6 lg:grid-cols-3">
            <Table head={["Halaman atau formulir", "Masuk", "Penawaran"]} rows={leadRows(report.leads.byForm)} empty="Belum ada pengajuan." />
            <Table head={["Kanal", "Masuk", "Penawaran"]} rows={leadRows(report.leads.byChannel)} empty="Belum ada pengajuan." />
            <Table head={["Jenis", "Masuk", "Penawaran"]} rows={leadRows(report.leads.byKind)} empty="Belum ada pengajuan." />
          </div>
        </Panel>
      )}
    </div>
  );
}
