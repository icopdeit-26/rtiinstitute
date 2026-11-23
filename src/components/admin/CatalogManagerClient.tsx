"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Edit3,
  FileSpreadsheet,
  FolderKanban,
  Globe,
  History,
  RotateCcw,
  Sliders,
  Upload,
  X,
} from "lucide-react";
import { formatIDR } from "@/lib/utils";
import { Modal } from "@/components/shared/Modal";

export interface AdminProgramRow {
  id: string;
  code: string;
  slug: string;
  titleId: string;
  taglineId: string;
  level: string;
  days: number;
  updatedAt: string;
  status: string;
  priceTierKey: string;
  inhousePrice: number | null;
  academyCode: string;
  academyShort: string;
}

interface EditableProgram extends AdminProgramRow {
  titleEn: string;
  isFlagship: boolean;
  priceOverrideInhouse: string;
  priceOverridePublic: string;
  target: string;
  whyId: string;
  businessRelevance: string;
  regulatoryRelevance: string;
  topicsText: string;
  deliverablesText: string;
  seoTitle: string;
  seoDescription: string;
  changeNote: string;
}

interface ProgramDetailApiResponse {
  program: {
    id: string;
    code: string;
    slug: string;
    titleId: string;
    titleEn?: string | null;
    taglineId: string;
    level: string;
    days: number | string;
    updatedAt: string;
    status: string;
    priceTierKey: string;
    priceOverrideInhouse?: number | string | null;
    priceOverridePublic?: number | string | null;
    isFlagship?: boolean;
    target?: string;
    whyId?: string;
    businessRelevance?: string;
    regulatoryRelevance?: string;
    topics?: string[];
    deliverables?: string[];
    seoTitle?: string | null;
    seoDescription?: string | null;
  };
  versions: ProgramVersion[];
}

type ProgramVersion = { versionNo: number; note: string | null; createdAt: string };
type ImportReport = {
  dryRun: boolean;
  counts: Record<string, number>;
  errors: Array<{ sheet: string; row: number; code?: string; message: string }>;
};
type EditTab = "basic" | "content" | "seo" | "history";

async function readResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(typeof data?.error === "string" ? data.error : "Permintaan tidak dapat diproses.");
  }
  return data as T;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Permintaan tidak dapat diproses.";
}

