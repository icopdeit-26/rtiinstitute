"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderKanban,
  Link2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  Wrench,
} from "lucide-react";
import type { AssetVisibility, TrainingAssetCategory } from "@prisma/client";
import {
  ASSET_CATEGORY_META,
  buildDefaultSyllabusFromProgram,
  DEFAULT_TRAINING_CHECKLIST,
  VISIBILITY_META,
  type SyllabusSession,
  type TrainingAssetDTO,
  type TrainingChecklist,
} from "@/lib/catalog/training-kits";

export interface ProgramKitSummaryRow {
  id: string;
  code: string;
  slug: string;
  titleId: string;
  level: string;
  days: number;
  academyCode: string;
  academyShort: string;
  academyColor: string;
  hasCustomSyllabus: boolean;
  assetCount: number;
}

interface ProgramDetailState {
  id: string;
  code: string;
  slug: string;
  status: string;
  updatedAt: string;
  titleId: string;
  level: string;
  days: number;
  topics: string[];
  deliverables: string[];
  method: string;
  activities: string;
  evaluation: string;
  academy: { code: string; shortName: string; colorHex: string };
  hasCustomSyllabus: boolean;
}

const MATERI_CATEGORIES: TrainingAssetCategory[] = [
  "SYLLABUS",
  "SLIDE_DECK",
  "WORKBOOK",
  "CASE_STUDY",
];

const TOOLS_CATEGORIES: TrainingAssetCategory[] = [
  "TOOL_TEMPLATE",
  "ASSESSMENT",
  "FACILITATOR_GUIDE",
  "OTHER_KIT",
];

function formatBytes(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function readKitResponse<T>(response: Response, fallback: string): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(typeof data?.error === "string" ? data.error : fallback);
  return data as T;
}

function cleanLines(lines: string[]): string[] {
  return lines.map((line) => line.trim()).filter(Boolean);
}

