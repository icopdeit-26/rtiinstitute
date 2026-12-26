"use client";

import React, { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  MessageCircle,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { buildWhatsAppUrl } from "@/lib/utils";
import { formSubmissionAttempt, type FormSubmissionAttempt } from "@/lib/leads/submission-request";
import { dispatchAnalyticsEvent } from "@/lib/analytics/events";

export interface CatalogOptionItem {
  code: string;
  title: string;
  level: string;
}

interface GapRow {
  competency: string;
  targetRole: string;
  currentLevel: number;
  targetLevel: number;
  priority: "T" | "S" | "R";
  evidence: string;
}

interface ProgramRow {
  code: string;
  title: string;
  targetRole: string;
  participants: number;
  batches: number;
  period: string;
  format: string;
  priority: "T" | "S" | "R";
}

const COMMERCIAL_SCHEME_OPTIONS = [
  "Pay per class",
  "Pay per participant (kelas publik)",
  "Prepaid training credit",
  "Multi-batch program",
  "Annual Learning Partnership (12 / 24 / 36 / 48 / 60 kelas)",
  "Training & consulting bundling",
  "Customized annual academy",
];

const ATTACHMENT_OPTIONS = [
  "TNA Form unit kerja",
  "Daftar calon peserta",
  "Kebijakan / SOP terkait (bila diperlukan untuk kustomisasi)",
];

const EMPTY_GAP: GapRow = {
  competency: "", targetRole: "", currentLevel: 1, targetLevel: 2, priority: "T", evidence: "",
};
const EMPTY_PROGRAM: ProgramRow = {
  code: "", title: "", targetRole: "", participants: 25, batches: 1, period: "", format: "In-house", priority: "T",
};

export function TnaRfqClient({
  catalogOptions,
}: {
  catalogOptions: CatalogOptionItem[];
}) {
  const { settings } = useApp();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") === "rfq" ? "rfq" : "tna";
  const [submitting, setSubmitting] = useState(false);
  const attempt = useRef<FormSubmissionAttempt | null>(null);
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    docCode: string; leadCode: string; tab: "tna" | "rfq"; organization: string; directorate: string;
  } | null>(null);

  // Common Identity Fields
  const [organization, setOrganization] = useState("");
  const [directorate, setDirectorate] = useState("");
  const [unitName, setUnitName] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [picName, setPicName] = useState("");
  const [picTitle, setPicTitle] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [unitHeadcount, setUnitHeadcount] = useState(25);
  const [expectedDeadline, setExpectedDeadline] = useState("");

  // TNA Business Context (Section B)
  const [rbbGoals, setRbbGoals] = useState("");
  const [unitKpi, setUnitKpi] = useState("");
  const [challenges, setChallenges] = useState("");
  const [newRegulations, setNewRegulations] = useState("");
  const [auditFindings, setAuditFindings] = useState("");
  const [plannedChanges, setPlannedChanges] = useState("");

  // TNA Gaps (Section C)
  const [gaps, setGaps] = useState<GapRow[]>([]);

  // Requested Programs (Section D / 2)
  const [programs, setPrograms] = useState<ProgramRow[]>([EMPTY_PROGRAM]);

  // Logistics, Commercial & Support
  const [formatPreference, setFormatPreference] = useState("In-house");
  const [location, setLocation] = useState("Jakarta");
  const [facilitiesByBank, setFacilitiesByBank] = useState("");
  const [trainerTravelNeed, setTrainerTravelNeed] = useState("");
  const [commercialSchemes, setCommercialSchemes] = useState<string[]>(["Pay per class"]);
  const [customizationNeeds, setCustomizationNeeds] = useState("");
  const [postClassSupport, setPostClassSupport] = useState("");
  const [evaluationNeeds, setEvaluationNeeds] = useState("Level 1-2 & Pre/Post-test");
  const [scheduleConstraints, setScheduleConstraints] = useState("");
  const [certificationNeeds, setCertificationNeeds] = useState("");
  const [indicativeBudget, setIndicativeBudget] = useState("");
  const [attachmentsChecklist, setAttachmentsChecklist] = useState<string[]>([]);
  const [pdpConsent, setPdpConsent] = useState(false);

  const toggleItem = (list: string[], value: string, setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleProgramCodeChange = (idx: number, code: string) => {
    const findOption = (value: string) => catalogOptions.find((option) => option.code.toLowerCase() === value.trim().toLowerCase());
    const found = findOption(code);
    setPrograms((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const previousCatalogTitle = findOption(row.code)?.title;
        return { ...row, code: found?.code ?? code, title: found?.title ?? (previousCatalogTitle === row.title ? "" : row.title) };
      })
    );
  };

  function selectTab(next: "tna" | "rfq") {
    const url = new URL(window.location.href);
    if (next === "rfq") url.searchParams.set("tab", next);
    else url.searchParams.delete("tab");
    window.history.replaceState(null, "", url);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    if (!pdpConsent) {
      setError("Mohon centang persetujuan pemrosesan data sesuai UU No. 27/2022 (UU PDP).");
      return;
    }

    setSubmitting(true);
    try {
      const body = JSON.stringify({
          submissionType: tab === "tna" ? "TNA" : "RFQ",
          organization,
          directorate,
          picName,
          picTitle,
          email,
          whatsapp,
          ...(tab === "tna"
            ? { unitName, unitHeadcount, rbbGoals, unitKpi, challenges, newRegulations, auditFindings, plannedChanges, gaps, scheduleConstraints, certificationNeeds }
            : { referenceNumber, expectedDeadline, facilitiesByBank, trainerTravelNeed, commercialSchemes, indicativeBudget, attachmentsChecklist }),
          programs: programs.map((program) => ({ ...program, format: formatPreference })),
          formatPreference,
          location,
          customizationNeeds,
          postClassSupport,
          evaluationNeeds,
          pdpConsent: true,
      });
      attempt.current = formSubmissionAttempt(body, attempt.current);
      const res = await fetch("/api/requests/tna", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": attempt.current.key },
        body,
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Gagal mengirim formulir. Periksa kembali isian wajib.");
        return;
      }
      attempt.current = null;
      setResult({ docCode: json.docCode, leadCode: json.leadCode, tab, organization, directorate });
      dispatchAnalyticsEvent("generate_lead", { source: "tna_rfq", lead_type: tab });
      dispatchAnalyticsEvent(tab === "rfq" ? "rfq_submit" : "submit_request_proposal", {
        submission_type: tab === "tna" ? "TNA" : "RFQ",
        program_count: programs.length,
        format: formatPreference,
      });
    } catch {
      setError("Gagal terhubung ke server. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    const waText = `Halo Tim ${settings.brand.name}, kami telah mengisi ${result.tab === "tna" ? "TNA Form 2027" : "Formulir Permintaan Penawaran (RFQ)"} dengan nomor referensi ${result.docCode} untuk ${result.organization} (${result.directorate}). Mohon tindak lanjut penawaran resmi.`;
    const waUrl = buildWhatsAppUrl(settings.contact.whatsappNumber, waText);

    return (
      <div className="rti-card p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0F766E]/15 text-[#0F766E]">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-[var(--text-primary)]">
          {result.tab === "tna" ? "TNA Form 2027 Berhasil Dikirim" : "Permintaan Penawaran (RFQ) Berhasil Diterima"}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--text-secondary)]">
          Nomor referensi Anda:{" "}
          <span className="rounded bg-[var(--surface-muted)] px-2 py-0.5 font-mono font-bold text-[var(--royal)]">
            {result.docCode}
          </span>{" "}
          (Lead ID: <span className="font-mono font-semibold">{result.leadCode}</span>). Tim
          konsultan RTI Institute merespons maksimal <strong>1 hari kerja</strong> dan menargetkan usulan program
          serta penawaran resmi dalam <strong>3 hari kerja</strong>.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#0F766E] px-6 text-sm font-bold text-white transition hover:brightness-110"
          >
            <MessageCircle className="h-4 w-4" />
            Percepat respons: kirim via WhatsApp
          </a>
          <button
            type="button"
            onClick={() => { setResult(null); setPdpConsent(false); setPrograms([EMPTY_PROGRAM]); setGaps([]); }}
            className="min-h-12 rounded-full border border-[var(--border-strong)] px-6 text-sm font-bold text-[var(--text-primary)]"
          >
            Isi Formulir Lainnya
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Mode switcher & Official DOCX downloads */}
      <div className="rti-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-1">
          <button
            type="button"
            onClick={() => selectTab("tna")}
            aria-pressed={tab === "tna"}
            disabled={submitting}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-bold transition ${
              tab === "tna"
                ? "bg-[#0B1F3A] text-white dark:bg-[#D4B474] dark:text-[#071528]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            1. TNA Form 2027 (Analisis Kebutuhan)
          </button>
          <button
            type="button"
            onClick={() => selectTab("rfq")}
            aria-pressed={tab === "rfq"}
            disabled={submitting}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-bold transition ${
              tab === "rfq"
                ? "bg-[#0B1F3A] text-white dark:bg-[#D4B474] dark:text-[#071528]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <FileText className="h-4 w-4" />
            2. Permintaan Penawaran (RFQ)
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="/downloads/12_TNA_Form_2027.docx"
            download
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--card-bg)] px-3 py-2 text-[11.5px] font-bold text-[var(--text-primary)] hover:border-[#0B1F3A]"
          >
            <Download className="h-3.5 w-3.5 text-[#1B4B8A]" />
            TNA Form (.docx)
          </a>
          <a
            href="/downloads/13_Template_Permintaan_Penawaran_Training.docx"
            download
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--card-bg)] px-3 py-2 text-[11.5px] font-bold text-[var(--text-primary)] hover:border-[#0B1F3A]"
          >
            <Download className="h-3.5 w-3.5 text-[#0F766E]" />
            Template RFQ (.docx)
          </a>
        </div>
      </div>

      <datalist id="rti-catalog-codes">
        {catalogOptions.map((o) => (
          <option key={o.code} value={o.code}>
            {o.code} — {o.title} ({o.level})
          </option>
        ))}
      </datalist>

      <form
        onSubmit={handleSubmit}
        onFocus={() => {
          if (started.current || tab !== "rfq") return;
          started.current = true;
          dispatchAnalyticsEvent("start_rfq", { source: "tna_page" });
        }}
        aria-busy={submitting}
        className="space-y-6"
      >
        {/* Section A / 1: Identity */}
        <div className="rti-card p-6">
          <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
            {tab === "tna" ? "A. Identitas Unit Kerja" : "1. Data Pemohon"}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tna-organization" className="block text-xs font-bold text-[var(--text-primary)]">
                Nama Bank / Institusi *
              </label>
              <input
                id="tna-organization"
                required
                minLength={2}
                maxLength={180}
                autoComplete="organization"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Contoh: PT Bank Pembangunan Daerah ..."
                className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
              />
            </div>
            <div>
              <label htmlFor="tna-directorate" className="block text-xs font-bold text-[var(--text-primary)]">
                Direktorat / Divisi *
              </label>
              <input
                id="tna-directorate"
                required
                minLength={2}
                maxLength={160}
                value={directorate}
                onChange={(e) => setDirectorate(e.target.value)}
                placeholder="Contoh: Divisi Sumber Daya Manusia / Divisi Kredit"
                className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
              />
            </div>
            <div>
              <label htmlFor="tna-unit-reference" className="block text-xs font-bold text-[var(--text-primary)]">
                {tab === "tna" ? "Unit Kerja / Kantor Cabang" : "Nomor Referensi Internal"}
              </label>
              <input
                id="tna-unit-reference"
                maxLength={tab === "tna" ? 160 : 80}
                value={tab === "tna" ? unitName : referenceNumber}
                onChange={(e) =>
                  tab === "tna" ? setUnitName(e.target.value) : setReferenceNumber(e.target.value)
                }
                placeholder={tab === "tna" ? "Contoh: KCU / Subdivisi Pembelajaran" : "Opsional (No. Surat/ND)"}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
              />
            </div>
            <div>
              <label htmlFor="tna-headcount-deadline" className="block text-xs font-bold text-[var(--text-primary)]">
                {tab === "tna" ? "Jumlah Pegawai Unit" : "Batas Waktu Penawaran Diharapkan"}
              </label>
              {tab === "tna" ? (
                <input
                  id="tna-headcount-deadline"
                  type="number"
                  min={0}
                  max={50000}
                  value={unitHeadcount}
                  onChange={(e) => setUnitHeadcount(Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                />
              ) : (
                <input
                  id="tna-headcount-deadline"
                  type="date"
                  value={expectedDeadline}
                  onChange={(e) => setExpectedDeadline(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                />
              )}
            </div>
            <div>
              <label htmlFor="tna-pic-name" className="block text-xs font-bold text-[var(--text-primary)]">
                Nama PIC *
              </label>
              <input
                id="tna-pic-name"
                required
                minLength={2}
                maxLength={140}
                autoComplete="name"
                value={picName}
                onChange={(e) => setPicName(e.target.value)}
                placeholder="Nama lengkap penanggung jawab"
                className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
              />
            </div>
            <div>
              <label htmlFor="tna-pic-title" className="block text-xs font-bold text-[var(--text-primary)]">
                Jabatan PIC *
              </label>
              <input
                id="tna-pic-title"
                required
                minLength={2}
                maxLength={140}
                autoComplete="organization-title"
                value={picTitle}
                onChange={(e) => setPicTitle(e.target.value)}
                placeholder="Contoh: Kepala Bagian Learning & Development"
                className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
              />
            </div>
            <div>
              <label htmlFor="tna-email" className="block text-xs font-bold text-[var(--text-primary)]">
                Email Resmi *
              </label>
              <input
                id="tna-email"
                required
                type="email"
                maxLength={254}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@bankanda.co.id"
                className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
              />
            </div>
            <div>
              <label htmlFor="tna-whatsapp" className="block text-xs font-bold text-[var(--text-primary)]">
                Telepon / WhatsApp PIC *
              </label>
              <input
                id="tna-whatsapp"
                required
                type="tel"
                minLength={9}
                maxLength={28}
                autoComplete="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="0812xxxx"
                className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
              />
            </div>
          </div>
        </div>

        {/* TNA Section B & C */}
        {tab === "tna" && (
          <>
            <div className="rti-card p-6">
              <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
                B. Sasaran Bisnis &amp; Tantangan Unit 2027
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="tna-rbb-goals" className="block text-xs font-bold text-[var(--text-primary)]">
                    Sasaran RBB 2027 yang Menjadi Tanggung Jawab Unit
                  </label>
                  <textarea
                    id="tna-rbb-goals"
                    maxLength={1200}
                    rows={2}
                    value={rbbGoals}
                    onChange={(e) => setRbbGoals(e.target.value)}
                    placeholder="Contoh: Pertumbuhan CASA +12%, penurunan LAR < 7%, kesiapan RBB POJK 17/2026"
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="tna-unit-kpi" className="block text-xs font-bold text-[var(--text-primary)]">
                    KPI Utama Unit (3–5 Indikator)
                  </label>
                  <textarea
                    id="tna-unit-kpi"
                    maxLength={1200}
                    rows={2}
                    value={unitKpi}
                    onChange={(e) => setUnitKpi(e.target.value)}
                    placeholder="Contoh: Rasio CASA, NPL vintage, TAT analisis kredit, skor mystery shopping"
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="tna-challenges" className="block text-xs font-bold text-[var(--text-primary)]">
                    Tantangan Kinerja Terbesar Saat Ini
                  </label>
                  <textarea
                    id="tna-challenges"
                    maxLength={1200}
                    rows={2}
                    value={challenges}
                    onChange={(e) => setChallenges(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="tna-regulations" className="block text-xs font-bold text-[var(--text-primary)]">
                    Regulasi Baru yang Berdampak pada Unit
                  </label>
                  <textarea
                    id="tna-regulations"
                    maxLength={800}
                    rows={2}
                    value={newRegulations}
                    onChange={(e) => setNewRegulations(e.target.value)}
                    placeholder="Contoh: POJK 17/2026, CRMS 2026, PSPK 1 & 2, PADK TI, POJK 24/2025"
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="tna-audit-findings" className="block text-xs font-bold text-[var(--text-primary)]">
                    Temuan Audit / Pengawasan yang Perlu Ditindaklanjuti
                  </label>
                  <input
                    id="tna-audit-findings"
                    maxLength={800}
                    value={auditFindings}
                    onChange={(e) => setAuditFindings(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="tna-planned-changes" className="block text-xs font-bold text-[var(--text-primary)]">
                    Perubahan Proses / Sistem yang Direncanakan 2027
                  </label>
                  <input
                    id="tna-planned-changes"
                    maxLength={800}
                    value={plannedChanges}
                    onChange={(e) => setPlannedChanges(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="rti-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
                    C. Pemetaan Kesenjangan Kompetensi (Skala 1–4)
                  </h2>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    Skala: 1 = Basic (memahami), 2 = Intermediate (menerapkan), 3 = Advanced
                    (mengoptimalkan), 4 = Executive (mengarahkan). Prioritas: T = Tinggi, S = Sedang,
                    R = Rendah.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={gaps.length >= 20}
                  onClick={() => setGaps((current) => [...current, EMPTY_GAP])}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[#0B1F3A] disabled:opacity-60"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah Baris Gap
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {gaps.map((row, idx) => {
                  const gapVal = Math.max(0, row.targetLevel - row.currentLevel);
                  return (
                    <div
                      key={idx}
                      className="grid gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3 sm:grid-cols-12"
                    >
                      <input
                        required
                        minLength={2}
                        maxLength={160}
                        aria-label={`Kompetensi, baris ${idx + 1}`}
                        value={row.competency}
                        onChange={(e) =>
                          setGaps((p) =>
                            p.map((r, i) => (i === idx ? { ...r, competency: e.target.value } : r))
                          )
                        }
                        placeholder="Kompetensi (mis. Analisis arus kas & DSCR)"
                        className="h-9 rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5 text-xs sm:col-span-3"
                      />
                      <input
                        required
                        minLength={2}
                        maxLength={120}
                        aria-label={`Jabatan sasaran, baris ${idx + 1}`}
                        value={row.targetRole}
                        onChange={(e) =>
                          setGaps((p) =>
                            p.map((r, i) => (i === idx ? { ...r, targetRole: e.target.value } : r))
                          )
                        }
                        placeholder="Jabatan sasaran"
                        className="h-9 rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5 text-xs sm:col-span-2"
                      />
                      <select
                        value={row.currentLevel}
                        onChange={(e) =>
                          setGaps((p) =>
                            p.map((r, i) =>
                              i === idx ? { ...r, currentLevel: Number(e.target.value) } : r
                            )
                          )
                        }
                        className="h-9 rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2 text-xs sm:col-span-1"
                        aria-label="Level saat ini"
                      >
                        {[1, 2, 3, 4].map((n) => (
                          <option key={n} value={n}>
                            Saat ini: {n}
                          </option>
                        ))}
                      </select>
                      <select
                        value={row.targetLevel}
                        onChange={(e) =>
                          setGaps((p) =>
                            p.map((r, i) =>
                              i === idx ? { ...r, targetLevel: Number(e.target.value) } : r
                            )
                          )
                        }
                        className="h-9 rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2 text-xs sm:col-span-1"
                        aria-label="Level target"
                      >
                        {[1, 2, 3, 4].map((n) => (
                          <option key={n} value={n}>
                            Target: {n}
                          </option>
                        ))}
                      </select>
                      <div className="flex h-9 items-center justify-center rounded bg-[#0B1F3A] font-mono text-xs font-bold text-[#E2C78E] sm:col-span-1">
                        Gap {gapVal}
                      </div>
                      <select
                        value={row.priority}
                        onChange={(e) =>
                          setGaps((p) =>
                            p.map((r, i) =>
                              i === idx
                                ? { ...r, priority: e.target.value as "T" | "S" | "R" }
                                : r
                            )
                          )
                        }
                        className="h-9 rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2 text-xs sm:col-span-1"
                        aria-label="Prioritas"
                      >
                        <option value="T">Tinggi</option>
                        <option value="S">Sedang</option>
                        <option value="R">Rendah</option>
                      </select>
                      <input
                        maxLength={260}
                        aria-label={`Bukti atau indikator, baris ${idx + 1}`}
                        value={row.evidence}
                        onChange={(e) =>
                          setGaps((p) =>
                            p.map((r, i) => (i === idx ? { ...r, evidence: e.target.value } : r))
                          )
                        }
                        placeholder="Bukti / indikator gap"
                        className="h-9 rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5 text-xs sm:col-span-2"
                      />
                      <div className="flex items-center justify-end sm:col-span-1">
                        <button
                          type="button"
                          onClick={() => setGaps((p) => p.filter((_, i) => i !== idx))}
                          className="inline-flex h-9 w-9 items-center justify-center rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                          aria-label={`Hapus baris ${idx + 1}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Program List (Section D in TNA / Section 2 in RFQ) */}
        <div className="rti-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
                {tab === "tna" ? "D. Program yang Dibutuhkan" : "2. Program yang Diminta"}
              </h2>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                Ketik kode katalog (mis. <span className="font-mono font-bold">SBG-L08</span>,{" "}
                <span className="font-mono font-bold">FLG-02</span>) untuk otomatis mengisi judul
                program dari Katalog 2027.
              </p>
            </div>
            <button
              type="button"
              disabled={programs.length >= 25}
              onClick={() => setPrograms((current) => [...current, EMPTY_PROGRAM])}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[#0B1F3A] disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Program
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {programs.map((row, idx) => (
              <div
                key={idx}
                className="grid gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3 sm:grid-cols-12"
              >
                <input
                  list="rti-catalog-codes"
                  maxLength={40}
                  aria-label={`Kode program, baris ${idx + 1}`}
                  value={row.code}
                  onChange={(e) => handleProgramCodeChange(idx, e.target.value)}
                  placeholder="Kode (mis. FLG-02)"
                  className="h-9 rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5 font-mono text-xs sm:col-span-2"
                />
                <input
                  required
                  minLength={2}
                  maxLength={200}
                  aria-label={`Judul program atau topik, baris ${idx + 1}`}
                  value={row.title}
                  onChange={(e) =>
                    setPrograms((p) =>
                      p.map((r, i) => (i === idx ? { ...r, title: e.target.value } : r))
                    )
                  }
                  placeholder="Judul program / topik *"
                  className="h-9 rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5 text-xs sm:col-span-3"
                />
                <input
                  maxLength={120}
                  aria-label={`Jabatan peserta, baris ${idx + 1}`}
                  value={row.targetRole}
                  onChange={(e) =>
                    setPrograms((p) =>
                      p.map((r, i) => (i === idx ? { ...r, targetRole: e.target.value } : r))
                    )
                  }
                  placeholder="Jabatan peserta"
                  className="h-9 rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5 text-xs sm:col-span-2"
                />
                <input
                  type="number"
                  min={1}
                  max={2000}
                  aria-label={`Jumlah peserta per batch, baris ${idx + 1}`}
                  value={row.participants}
                  onChange={(e) =>
                    setPrograms((p) =>
                      p.map((r, i) =>
                        i === idx ? { ...r, participants: Number(e.target.value) } : r
                      )
                    )
                  }
                  placeholder="Peserta"
                  title="Jumlah peserta per batch"
                  className="h-9 rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2 text-xs sm:col-span-1"
                />
                <input
                  type="number"
                  min={1}
                  max={100}
                  aria-label={`Jumlah batch, baris ${idx + 1}`}
                  value={row.batches}
                  onChange={(e) =>
                    setPrograms((p) =>
                      p.map((r, i) => (i === idx ? { ...r, batches: Number(e.target.value) } : r))
                    )
                  }
                  placeholder="Batch"
                  title="Jumlah batch"
                  className="h-9 rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2 text-xs sm:col-span-1"
                />
                <input
                  maxLength={60}
                  aria-label={`Periode, baris ${idx + 1}`}
                  value={row.period}
                  onChange={(e) =>
                    setPrograms((p) =>
                      p.map((r, i) => (i === idx ? { ...r, period: e.target.value } : r))
                    )
                  }
                  placeholder="Bulan / Periode"
                  className="h-9 rounded border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2 text-xs sm:col-span-2"
                />
                <div className="flex items-center justify-end sm:col-span-1">
                  {programs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setPrograms((p) => p.filter((_, i) => i !== idx))}
                      className="inline-flex h-9 w-9 items-center justify-center rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                      aria-label={`Hapus program ${idx + 1}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RFQ Logistics & Commercial Scheme OR TNA Supporting Needs */}
        <div className="rti-card p-6 space-y-5">
          <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
            {tab === "tna"
              ? "E. Kebutuhan Pendukung, Kustomisasi & Evaluasi"
              : "3–6. Format, Logistik, Skema Komersial & Kustomisasi"}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tna-format" className="block text-xs font-bold text-[var(--text-primary)]">
                Format Pelaksanaan
              </label>
              <select
                id="tna-format"
                value={formatPreference}
                onChange={(e) => setFormatPreference(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
              >
                <option value="In-house">In-house (25–30 peserta/kelas)</option>
                <option value="Online / Virtual">Online / Virtual Live</option>
                <option value="Hybrid">Hybrid (Kelas + Daring)</option>
                <option value="Kelas Publik">Kelas Publik (Per Peserta)</option>
              </select>
            </div>
            <div>
              <label htmlFor="tna-location" className="block text-xs font-bold text-[var(--text-primary)]">
                Lokasi Pelaksanaan
              </label>
              <input
                id="tna-location"
                maxLength={160}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Jakarta / Semarang / Palangka Raya / Daring"
                className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
              />
            </div>

            {tab === "rfq" && (
              <>
                <div>
                  <label htmlFor="tna-facilities" className="block text-xs font-bold text-[var(--text-primary)]">
                    Fasilitas Disediakan Bank (Ruang, Konsumsi, Perangkat)
                  </label>
                  <input
                    id="tna-facilities"
                    maxLength={300}
                    value={facilitiesByBank}
                    onChange={(e) => setFacilitiesByBank(e.target.value)}
                    placeholder="Contoh: Ruang training kantor pusat & konsumsi disediakan bank"
                    className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="tna-budget" className="block text-xs font-bold text-[var(--text-primary)]">
                    Anggaran Indikatif (Opsional)
                  </label>
                  <input
                    id="tna-budget"
                    maxLength={120}
                    value={indicativeBudget}
                    onChange={(e) => setIndicativeBudget(e.target.value)}
                    placeholder="Contoh: estimasi pagu Rp ..."
                    className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="tna-customization" className="block text-xs font-bold text-[var(--text-primary)]">
                Kebutuhan Kustomisasi Studi Kasus / Data Internal
              </label>
              <textarea
                id="tna-customization"
                maxLength={1000}
                rows={2}
                value={customizationNeeds}
                onChange={(e) => setCustomizationNeeds(e.target.value)}
                placeholder="Data/kasus internal yang dapat dianonimkan atau deliverable spesifik yang diharapkan"
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2.5 text-xs"
              />
            </div>
            <div>
              <label htmlFor="tna-support" className="block text-xs font-bold text-[var(--text-primary)]">
                Kebutuhan Pendampingan Pascakelas (Coaching, SOP, Dashboard)
              </label>
              <textarea
                id="tna-support"
                maxLength={600}
                rows={2}
                value={postClassSupport}
                onChange={(e) => setPostClassSupport(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2.5 text-xs"
              />
            </div>
            <div>
              <label htmlFor="tna-evaluation" className="block text-xs font-bold text-[var(--text-primary)]">
                Kebutuhan Evaluasi (Level 1–2 / Level 3–4 / 30–60–90 Hari)
              </label>
              <input
                id="tna-evaluation"
                maxLength={600}
                value={evaluationNeeds}
                onChange={(e) => setEvaluationNeeds(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
              />
            </div>
            <div>
              <label htmlFor="tna-constraints-travel" className="block text-xs font-bold text-[var(--text-primary)]">
                {tab === "tna"
                  ? "Kendala Jadwal (Tutup Buku / RBB)"
                  : "Kebutuhan Perjalanan / Catatan Tambahan"}
              </label>
              <input
                id="tna-constraints-travel"
                maxLength={tab === "tna" ? 500 : 240}
                value={tab === "tna" ? scheduleConstraints : trainerTravelNeed}
                onChange={(e) =>
                  tab === "tna"
                    ? setScheduleConstraints(e.target.value)
                    : setTrainerTravelNeed(e.target.value)
                }
                placeholder="Opsional"
                className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
              />
            </div>
          </div>

          {tab === "rfq" && (
            <div className="grid gap-5 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  4. Skema Komersial yang Diminati
                </p>
                <div className="mt-2 space-y-1.5">
                  {COMMERCIAL_SCHEME_OPTIONS.map((sc) => (
                    <label key={sc} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <input
                        type="checkbox"
                        checked={commercialSchemes.includes(sc)}
                        onChange={() => toggleItem(commercialSchemes, sc, setCommercialSchemes)}
                        className="h-4 w-4 rounded border-slate-300"
                      />
                      <span>{sc}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  6. Kesiapan Lampiran Pendukung
                </p>
                <div className="mt-2 space-y-1.5">
                  {ATTACHMENT_OPTIONS.map((att) => (
                    <label key={att} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <input
                        type="checkbox"
                        checked={attachmentsChecklist.includes(att)}
                        onChange={() => toggleItem(attachmentsChecklist, att, setAttachmentsChecklist)}
                        className="h-4 w-4 rounded border-slate-300"
                      />
                      <span>{att}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "tna" && (
            <div>
              <label htmlFor="tna-certification" className="block text-xs font-bold text-[var(--text-primary)]">
                Kebutuhan Sertifikasi Profesi (MR, Audit, Treasury, Kepatuhan, dll.)
              </label>
              <input
                id="tna-certification"
                maxLength={400}
                value={certificationNeeds}
                onChange={(e) => setCertificationNeeds(e.target.value)}
                placeholder="Opsional — sebutkan skema/jenjang sertifikasi yang direncanakan"
                className="mt-1 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
              />
            </div>
          )}

          {/* UU PDP Consent */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={pdpConsent}
                onChange={(e) => setPdpConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300"
              />
              <span>
                Saya menyetujui pemrosesan data kontak dan kebutuhan pelatihan oleh{" "}
                <strong className="text-[var(--text-primary)]">RTI Institute</strong> semata-mata
                untuk penyusunan rekomendasi program dan penawaran resmi sesuai{" "}
                <strong className="text-[var(--text-primary)]">
                  UU No. 27 Tahun 2022 (UU PDP)
                </strong>
                . Harga dalam penawaran bersifat indikatif hingga disepakati dalam perjanjian; belum
                termasuk PPN, venue, konsumsi, serta transportasi/akomodasi trainer di luar
                Jabodetabek.
              </span>
            </label>
          </div>

          {error && (
            <div role="alert" className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-[var(--text-secondary)]">
              Target penyampaian usulan program &amp; penawaran resmi: <strong>3 hari kerja</strong>{" "}
              setelah formulir diterima lengkap.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0B1F3A] px-6 text-xs font-bold text-white transition hover:bg-[#1B4B8A] disabled:opacity-60 dark:bg-[#D4B474] dark:text-[#071528]"
            >
              <Send className="h-4 w-4" />
              {submitting
                ? "Mengirim..."
                : tab === "tna"
                  ? "Kirim TNA Form 2027"
                  : "Kirim Permintaan Penawaran (RFQ)"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