function splitNonEmptyLines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function CatalogManagerClient({
  programs,
  tiers,
  canEditPricing,
  canEditCatalog,
  canValidateCatalog,
  canImportCatalog,
}: {
  programs: AdminProgramRow[];
  tiers: Array<{ key: string; tierName: string; inhousePrice: number }>;
  canEditPricing: boolean;
  canEditCatalog: boolean;
  canValidateCatalog: boolean;
  canImportCatalog: boolean;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState<10 | 50 | 100>(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [editing, setEditing] = useState<EditableProgram | null>(null);
  const [editTab, setEditTab] = useState<EditTab>("basic");
  const [detailLoaded, setDetailLoaded] = useState(false);
  const [versions, setVersions] = useState<ProgramVersion[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const historyRequest = useRef<AbortController | null>(null);
  const [changingProgram, setChangingProgram] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Excel import state
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [importReport, setImportReport] = useState<ImportReport | null>(null);
  const [importing, setImporting] = useState(false);

  const filtered = programs.filter(
    (p) =>
      p.code.toLowerCase().includes(search.toLowerCase()) ||
      p.titleId.toLowerCase().includes(search.toLowerCase()) ||
      p.academyCode.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, filtered.length);
  const paginatedPrograms = filtered.slice(startIdx, endIdx);

  function closeEdit() {
    historyRequest.current?.abort();
    setEditing(null);
    setDetailLoaded(false);
  }

  async function openEdit(p: AdminProgramRow) {
    historyRequest.current?.abort();
    const controller = new AbortController();
    historyRequest.current = controller;
    setEditTab("basic");
    setDetailLoaded(false);
    setEditing({
      ...p,
      titleEn: "",
      isFlagship: false,
      priceOverrideInhouse: "",
      priceOverridePublic: "",
      target: "",
      whyId: "",
      businessRelevance: "",
      regulatoryRelevance: "",
      topicsText: "",
      deliverablesText: "",
      seoTitle: "",
      seoDescription: "",
      changeNote: "",
    });
    setVersions([]);
    setFormError(null);
    setHistoryError(null);
    setHistoryLoading(true);
    try {
      const res = await fetch(`/api/admin/programs/${p.id}`, { signal: controller.signal });
      const data = await readResponse<ProgramDetailApiResponse>(res);
      if (!controller.signal.aborted) {
        const full = data.program;
        setEditing((prev) =>
          prev
            ? {
                ...prev,
                slug: full.slug,
                titleId: full.titleId,
                titleEn: full.titleEn ?? "",
                taglineId: full.taglineId,
                level: full.level,
                days: Number(full.days),
                status: full.status,
                priceTierKey: full.priceTierKey,
                updatedAt: full.updatedAt,
                isFlagship: Boolean(full.isFlagship),
                priceOverrideInhouse:
                  full.priceOverrideInhouse !== null && full.priceOverrideInhouse !== undefined
                    ? String(Number(full.priceOverrideInhouse))
                    : "",
                priceOverridePublic:
                  full.priceOverridePublic !== null && full.priceOverridePublic !== undefined
                    ? String(Number(full.priceOverridePublic))
                    : "",
                target: full.target ?? "",
                whyId: full.whyId ?? "",
                businessRelevance: full.businessRelevance ?? "",
                regulatoryRelevance: full.regulatoryRelevance ?? "",
                topicsText: Array.isArray(full.topics) ? full.topics.join("\n") : "",
                deliverablesText: Array.isArray(full.deliverables) ? full.deliverables.join("\n") : "",
                seoTitle: full.seoTitle ?? "",
                seoDescription: full.seoDescription ?? "",
              }
            : null,
        );
        setVersions(data.versions ?? []);
        setDetailLoaded(true);
      }
    } catch (error) {
      if (!controller.signal.aborted) setHistoryError(errorMessage(error));
    } finally {
      if (!controller.signal.aborted) setHistoryLoading(false);
    }
  }

  async function saveEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing || changingProgram || !detailLoaded) return;
    setChangingProgram(true);
    setFormError(null);
    setMessage(null);
    try {
      const overrideInhouse =
        editing.priceOverrideInhouse.trim() === "" ? null : Number(editing.priceOverrideInhouse);
      const overridePublic =
        editing.priceOverridePublic.trim() === "" ? null : Number(editing.priceOverridePublic);
      if (canEditPricing) {
        if (overrideInhouse !== null && (!Number.isFinite(overrideInhouse) || overrideInhouse <= 0)) {
          setFormError("Override harga in-house harus lebih besar dari nol atau dikosongkan.");
          setChangingProgram(false);
          return;
        }
        if (overridePublic !== null && (!Number.isFinite(overridePublic) || overridePublic <= 0)) {
          setFormError("Override harga publik harus lebih besar dari nol atau dikosongkan.");
          setChangingProgram(false);
          return;
        }
      }

      const res = await fetch(`/api/admin/programs/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE",
          titleId: editing.titleId,
          titleEn: editing.titleEn.trim() || null,
          taglineId: editing.taglineId,
          level: editing.level,
          days: Number(editing.days),
          status: editing.status,
          isFlagship: editing.isFlagship,
          target: editing.target,
          whyId: editing.whyId,
          businessRelevance: editing.businessRelevance,
          regulatoryRelevance: editing.regulatoryRelevance,
          topics: splitNonEmptyLines(editing.topicsText),
          deliverables: splitNonEmptyLines(editing.deliverablesText),
          seoTitle: editing.seoTitle.trim() || null,
          seoDescription: editing.seoDescription.trim() || null,
          expectedUpdatedAt: editing.updatedAt,
          ...(canEditPricing
            ? {
                priceTierKey: editing.priceTierKey,
                priceOverrideInhouse: overrideInhouse,
                priceOverridePublic: overridePublic,
              }
            : {}),
          note: editing.changeNote.trim() || "Pembaruan dari Catalog Manager",
        }),
      });
      await readResponse(res);
      setMessage(`Program ${editing.code} berhasil disimpan dengan status ${editing.status}.`);
      closeEdit();
      router.refresh();
    } catch (error) {
      setFormError(errorMessage(error));
    } finally {
      setChangingProgram(false);
    }
  }

  async function duplicateProgram(id: string) {
    if (changingProgram) return;
    setChangingProgram(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/programs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "DUPLICATE" }),
      });
      const data = await readResponse<{ program: { code: string } }>(res);
      setSearch(data.program.code);
      setCurrentPage(1);
      setMessage(`Program ${data.program.code} berhasil diduplikasi sebagai DRAFT.`);
      router.refresh();
    } catch (error) {
      setMessage(`Duplikasi gagal. ${errorMessage(error)}`);
    } finally {
      setChangingProgram(false);
    }
  }

  async function rollbackVersion(versionNo: number) {
    if (!editing || changingProgram) return;
    setChangingProgram(true);
    setFormError(null);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/programs/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ROLLBACK", versionNo, expectedUpdatedAt: editing.updatedAt }),
      });
      await readResponse(res);
      setMessage(`Berhasil rollback ${editing.code} ke versi #${versionNo}.`);
      closeEdit();
      router.refresh();
    } catch (error) {
      setFormError(errorMessage(error));
    } finally {
      setChangingProgram(false);
    }
  }

  async function runExcelImport(dryRun: boolean) {
    if (!excelFile || importing) return;
    setImporting(true);
    setImportReport(null);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append("file", excelFile);
      fd.append("dryRun", String(dryRun));
      const res = await fetch("/api/admin/import/excel", { method: "POST", body: fd });
      const data = res.status === 422 ? await res.json() as ImportReport : await readResponse<ImportReport>(res);
      setImportReport(data);
      if (res.ok && !dryRun) router.refresh();
    } catch (error) {
      setMessage(`Import gagal. ${errorMessage(error)}`);
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="space-y-6">
      {message && (
        <div role="status" className="rounded-xl border border-[var(--teal)]/40 bg-[var(--teal)]/10 p-3 text-xs font-semibold text-[var(--text-primary)]">
          {message}
        </div>
      )}

      {/* Excel Importer Card */}
      {canValidateCatalog && <div className="rti-card p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-[var(--teal)]" />
              <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
                Importer Excel Katalog 2027 (Idempoten — Upsert by Code)
              </h2>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Unggah file <code>04_Master_Program_Pricing_Calendar_2027.xlsx</code> untuk validasi (Dry Run) atau sinkronisasi langsung ke PostgreSQL.
            </p>
          </div>
          <a
            href="/api/admin/import/excel/template"
            download="Template_Import_Katalog_RTI_2027.xlsx"
            className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0F766E]/35 bg-[#0F766E]/[0.07] px-3.5 text-xs font-semibold text-[#0F766E] transition hover:border-[#0F766E] hover:bg-[#0F766E] hover:text-white dark:border-[#2DD4BF]/35 dark:bg-[#2DD4BF]/10 dark:text-[#5EEAD4] dark:hover:bg-[#0F766E] dark:hover:text-white"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            Download Contoh Format Excel (.xlsx)
          </a>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            type="file"
            accept=".xlsx,.xls"
            aria-label="Pilih file Excel katalog"
            disabled={importing}
            onChange={(e) => {
              setExcelFile(e.target.files?.[0] ?? null);
              setImportReport(null);
            }}
            className="text-xs"
          />
          <button
            type="button"
            disabled={!excelFile || importing}
            onClick={() => runExcelImport(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-4 text-xs font-bold disabled:opacity-40"
          >
            Validasi (Dry Run)
          </button>
          {canImportCatalog && <button
            type="button"
            disabled={!excelFile || importing}
            onClick={() => runExcelImport(false)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--navy)] px-4 text-xs font-bold text-white disabled:opacity-40"
          >
            <Upload className="h-3.5 w-3.5" />
            Import &amp; Publish
          </button>}
        </div>

        {importReport && (
          <div className="mt-4 rounded-xl bg-[var(--surface-muted)] p-4 text-xs">
            <p className="font-bold text-[var(--text-primary)]">
              {importReport.dryRun ? "Hasil Validasi" : importReport.errors.length ? "Impor dibatalkan" : "Impor selesai"}
            </p>
            <pre className="mt-2 overflow-auto text-[11px]">
              {JSON.stringify(importReport.counts, null, 2)}
            </pre>
            {importReport.errors.length > 0 && (
              <div className="mt-2 text-red-600">
                <p className="font-bold">Baris Gagal ({importReport.errors.length}):</p>
                <ul className="mt-1 space-y-0.5">
                  {importReport.errors.slice(0, 10).map((e, i) => (
                    <li key={i}>
                      [{e.sheet} Baris {e.row}] {e.code || "-"}: {e.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>}

      {/* Program Table */}
      <div className="rti-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
              Daftar Program ({filtered.length} dari {programs.length})
            </h2>
            <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
              {filtered.length === 0
                ? "Tidak ada program yang cocok."
                : `Menampilkan ${startIdx + 1}–${endIdx} dari ${filtered.length} program`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-1 text-xs">
              <span className="px-2 text-[11px] font-semibold text-[var(--text-secondary)]">
                Tampilkan:
              </span>
              {([10, 50, 100] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={pageSize === size}
                  onClick={() => {
                    setPageSize(size);
                    setCurrentPage(1);
                  }}
                  className={`min-h-[30px] rounded-lg px-2.5 text-xs font-bold transition ${
                    pageSize === size
                      ? "bg-[var(--navy)] text-white shadow-2xs"
                      : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            <input
              type="search"
              aria-label="Filter program menurut kode, judul, atau academy"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Filter kode, judul, atau academy..."
              className="min-h-[40px] w-full sm:w-64 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
            />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="py-2.5 pr-3">Kode</th>
                <th className="py-2.5 pr-3">Academy</th>
                <th className="py-2.5 pr-3">Judul Program</th>
                <th className="py-2.5 pr-3">Tier &amp; In-House</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {paginatedPrograms.map((p) => (
                <tr key={p.id} className="hover:bg-[var(--surface-muted)]/40">
                  <td className="py-2.5 pr-3 font-mono font-bold text-[var(--royal)]">{p.code}</td>
                  <td className="py-2.5 pr-3">{p.academyCode}</td>
                  <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)]">{p.titleId}</td>
                  <td className="py-2.5 pr-3">
                    <span className="font-mono font-bold">{p.priceTierKey}</span>
                    {p.inhousePrice === null ? null : ` · ${formatIDR(p.inhousePrice, { compact: true })}`}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-bold">
                      {p.status}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <Link
                        href={`/admin/perangkat-training?program=${p.id}`}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[var(--royal)]/30 bg-[var(--royal)]/8 px-2.5 py-1.5 text-[11px] font-bold text-[var(--royal)] hover:bg-[var(--royal)] hover:text-white"
                      >
                        <FolderKanban className="h-3.5 w-3.5" /> Silabus &amp; Materi
                      </Link>
                      {canEditCatalog && <>
                      <button
                        type="button"
                        disabled={changingProgram}
                        onClick={() => openEdit(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-[11px] font-bold hover:bg-[var(--surface-muted)]"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        disabled={changingProgram}
                        onClick={() => duplicateProgram(p.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-1.5 text-[11px] hover:bg-[var(--surface-muted)]"
                        title="Duplikasi program"
                        aria-label={`Duplikasi program ${p.code}`}
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      </>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs">
            <p className="text-[var(--text-secondary)]">
              Halaman <strong className="text-[var(--text-primary)]">{safePage}</strong> dari{" "}
              <strong className="text-[var(--text-primary)]">{totalPages}</strong> · Total{" "}
              <strong className="text-[var(--text-primary)]">{filtered.length}</strong> program
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--card-bg)] px-3.5 text-xs font-bold text-[var(--text-primary)] transition hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>

              <span className="rounded-xl bg-[var(--surface-muted)] px-3 py-2 font-mono text-xs font-bold text-[var(--text-primary)]">
                {safePage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[var(--navy)] px-3.5 text-xs font-bold text-white transition hover:bg-[var(--royal)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next Page
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full Tabbed Edit, Curriculum, SEO & Version History Modal */}
      {editing && (
        <Modal
          label={`Edit Program ${editing.code}`}
          className="flex items-center justify-center bg-black/50 p-4"
          onClose={() => { if (!changingProgram) closeEdit(); }}
        >
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-[var(--card-bg)] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h3 id="catalog-edit-heading" className="font-sans text-base font-bold">
                  Edit Program: {editing.code}
                </h3>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  URL: <code>/program/{editing.slug}</code>
                </p>
              </div>
              <button type="button" disabled={changingProgram} onClick={closeEdit} aria-label="Tutup">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="mt-3 flex flex-wrap gap-1.5 border-b border-[var(--border-subtle)] pb-3 text-xs">
              {(
                [
                  { id: "basic", label: "Dasar & Harga", icon: Sliders },
                  { id: "content", label: "Kurikulum & Konten", icon: BookOpen },
                  { id: "seo", label: "SEO & SERP", icon: Globe },
                  { id: "history", label: `Riwayat (${versions.length})`, icon: History },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setEditTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold transition ${
                      editTab === tab.id
                        ? "bg-[var(--navy)] text-white"
                        : "bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {historyLoading && (
              <p role="status" className="mt-3 rounded-xl bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                Memuat detail lengkap program &amp; riwayat versi…
              </p>
            )}
            {historyError && (
              <p role="alert" className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-600">
                {historyError}
              </p>
            )}

            {editTab !== "history" ? (
              <form onSubmit={saveEdit} className="mt-4 space-y-4 text-xs">
                {formError && (
                  <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 font-semibold text-red-600">
                    {formError}
                  </p>
                )}

                {/* TAB: BASIC & PRICING */}
                {editTab === "basic" && (
                  <div className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="catalog-title" className="block font-bold">
                          Judul Program (ID — redirect 301 otomatis jika berubah)
                        </label>
                        <input
                          id="catalog-title"
                          type="text"
                          required
                          minLength={3}
                          maxLength={200}
                          disabled={changingProgram || !detailLoaded}
                          value={editing.titleId}
                          onChange={(e) => setEditing({ ...editing, titleId: e.target.value })}
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                        />
                      </div>
                      <div>
                        <label htmlFor="catalog-title-en" className="block font-bold">Judul Bahasa Inggris (Opsional)</label>
                        <input
                          id="catalog-title-en"
                          type="text"
                          maxLength={200}
                          disabled={changingProgram || !detailLoaded}
                          value={editing.titleEn}
                          onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="catalog-tagline" className="block font-bold">Tagline Program</label>
                      <textarea
                        id="catalog-tagline"
                        rows={2}
                        required
                        minLength={3}
                        maxLength={320}
                        disabled={changingProgram || !detailLoaded}
                        value={editing.taglineId}
                        onChange={(e) => setEditing({ ...editing, taglineId: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label htmlFor="catalog-level" className="block font-bold">Level Kompetensi</label>
                        <select
                          id="catalog-level"
                          disabled={changingProgram || !detailLoaded}
                          value={editing.level}
                          onChange={(e) => setEditing({ ...editing, level: e.target.value })}
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                        >
                          <option value="BASIC">BASIC</option>
                          <option value="INTERMEDIATE">INTERMEDIATE</option>
                          <option value="ADVANCED">ADVANCED</option>
                          <option value="EXECUTIVE">EXECUTIVE</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="catalog-days" className="block font-bold">Durasi (Hari)</label>
                        <input
                          id="catalog-days"
                          type="number"
                          min="0.5"
                          max="30"
                          step="0.5"
                          required
                          disabled={changingProgram || !detailLoaded}
                          value={editing.days}
                          onChange={(e) => setEditing({ ...editing, days: Number(e.target.value) })}
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                        />
                      </div>
                      <div>
                        <label htmlFor="catalog-status" className="block font-bold">Status Publikasi</label>
                        <select
                          id="catalog-status"
                          disabled={changingProgram || !detailLoaded}
                          value={editing.status}
                          onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                        >
                          <option value="DRAFT">DRAFT</option>
                          <option value="IN_REVIEW">IN_REVIEW</option>
                          <option value="PUBLISHED">PUBLISHED</option>
                          <option value="ARCHIVED">ARCHIVED</option>
                        </select>
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 font-semibold">
                      <input
                        type="checkbox"
                        disabled={changingProgram || !detailLoaded}
                        checked={editing.isFlagship}
                        onChange={(e) => setEditing({ ...editing, isFlagship: e.target.checked })}
                      />
                      Tandai sebagai Program Unggulan / Flagship
                    </label>

                    <div className="grid gap-3 border-t border-[var(--border-subtle)] pt-3 sm:grid-cols-3">
                      <div>
                        <label htmlFor="catalog-tier" className="block font-bold">Tier Harga</label>
                        {canEditPricing ? (
                          <select
                            id="catalog-tier"
                            disabled={changingProgram || !detailLoaded}
                            value={editing.priceTierKey}
                            onChange={(e) => setEditing({ ...editing, priceTierKey: e.target.value })}
                            className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 disabled:opacity-50"
                          >
                            {tiers.map((t) => (
                              <option key={t.key} value={t.key}>
                                {t.key} — {t.tierName} ({formatIDR(t.inhousePrice, { compact: true })})
                              </option>
                            ))}
                          </select>
                        ) : (
                          <p className="mt-2 font-mono">{editing.priceTierKey}</p>
                        )}
                      </div>
                      {canEditPricing && (
                        <>
                          <div>
                            <label htmlFor="catalog-override-inhouse" className="block font-bold">
                              Override In-House (Rp, opsional)
                            </label>
                            <input
                              id="catalog-override-inhouse"
                              type="number"
                              min="0"
                              placeholder="Ikuti Tier"
                              disabled={changingProgram || !detailLoaded}
                              value={editing.priceOverrideInhouse}
                              onChange={(e) => setEditing({ ...editing, priceOverrideInhouse: e.target.value })}
                              className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                            />
                          </div>
                          <div>
                            <label htmlFor="catalog-override-public" className="block font-bold">
                              Override Publik / Org (Rp, opsional)
                            </label>
                            <input
                              id="catalog-override-public"
                              type="number"
                              min="0"
                              placeholder="Ikuti Tier"
                              disabled={changingProgram || !detailLoaded}
                              value={editing.priceOverridePublic}
                              onChange={(e) => setEditing({ ...editing, priceOverridePublic: e.target.value })}
                              className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                            />
                          </div>
                        </>
                      )}
                    </div>

                    <div>
                      <label htmlFor="catalog-note" className="block font-bold">Catatan Perubahan Versi (Opsional)</label>
                      <input
                        id="catalog-note"
                        type="text"
                        maxLength={240}
                        placeholder="Misal: Pembaruan SEO & topik regulasi OJK 2027"
                        disabled={changingProgram || !detailLoaded}
                        value={editing.changeNote}
                        onChange={(e) => setEditing({ ...editing, changeNote: e.target.value })}
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                      />
                    </div>
                  </div>
                )}

                {/* TAB: CURRICULUM & CONTENT */}
                {editTab === "content" && (
                  <div className="space-y-4">
                    <div>
                      <label className="block font-bold">Target Peserta</label>
                      <textarea
                        rows={2}
                        disabled={changingProgram || !detailLoaded}
                        value={editing.target}
                        onChange={(e) => setEditing({ ...editing, target: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
                      />
                    </div>
                    <div>
                      <label className="block font-bold">Mengapa Program Ini Penting (Why)</label>
                      <textarea
                        rows={3}
                        disabled={changingProgram || !detailLoaded}
                        value={editing.whyId}
                        onChange={(e) => setEditing({ ...editing, whyId: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block font-bold">Relevansi Bisnis Bank</label>
                        <textarea
                          rows={3}
                          disabled={changingProgram || !detailLoaded}
                          value={editing.businessRelevance}
                          onChange={(e) => setEditing({ ...editing, businessRelevance: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
                        />
                      </div>
                      <div>
                        <label className="block font-bold">Relevansi Regulasi / POJK / PBI</label>
                        <textarea
                          rows={3}
                          disabled={changingProgram || !detailLoaded}
                          value={editing.regulatoryRelevance}
                          onChange={(e) => setEditing({ ...editing, regulatoryRelevance: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
                        />
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block font-bold">Pokok Bahasan / Topik (1 baris = 1 topik)</label>
                        <textarea
                          rows={5}
                          disabled={changingProgram || !detailLoaded}
                          value={editing.topicsText}
                          onChange={(e) => setEditing({ ...editing, topicsText: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
                        />
                      </div>
                      <div>
                        <label className="block font-bold">Deliverables &amp; Output (1 baris = 1 item)</label>
                        <textarea
                          rows={5}
                          disabled={changingProgram || !detailLoaded}
                          value={editing.deliverablesText}
                          onChange={(e) => setEditing({ ...editing, deliverablesText: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB: SEO & SERP */}
                {editTab === "seo" && (
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <label htmlFor="catalog-seo-title" className="block font-bold">
                          Custom SEO Title (kosong = gunakan judul program)
                        </label>
                        <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                          {editing.seoTitle.length} / 160 (ideal 50–60)
                        </span>
                      </div>
                      <input
                        id="catalog-seo-title"
                        type="text"
                        maxLength={160}
                        placeholder={`${editing.titleId} — Pelatihan Perbankan | RTI Institute`}
                        disabled={changingProgram || !detailLoaded}
                        value={editing.seoTitle}
                        onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                        className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label htmlFor="catalog-seo-desc" className="block font-bold">
                          Custom Meta Description (kosong = gunakan tagline)
                        </label>
                        <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                          {editing.seoDescription.length} / 320 (ideal 140–160)
                        </span>
                      </div>
                      <textarea
                        id="catalog-seo-desc"
                        rows={3}
                        maxLength={320}
                        placeholder={editing.taglineId}
                        disabled={changingProgram || !detailLoaded}
                        value={editing.seoDescription}
                        onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
                      />
                    </div>

                    {/* Live Google SERP Preview */}
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                        Pratinjau Hasil Pencarian Google
                      </p>
                      <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400">
                        https://rtiinstitute.id/program/{editing.slug}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-blue-700 dark:text-blue-400">
                        {editing.seoTitle.trim() || `${editing.titleId} | RTI Institute`}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {editing.seoDescription.trim() || editing.taglineId}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <button
                    type="button"
                    disabled={changingProgram}
                    onClick={closeEdit}
                    className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] px-4 font-bold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={changingProgram || !detailLoaded}
                    className="min-h-[40px] rounded-xl bg-[var(--navy)] px-5 font-bold text-white disabled:opacity-50"
                  >
                    {changingProgram ? "Memproses..." : !detailLoaded ? "Memuat..." : "Simpan & Revalidasi"}
                  </button>
                </div>
              </form>
            ) : (
              /* TAB: VERSION HISTORY */
              <div className="mt-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold">
                  <History className="h-4 w-4 text-[var(--royal)]" /> Riwayat Versi &amp; Rollback
                </p>
                {versions.length === 0 && !historyLoading && (
                  <p className="mt-2 text-xs text-[var(--text-secondary)]">Belum ada snapshot riwayat untuk program ini.</p>
                )}
                <ul className="mt-2 space-y-1.5 text-xs">
                  {versions.map((v) => (
                    <li key={v.versionNo} className="flex items-center justify-between rounded-lg bg-[var(--surface-muted)] px-3 py-2">
                      <span>
                        <strong>v{v.versionNo}</strong> · {v.note || "Snapshot"} (
                        {new Date(v.createdAt).toLocaleString("id-ID")})
                      </span>
                      <button
                        type="button"
                        disabled={changingProgram}
                        onClick={() => rollbackVersion(v.versionNo)}
                        className="inline-flex items-center gap-1 font-bold text-[var(--royal)] hover:underline"
                      >
                        <RotateCcw className="h-3 w-3" /> Rollback
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