export function TrainingKitsManagerClient({
  initialPrograms,
  academies,
  initialSelectedId,
  canEdit,
  canPublish,
}: {
  initialPrograms: ProgramKitSummaryRow[];
  academies: Array<{ code: string; shortName: string }>;
  initialSelectedId?: string;
  canEdit: boolean;
  canPublish: boolean;
}) {
  const [programs, setPrograms] = useState(initialPrograms);
  const [search, setSearch] = useState("");
  const [academyFilter, setAcademyFilter] = useState("");
  const [pageSize, setPageSize] = useState<10 | 50 | 100>(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedId && initialPrograms.some((p) => p.id === initialSelectedId)
      ? initialSelectedId
      : initialPrograms[0]?.id ?? ""
  );

  const [activeTab, setActiveTab] = useState<"silabus" | "materi" | "tools">("silabus");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [loadingDetail, setLoadingDetail] = useState(Boolean(selectedId));
  const [detail, setDetail] = useState<ProgramDetailState | null>(null);
  const [syllabus, setSyllabus] = useState<SyllabusSession[]>([]);
  const [checklist, setChecklist] = useState<TrainingChecklist>(DEFAULT_TRAINING_CHECKLIST);
  const [assets, setAssets] = useState<TrainingAssetDTO[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pending, setPending] = useState<"save" | "upload" | "delete" | "visibility" | null>(null);

  // Asset upload form
  const [chosenCategory, setAssetCategory] = useState<TrainingAssetCategory>("SLIDE_DECK");
  const categories = activeTab === "tools" ? TOOLS_CATEGORIES : MATERI_CATEGORIES;
  const assetCategory = categories.includes(chosenCategory) ? chosenCategory : categories[0];
  const [assetTitle, setAssetTitle] = useState("");
  const [assetDescription, setAssetDescription] = useState("");
  const [assetVersion, setAssetVersion] = useState("v1.0");
  const [assetVisibility, setAssetVisibility] = useState<AssetVisibility>("INTERNAL_ONLY");
  const [assetExternalUrl, setAssetExternalUrl] = useState("");
  const assetFileInput = useRef<HTMLInputElement>(null);
  const visibilityChoices = (Object.keys(VISIBILITY_META) as AssetVisibility[]).filter((value) =>
    value !== "PUBLIC_PREVIEW" || canPublish,
  );

  const filteredPrograms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return programs.filter((p) => {
      if (academyFilter && p.academyCode !== academyFilter) return false;
      if (!q) return true;
      return (
        p.code.toLowerCase().includes(q) ||
        p.titleId.toLowerCase().includes(q) ||
        p.academyCode.toLowerCase().includes(q)
      );
    });
  }, [programs, search, academyFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPrograms.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedPrograms = filteredPrograms.slice(startIdx, startIdx + pageSize);

  // Load selected program kit detail
  useEffect(() => {
    if (!selectedId) return;
    const controller = new AbortController();
    fetch(`/api/admin/training-kits/${selectedId}`, { signal: controller.signal })
      .then((response) => readKitResponse<{
        program: ProgramDetailState;
        syllabus: SyllabusSession[];
        checklist: TrainingChecklist;
        assets: TrainingAssetDTO[];
      }>(response, "Gagal memuat perangkat training."))
      .then((data) => {
        if (controller.signal.aborted) return;
        setDetail(data.program);
        setSyllabus(data.syllabus ?? []);
        setChecklist(data.checklist ?? DEFAULT_TRAINING_CHECKLIST);
        setAssets(data.assets ?? []);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setErrorMsg(error instanceof Error ? error.message : "Gagal memuat perangkat training.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingDetail(false);
      });
    return () => controller.abort();
  }, [selectedId, loadAttempt]);

  function selectProgram(id: string) {
    if (pending || (selectedId === id && (loadingDetail || detail))) return;
    setSelectedId(id);
    setLoadAttempt((attempt) => attempt + 1);
    setDetail(null);
    setLoadingDetail(true);
    setStatusMsg(null);
    setErrorMsg(null);
    setAssetTitle("");
    setAssetDescription("");
    setAssetVersion("v1.0");
    setAssetVisibility("INTERNAL_ONLY");
    setAssetExternalUrl("");
  }

  function updateSession(idx: number, patch: Partial<SyllabusSession>) {
    setSyllabus((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  }

  function addSession() {
    const nextNo = syllabus.length + 1;
    setSyllabus((prev) => [
      ...prev,
      {
        day: prev[prev.length - 1]?.day || "Hari 1",
        sessionNo: nextNo,
        timeRange: "13.15 – 15.00",
        title: `Sesi ${nextNo}: Materi Terapan & Diskusi Kasus`,
        subtopics: ["Pemaparan konsep kunci", "Latihan simulasi kelompok"],
        method: detail?.method || "Workshop Interaktif",
        facilitatorNote: "",
      },
    ]);
  }

  function removeSession(idx: number) {
    setSyllabus((prev) =>
      prev
        .filter((_, i) => i !== idx)
        .map((s, i) => ({ ...s, sessionNo: i + 1 }))
    );
  }

  function regenerateDraftSyllabus() {
    if (!detail) return;
    setSyllabus(
      buildDefaultSyllabusFromProgram({
        titleId: detail.titleId,
        days: detail.days,
        topics: detail.topics,
        method: detail.method,
      })
    );
    setStatusMsg("Draft silabus otomatis dibuat dari pokok bahasan. Klik Simpan untuk menyimpannya.");
  }

  async function saveSyllabusAndChecklist() {
    if (!detail || pending) return;
    setPending("save");
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/training-kits/${detail.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedUpdatedAt: detail.updatedAt,
          syllabus: syllabus.map((session) => ({ ...session, subtopics: cleanLines(session.subtopics) })),
          checklist: Object.fromEntries(Object.entries(checklist).map(([key, lines]) => [key, cleanLines(lines)])),
        }),
      });
      const data = await readKitResponse<Pick<ProgramDetailState, "updatedAt" | "hasCustomSyllabus">>(res, "Gagal menyimpan silabus & checklist.");
      setDetail({ ...detail, updatedAt: data.updatedAt, hasCustomSyllabus: data.hasCustomSyllabus });
      setPrograms((prev) =>
        prev.map((p) => (p.id === detail.id ? { ...p, hasCustomSyllabus: data.hasCustomSyllabus } : p))
      );
      setStatusMsg(`Silabus & checklist perangkat untuk ${detail.code} berhasil disimpan!`);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : "Gagal menyimpan silabus & checklist.");
    } finally {
      setPending(null);
    }
  }

  async function handleAddAsset(e: React.FormEvent) {
    e.preventDefault();
    if (!detail || pending) return;
    setPending("upload");
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.append("category", assetCategory);
      fd.append("title", assetTitle);
      fd.append("description", assetDescription);
      fd.append("versionLabel", assetVersion);
      fd.append("visibility", assetVisibility);
      if (assetExternalUrl.trim()) fd.append("externalUrl", assetExternalUrl.trim());
      const file = assetFileInput.current?.files?.[0];
      if (file) fd.append("file", file);

      const res = await fetch(`/api/admin/training-kits/${detail.id}/assets`, {
        method: "POST",
        body: fd,
      });
      const data = await readKitResponse<{ asset: TrainingAssetDTO }>(res, "Gagal menambahkan aset.");
      setAssets((prev) => [data.asset, ...prev]);
      setPrograms((prev) =>
        prev.map((p) => (p.id === detail.id ? { ...p, assetCount: p.assetCount + 1 } : p))
      );
      setAssetTitle("");
      setAssetDescription("");
      setAssetExternalUrl("");
      if (assetFileInput.current) assetFileInput.current.value = "";
      setStatusMsg(`"${data.asset.title}" berhasil ditambahkan ke perangkat ${detail.code}.`);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : "Gagal menambahkan aset.");
    } finally {
      setPending(null);
    }
  }

  async function handleDeleteAsset(assetId: string) {
    if (!detail || pending) return;
    setPending("delete");
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/training-kits/${detail.id}/assets/${assetId}`, { method: "DELETE" });
      await readKitResponse(res, "Gagal menghapus perangkat.");
      setAssets((prev) => prev.filter((a) => a.id !== assetId));
      setPrograms((prev) =>
        prev.map((p) =>
          p.id === detail.id ? { ...p, assetCount: Math.max(0, p.assetCount - 1) } : p
        )
      );
      setStatusMsg("Perangkat berhasil dihapus (tercatat di Audit Log).");
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : "Gagal menghapus perangkat.");
    } finally {
      setPending(null);
    }
  }

  async function handleVisibilityChange(assetId: string, visibility: AssetVisibility) {
    if (!detail || pending) return;
    setPending("visibility");
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/training-kits/${detail.id}/assets/${assetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visibility }),
      });
      await readKitResponse(res, "Gagal mengubah visibilitas perangkat.");
      setAssets((prev) => prev.map((a) => (a.id === assetId ? { ...a, visibility } : a)));
      setStatusMsg("Visibilitas perangkat diperbarui.");
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : "Gagal mengubah visibilitas perangkat.");
    } finally {
      setPending(null);
    }
  }

  const materiAssets = assets.filter((a) => MATERI_CATEGORIES.includes(a.category));
  const toolAssets = assets.filter((a) => TOOLS_CATEGORIES.includes(a.category));

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      {/* LEFT: Program Picker with 10/50/100 Pagination */}
      <aside className="rti-card flex flex-col p-4 xl:col-span-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-sans text-sm font-bold text-[var(--text-primary)]">
            Pilih Judul Program ({filteredPrograms.length})
          </h2>
          <div className="inline-flex items-center gap-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-0.5 text-[11px]">
            {([10, 50, 100] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                aria-pressed={pageSize === sz}
                onClick={() => {
                  setPageSize(sz);
                  setCurrentPage(1);
                }}
                className={`rounded-md px-2 py-1 font-bold ${
                  pageSize === sz
                    ? "bg-[var(--navy)] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 space-y-2">
          <input
            type="search"
            aria-label="Cari kode atau judul program"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari kode / judul program..."
            className="min-h-[38px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
          />
          <select
            aria-label="Filter academy"
            value={academyFilter}
            onChange={(e) => {
              setAcademyFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="min-h-[38px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs font-medium"
          >
            <option value="">Semua 12 Academy</option>
            {academies.map((a) => (
              <option key={a.code} value={a.code}>
                {a.code} — {a.shortName}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
          {paginatedPrograms.map((p) => {
            const active = p.id === selectedId;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                disabled={pending !== null}
                onClick={() => selectProgram(p.id)}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  active
                    ? "border-[var(--royal)] bg-[var(--royal)]/8 shadow-xs"
                    : "border-[var(--border-subtle)] bg-[var(--card-bg)] hover:bg-[var(--surface-muted)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-white"
                    style={{ backgroundColor: p.academyColor }}
                  >
                    {p.code}
                  </span>
                  <div className="flex items-center gap-1 text-[10px] font-bold">
                    {p.hasCustomSyllabus && (
                      <span className="rounded-full bg-[var(--teal)]/15 px-2 py-0.5 text-[var(--teal)]">
                        Silabus ✓
                      </span>
                    )}
                    <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[var(--text-secondary)]">
                      {p.assetCount} file
                    </span>
                  </div>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs font-bold text-[var(--text-primary)]">
                  {p.titleId}
                </p>
                <p className="mt-0.5 text-[10px] text-[var(--text-secondary)]">
                  {p.academyShort} · {p.level} · {p.days} hari
                </p>
              </button>
            );
          })}
        </div>

        {/* Back / Next Page */}
        <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 font-bold disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Back
          </button>
          <span className="font-mono text-[11px] font-bold text-[var(--text-secondary)]">
            {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[var(--navy)] px-2.5 font-bold text-white disabled:opacity-40"
          >
            Next Page <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </aside>

      {/* RIGHT: Detail Workspace for Selected Program */}
      <section className="space-y-4 xl:col-span-8">
        {statusMsg && (
          <div role="status" className="flex items-center gap-2 rounded-xl border border-[var(--teal)]/40 bg-[var(--teal)]/10 p-3 text-xs font-semibold text-[var(--text-primary)]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--teal)]" />
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">{errorMsg}</p>
        )}

        {loadingDetail ? (
          <div className="rti-card p-10 text-center text-xs text-[var(--text-secondary)]">
            Memuat silabus, materi, dan perangkat training...
          </div>
        ) : !detail ? (
          <p className="rti-card p-6 text-sm">Pilih program untuk melihat perangkat training.</p>
        ) : (
          <>
            {/* Selected Program Header */}
            <div className="rti-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="rounded-lg px-2 py-0.5 font-mono text-xs font-extrabold text-white"
                      style={{ backgroundColor: detail.academy.colorHex }}
                    >
                      {detail.code}
                    </span>
                    <span className="text-xs font-bold text-[var(--text-secondary)]">
                      {detail.academy.shortName} · {detail.level} · {detail.days} hari
                    </span>
                  </div>
                  <h2 className="mt-2 font-sans text-xl font-bold text-[var(--text-primary)]">
                    {detail.titleId}
                  </h2>
                </div>
                {detail.status === "PUBLISHED" && <a
                  href={`/program/${detail.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 text-xs font-bold text-[var(--royal)] hover:bg-[var(--surface-muted)]"
                >
                  Lihat Halaman Publik <ExternalLink className="h-3.5 w-3.5" />
                </a>}
              </div>

              {/* 3 Workspace Tabs */}
              <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
                <button
                  type="button"
                  aria-pressed={activeTab === "silabus"}
                  onClick={() => setActiveTab("silabus")}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold transition ${
                    activeTab === "silabus"
                      ? "bg-[var(--navy)] text-white"
                      : "bg-[var(--surface-muted)] text-[var(--text-primary)] hover:bg-[var(--royal)]/10"
                  }`}
                >
                  <BookOpen className="h-4 w-4" />
                  Silabus Sesi ({syllabus.length})
                </button>
                <button
                  type="button"
                  aria-pressed={activeTab === "materi"}
                  onClick={() => setActiveTab("materi")}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold transition ${
                    activeTab === "materi"
                      ? "bg-[var(--navy)] text-white"
                      : "bg-[var(--surface-muted)] text-[var(--text-primary)] hover:bg-[var(--royal)]/10"
                  }`}
                >
                  <FileText className="h-4 w-4" />
                  Materi, Slide &amp; Workbook ({materiAssets.length})
                </button>
                <button
                  type="button"
                  aria-pressed={activeTab === "tools"}
                  onClick={() => setActiveTab("tools")}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold transition ${
                    activeTab === "tools"
                      ? "bg-[var(--navy)] text-white"
                      : "bg-[var(--surface-muted)] text-[var(--text-primary)] hover:bg-[var(--royal)]/10"
                  }`}
                >
                  <Wrench className="h-4 w-4" />
                  Tools &amp; Perangkat Training ({toolAssets.length})
                </button>
              </div>
            </div>

            {/* TAB 1: SILABUS & RUNDOWN SESI */}
            {activeTab === "silabus" && (
              <div className="rti-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-sans text-base font-bold text-[var(--text-primary)]">
                      Struktur Silabus &amp; Rundown Sesi
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {detail.hasCustomSyllabus
                        ? "Silabus kustom tersimpan di database dan otomatis tampil di halaman detail program."
                        : "Menampilkan draft otomatis dari pokok bahasan katalog. Ubah sesuai kebutuhan lalu klik Simpan."}
                    </p>
                  </div>
                  {canEdit && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={pending !== null}
                        onClick={regenerateDraftSyllabus}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-bold hover:bg-[var(--surface-muted)]"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[var(--gold)]" />
                        Generate Draft
                      </button>
                      <button
                        type="button"
                        disabled={pending !== null}
                        onClick={addSession}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--royal)] px-3 text-xs font-bold text-[var(--royal)]"
                      >
                        <Plus className="h-3.5 w-3.5" /> Tambah Sesi
                      </button>
                      <button
                        type="button"
                        disabled={pending !== null}
                        onClick={saveSyllabusAndChecklist}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--navy)] px-4 text-xs font-bold text-white"
                      >
                        <Save className="h-3.5 w-3.5" />
                        {pending === "save" ? "Menyimpan…" : "Simpan Silabus"}
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {syllabus.map((ses, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 text-xs space-y-3"
                    >
                      <div className="grid gap-3 sm:grid-cols-12">
                        <div className="sm:col-span-3">
                          <label htmlFor={`syllabus-day-${idx}`} className="block font-bold text-[var(--text-secondary)]">Hari</label>
                          <input
                            id={`syllabus-day-${idx}`}
                            disabled={!canEdit || pending === "save"}
                            value={ses.day}
                            onChange={(e) => updateSession(idx, { day: e.target.value })}
                            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5 font-semibold"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label htmlFor={`syllabus-time-${idx}`} className="block font-bold text-[var(--text-secondary)]">Waktu</label>
                          <input
                            id={`syllabus-time-${idx}`}
                            disabled={!canEdit || pending === "save"}
                            value={ses.timeRange}
                            onChange={(e) => updateSession(idx, { timeRange: e.target.value })}
                            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5"
                          />
                        </div>
                        <div className="sm:col-span-5">
                          <label htmlFor={`syllabus-title-${idx}`} className="block font-bold text-[var(--text-secondary)]">
                            Judul Sesi #{ses.sessionNo}
                          </label>
                          <input
                            id={`syllabus-title-${idx}`}
                            disabled={!canEdit || pending === "save"}
                            value={ses.title}
                            onChange={(e) => updateSession(idx, { title: e.target.value })}
                            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5 font-bold"
                          />
                        </div>
                        <div className="flex items-end justify-end sm:col-span-1">
                          {canEdit && (
                            <button
                              type="button"
                              disabled={pending !== null}
                              onClick={() => removeSession(idx)}
                              aria-label="Hapus sesi"
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor={`syllabus-subtopics-${idx}`} className="block font-bold text-[var(--text-secondary)]">
                            Sub-Topik (pisahkan per baris)
                          </label>
                          <textarea
                            id={`syllabus-subtopics-${idx}`}
                            disabled={!canEdit || pending === "save"}
                            rows={2}
                            value={ses.subtopics.join("\n")}
                            onChange={(e) =>
                              updateSession(idx, {
                                subtopics: e.target.value.split("\n"),
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] p-2.5"
                          />
                        </div>
                        <div>
                          <label htmlFor={`syllabus-method-${idx}`} className="block font-bold text-[var(--text-secondary)]">
                            Metode &amp; Catatan Trainer
                          </label>
                          <input
                            id={`syllabus-method-${idx}`}
                            disabled={!canEdit || pending === "save"}
                            value={ses.method}
                            onChange={(e) => updateSession(idx, { method: e.target.value })}
                            placeholder="Metode (mis. Simulasi, Roleplay, Workshop)"
                            className="mt-1 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5"
                          />
                          <input
                            aria-label={`Catatan internal trainer sesi ${ses.sessionNo}`}
                            disabled={!canEdit || pending === "save"}
                            value={ses.facilitatorNote || ""}
                            onChange={(e) => updateSession(idx, { facilitatorNote: e.target.value })}
                            placeholder="Catatan internal trainer (tidak tampil di publik)"
                            className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2 & TAB 3: MATERI / TOOLS UPLOAD + ASSET LIST */}
            {(activeTab === "materi" || activeTab === "tools") && (
              <div className="space-y-4">
                {canEdit && (
                  <form onSubmit={handleAddAsset} className="rti-card p-5 text-xs">
                    <fieldset disabled={pending !== null} className="min-w-0 space-y-4">
                    <div className="flex items-center gap-2">
                      <FolderKanban className="h-4 w-4 text-[var(--royal)]" />
                      <h3 className="font-sans text-base font-bold text-[var(--text-primary)]">
                        {activeTab === "materi"
                          ? "Tambah Silabus PDF, Slide Materi, Workbook, atau Studi Kasus"
                          : "Tambah Tools Excel, Pre/Post-Test, Panduan Trainer, atau Kit Lainnya"}
                      </h3>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label htmlFor="training-asset-category" className="block font-bold">Kategori</label>
                        <select
                          id="training-asset-category"
                          value={assetCategory}
                          onChange={(e) => setAssetCategory(e.target.value as TrainingAssetCategory)}
                          className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-semibold"
                        >
                          {(activeTab === "materi" ? MATERI_CATEGORIES : TOOLS_CATEGORIES).map(
                            (cat) => (
                              <option key={cat} value={cat}>
                                {ASSET_CATEGORY_META[cat].label}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="training-asset-visibility" className="block font-bold">Visibilitas Akses</label>
                        <select
                          id="training-asset-visibility"
                          value={assetVisibility}
                          onChange={(e) => setAssetVisibility(e.target.value as AssetVisibility)}
                          className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-semibold"
                        >
                          {visibilityChoices.map((v) => (
                            <option key={v} value={v}>
                              {VISIBILITY_META[v].label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="training-asset-version" className="block font-bold">Versi</label>
                        <input
                          id="training-asset-version"
                          value={assetVersion}
                          onChange={(e) => setAssetVersion(e.target.value)}
                          placeholder="v1.0"
                          className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="training-asset-title" className="block font-bold">Judul Materi / Tools *</label>
                        <input
                          id="training-asset-title"
                          required
                          value={assetTitle}
                          onChange={(e) => setAssetTitle(e.target.value)}
                          placeholder={
                            activeTab === "materi"
                              ? "Mis. Slide Deck Modul 1–4 & Studi Kasus Bank Daerah"
                              : "Mis. Excel Model Proyeksi Cash Flow & Template RCM"
                          }
                          className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                        />
                      </div>
                      <div>
                        <label htmlFor="training-asset-description" className="block font-bold">Deskripsi Singkat</label>
                        <input
                          id="training-asset-description"
                          value={assetDescription}
                          onChange={(e) => setAssetDescription(e.target.value)}
                          placeholder="Keterangan pemakaian atau isi file"
                          className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 rounded-xl bg-[var(--surface-muted)]/70 p-3.5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="training-asset-file" className="block font-bold">Unggah File (PDF, PPTX, DOCX, XLSX, ZIP · maks 25MB)</label>
                        <input
                          ref={assetFileInput}
                          id="training-asset-file"
                          type="file"
                          accept=".pdf,.pptx,.ppt,.docx,.doc,.xlsx,.xls,.csv,.zip,.png,.jpg,.jpeg"
                          className="mt-1.5 block w-full text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor="training-asset-url" className="block font-bold">Atau Tautan HTTPS (Drive / SharePoint / Miro)</label>
                        <input
                          id="training-asset-url"
                          type="url"
                          pattern="https://.*"
                          value={assetExternalUrl}
                          onChange={(e) => setAssetExternalUrl(e.target.value)}
                          placeholder="https://..."
                          className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--card-bg)] px-3"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--navy)] px-5 text-xs font-bold text-white hover:bg-[var(--royal)] disabled:opacity-50"
                    >
                      <Upload className="h-4 w-4" />
                      {pending === "upload" ? "Mengunggah…" : "Simpan ke Perangkat Program"}
                    </button>
                    </fieldset>
                  </form>
                )}

                {/* Asset List */}
                <div className="rti-card p-5">
                  <h3 className="font-sans text-sm font-bold text-[var(--text-primary)]">
                    {activeTab === "materi"
                      ? `Daftar Materi, Slide & Workbook (${materiAssets.length})`
                      : `Daftar Tools & Perangkat Training (${toolAssets.length})`}
                  </h3>

                  {(activeTab === "materi" ? materiAssets : toolAssets).length === 0 ? (
                    <p className="mt-3 rounded-xl bg-[var(--surface-muted)] p-4 text-xs text-[var(--text-secondary)]">
                      Belum ada file atau tautan pada kategori ini untuk program <strong>{detail.code}</strong>.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2.5">
                      {(activeTab === "materi" ? materiAssets : toolAssets).map((asset) => {
                        const meta = ASSET_CATEGORY_META[asset.category];
                        return (
                          <div
                            key={asset.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5 text-xs"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                                  style={{ backgroundColor: meta.badgeColor }}
                                >
                                  {meta.label}
                                </span>
                                <span className="font-mono text-[10px] font-bold text-[var(--text-secondary)]">
                                  {asset.versionLabel}
                                </span>
                                {asset.fileSizeBytes && (
                                  <span className="text-[10px] text-[var(--text-secondary)]">
                                    · {formatBytes(asset.fileSizeBytes)}
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 font-bold text-[var(--text-primary)]">{asset.title}</p>
                              {asset.description && (
                                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                                  {asset.description}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {canEdit && (canPublish || asset.visibility !== "PUBLIC_PREVIEW") && (
                                <select
                                  value={asset.visibility}
                                  disabled={pending !== null}
                                  aria-label={`Visibilitas ${asset.title}`}
                                  onChange={(e) =>
                                    handleVisibilityChange(asset.id, e.target.value as AssetVisibility)
                                  }
                                  className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2 text-[11px] font-semibold"
                                >
                                  {visibilityChoices.map((v) => (
                                    <option key={v} value={v}>
                                      {VISIBILITY_META[v].label}
                                    </option>
                                  ))}
                                </select>
                              )}
                              {asset.fileUrl && (
                                <a
                                  href={asset.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--royal)]/12 px-2.5 text-[11px] font-bold text-[var(--royal)] hover:bg-[var(--royal)] hover:text-white"
                                >
                                  <Link2 className="h-3.5 w-3.5" />
                                  Buka / Unduh
                                </a>
                              )}
                              {canEdit && (canPublish || asset.visibility !== "PUBLIC_PREVIEW") && (
                                <button
                                  type="button"
                                  disabled={pending !== null}
                                  onClick={() => handleDeleteAsset(asset.id)}
                                  aria-label={`Hapus ${asset.title}`}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Checklist Perangkat Kelas (on Tools tab) */}
                {activeTab === "tools" && (
                  <div className="rti-card p-5 space-y-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-sans text-base font-bold text-[var(--text-primary)]">
                          Checklist Perangkat Kelas, Software &amp; Evaluasi
                        </h3>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          Panduan operasional bagi Training Ops &amp; PIC Klien sebelum hari pelaksanaan.
                        </p>
                      </div>
                      {canEdit && (
                        <button
                          type="button"
                          disabled={pending !== null}
                          onClick={saveSyllabusAndChecklist}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--navy)] px-4 text-xs font-bold text-white"
                        >
                          <Save className="h-3.5 w-3.5" />
                          {pending === "save" ? "Menyimpan…" : "Simpan Checklist"}
                        </button>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {(
                        [
                          ["roomSetup", "Kebutuhan Ruangan & Alat Bantu Kelas"],
                          ["softwareTools", "Perangkat Lunak & Tools Peserta"],
                          ["participantPrework", "Persiapan / Pre-Work Peserta"],
                          ["evaluationTools", "Perangkat Evaluasi & Tindak Lanjut"],
                        ] as const
                      ).map(([fieldKey, label]) => (
                        <div key={fieldKey}>
                          <label htmlFor={`training-checklist-${fieldKey}`} className="block font-bold text-[var(--text-primary)]">
                            {label} (1 item per baris)
                          </label>
                          <textarea
                            id={`training-checklist-${fieldKey}`}
                            disabled={!canEdit || pending === "save"}
                            rows={4}
                            value={(checklist[fieldKey] || []).join("\n")}
                            onChange={(e) =>
                              setChecklist({
                                ...checklist,
                                [fieldKey]: e.target.value.split("\n"),
                              })
                            }
                            className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
