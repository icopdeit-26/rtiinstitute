"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  Layers,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import {
  recommendCatalogPrograms,
  type PlannerCriteria,
  type PlannerProgramInput,
} from "@/lib/planner/recommendations";
import { formSubmissionAttempt, type FormSubmissionAttempt } from "@/lib/leads/submission-request";
import { buildWhatsAppUrl } from "@/lib/utils";
import { AnnualPlanWorkspace } from "./AnnualPlanWorkspace";
import { annualPlanRows } from "@/lib/planner/annual-plan";
import { dispatchAnalyticsEvent } from "@/lib/analytics/events";

export interface PlannerAcademyOption {
  code: string;
  shortName: string;
  nameId: string;
  colorHex: string;
  programCount: number;
}

const DRAFT_STORAGE_KEY = "rti_hrd_planner_draft_v1";

export function HrdTrainingPlannerClient({
  academies,
  catalog,
}: {
  academies: PlannerAcademyOption[];
  catalog: PlannerProgramInput[];
}) {
  const { settings } = useApp();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1 — Non-sensitive training parameters (autosaved locally)
  const [academyCodes, setAcademyCodes] = useState<string[]>(["GRC"]);
  const [level, setLevel] = useState<PlannerCriteria["level"]>("INTERMEDIATE");
  const [participants, setParticipants] = useState<number>(25);
  const [deliveryMode, setDeliveryMode] = useState<PlannerCriteria["deliveryMode"]>("INHOUSE");
  const [durationPref, setDurationPref] = useState<PlannerCriteria["durationPref"]>("2");
  const [targetTimeline, setTargetTimeline] = useState<string>("Q2 2027");
  const [location, setLocation] = useState<string>("Jakarta");
  const [goalText, setGoalText] = useState<string>("");
  const [challengeText, setChallengeText] = useState<string>("");
  const [customizationNeeds, setCustomizationNeeds] = useState<string>("");

  // Step 2 — User-selected programs from catalog recommendations
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [customTopicTitle, setCustomTopicTitle] = useState<string>("");
  const [planYear, setPlanYear] = useState(2027);
  const [startMonth, setStartMonth] = useState(4);
  const [institutionType, setInstitutionType] = useState("BPD");
  const [branchCount, setBranchCount] = useState(1);
  const [headcount, setHeadcount] = useState(0);
  const selectedPrograms = selectedCodes.map(code => catalog.find(p => p.code === code)).filter((p): p is PlannerProgramInput => Boolean(p));
  const annualRows = annualPlanRows(selectedPrograms, planYear, startMonth, participants, deliveryMode);

  // Step 3 — PIC & Institutional details (never stored in localStorage)
  const [organization, setOrganization] = useState<string>("");
  const [directorate, setDirectorate] = useState<string>("Divisi Human Capital / L&D");
  const [picName, setPicName] = useState<string>("");
  const [picTitle, setPicTitle] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [whatsapp, setWhatsapp] = useState<string>("");
  const [indicativeBudget, setIndicativeBudget] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [pdpConsent, setPdpConsent] = useState<boolean>(false);

  // Submission state
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    docCode: string;
    leadCode: string;
    selectedCount: number;
  } | null>(null);
  const attempt = useRef<FormSubmissionAttempt | null>(null);

  // Restore non-PII draft on mount
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<PlannerCriteria & { targetTimeline?: string; location?: string }>;
        if (Array.isArray(parsed.academyCodes) && parsed.academyCodes.length > 0) {
          setAcademyCodes(parsed.academyCodes.slice(0, 5));
        }
        if (parsed.level && ["ALL", "BASIC", "INTERMEDIATE", "ADVANCED", "EXECUTIVE"].includes(parsed.level)) {
          setLevel(parsed.level);
        }
        if (typeof parsed.participants === "number" && parsed.participants >= 1 && parsed.participants <= 2000) {
          setParticipants(parsed.participants);
        }
        if (parsed.deliveryMode && ["INHOUSE", "ONLINE", "HYBRID", "PUBLIC"].includes(parsed.deliveryMode)) {
          setDeliveryMode(parsed.deliveryMode);
        }
        if (parsed.durationPref && ["ANY", "1", "2", "3PLUS"].includes(parsed.durationPref)) {
          setDurationPref(parsed.durationPref);
        }
        if (typeof parsed.targetTimeline === "string") setTargetTimeline(parsed.targetTimeline);
        if (typeof parsed.location === "string") setLocation(parsed.location);
      } catch {
        // ignore storage errors
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Autosave non-PII training parameters
  useEffect(() => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          academyCodes,
          level,
          participants,
          deliveryMode,
          durationPref,
          targetTimeline,
          location,
        })
      );
    } catch {
      // ignore
    }
  }, [academyCodes, level, participants, deliveryMode, durationPref, targetTimeline, location]);

  const recommendation = useMemo(
    () =>
      recommendCatalogPrograms(catalog, {
        academyCodes,
        level,
        participants,
        deliveryMode,
        durationPref,
        goalText,
        challengeText,
      }),
    [catalog, academyCodes, level, participants, deliveryMode, durationPref, goalText, challengeText]
  );

  const toggleAcademy = (code: string) => {
    setAcademyCodes((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((c) => c !== code)
          : prev
        : prev.length < 4
          ? [...prev, code]
          : prev
    );
  };

  const toggleProgramCode = (code: string) => {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const goToStep2 = () => {
    setError(null);
    if (selectedCodes.length === 0 && recommendation.recommendedPrograms.length > 0) {
      setSelectedCodes(recommendation.recommendedPrograms.slice(0, 2).map((p) => p.code));
    }
    dispatchAnalyticsEvent("start_training_planner", { delivery_mode: deliveryMode, academy_count: academyCodes.length });
    setStep(2);
  };

  const goToStep3 = () => {
    setError(null);
    if (selectedCodes.length === 0 && customTopicTitle.trim().length < 3) {
      setError("Pilih minimal 1 program rekomendasi atau tulis topik khusus terlebih dahulu.");
      return;
    }
    dispatchAnalyticsEvent("planner_completed", { program_count: selectedPrograms.length });
    dispatchAnalyticsEvent("start_request_proposal", { origin: "hrd_planner" });
    setStep(3);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!organization.trim() || !picName.trim() || !picTitle.trim() || !email.trim() || !whatsapp.trim()) {
      setError("Mohon lengkapi nama institusi, nama PIC, jabatan, email perusahaan, dan nomor WhatsApp.");
      return;
    }
    if (!pdpConsent) {
      setError("Mohon centang persetujuan pemrosesan data sesuai UU PDP untuk melanjutkan.");
      return;
    }

    const chosenPrograms = selectedCodes
      .map((code) => catalog.find((p) => p.code === code))
      .filter((p): p is PlannerProgramInput => Boolean(p))
      .map((p) => ({
        code: p.code,
        title: p.titleId,
        targetRole: `Level ${level === "ALL" ? p.level : level}`,
        participants,
        batches: recommendation.estimatedBatchesPerProgram,
        period: annualRows.find((row) => row.code === p.code)?.period ?? targetTimeline,
        format: deliveryMode,
        priority: "T" as const,
      }));

    if (customTopicTitle.trim().length >= 3) {
      chosenPrograms.push({
        code: "CUSTOM",
        title: customTopicTitle.trim(),
        targetRole: `Level ${level}`,
        participants,
        batches: recommendation.estimatedBatchesPerProgram,
        period: targetTimeline,
        format: deliveryMode,
        priority: "T" as const,
      });
    }

    if (chosenPrograms.length === 0) {
      setError("Pilih minimal 1 program untuk diajukan.");
      return;
    }

    const payload = {
      submissionType: "RFQ" as const,
      requestOrigin: "HRD_PLANNER" as const,
      institutionType,
      branchCount,
      organization: organization.trim(),
      directorate: directorate.trim() || "Divisi Human Capital / L&D",
      unitName: `HRD Training Planner (${academyCodes.join(", ")})`,
      picName: picName.trim(),
      picTitle: picTitle.trim(),
      email: email.trim(),
      whatsapp: whatsapp.trim(),
      unitHeadcount: headcount || participants,
      expectedDeadline: targetTimeline,
      rbbGoals: goalText.trim(),
      challenges: [challengeText.trim(), notes.trim()].filter(Boolean).join("\n"),
      programs: chosenPrograms,
      formatPreference: deliveryMode,
      location: location.trim() || "Jakarta",
      commercialSchemes: [recommendation.suggestedScheme.split("(")[0].trim().slice(0, 80)],
      customizationNeeds: customizationNeeds.trim(),
      indicativeBudget: indicativeBudget.trim(),
      pdpConsent: true as const,
    };

    const bodyString = JSON.stringify(payload);
    const currentAttempt = formSubmissionAttempt(bodyString, attempt.current);
    attempt.current = currentAttempt;

    setSubmitting(true);
    try {
      const response = await fetch("/api/requests/tna", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": currentAttempt.key,
        },
        body: currentAttempt.body,
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || "Pengajuan gagal diproses. Mohon periksa isian Anda.");
        return;
      }

      attempt.current = null;
      setSubmitted({
        docCode: data.docCode,
        leadCode: data.leadCode,
        selectedCount: chosenPrograms.length,
      });

      dispatchAnalyticsEvent("submit_request_proposal", { origin: "hrd_planner", program_count: chosenPrograms.length });
      dispatchAnalyticsEvent("generate_lead", { source: "hrd_planner", lead_type: "tna" });
      // Notify analytics layer if active & consented (PII-free)
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("rti:analytics", {
            detail: {
              name: "complete_training_planner",
              params: {
                delivery_mode: deliveryMode,
                level,
                program_count: chosenPrograms.length,
                academy_count: academyCodes.length,
              },
            },
          })
        );
      }
    } catch {
      setError("Terjadi gangguan koneksi saat mengirim permintaan. Silakan coba kembali.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const waSummaryUrl = buildWhatsAppUrl(
      settings.contact.whatsappNumber,
      `Halo Tim ${settings.brand.name}, saya telah mengirim HRD Training Planner dengan nomor referensi ${submitted.docCode} (${organization}, ${submitted.selectedCount} program, ${participants} peserta). Mohon dibantu tindak lanjut proposal resmi.`
    );

    return (
      <div className="rti-card mx-auto max-w-3xl p-6 sm:p-8">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F766E]/15 text-[#0F766E]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
              INQUIRY TERCATAT · MENUNGGU TINDAK LANJUT KONSULTAN
            </span>
            <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
              Permintaan Rencana Pelatihan Anda Berhasil Diterima
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Sistem telah mencatat ringkasan kebutuhan pelatihan Anda. Tim konsultan RTI Institute
              akan meninjau ruang lingkup, menyusun draft silabus 25 elemen, dan menyiapkan penawaran
              resmi untuk institusi Anda.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:grid-cols-3 text-xs">
          <div>
            <p className="text-[var(--text-secondary)]">Nomor Referensi Inquiry</p>
            <p className="mt-1 font-mono text-sm font-extrabold text-[#0B1F3A] dark:text-[#E2C78E]">
              {submitted.docCode}
            </p>
          </div>
          <div>
            <p className="text-[var(--text-secondary)]">Kode Prospek</p>
            <p className="mt-1 font-mono text-sm font-bold text-[var(--royal)]">
              {submitted.leadCode}
            </p>
          </div>
          <div>
            <p className="text-[var(--text-secondary)]">Skema Disarankan</p>
            <p className="mt-1 font-bold text-[var(--text-primary)]">
              {recommendation.suggestedScheme.split("(")[0].trim()}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={waSummaryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0F766E] px-5 text-xs font-bold text-white transition hover:brightness-110"
          >
            <MessageCircle className="h-4 w-4" />
            Konfirmasi Cepat via WhatsApp
          </a>
          <Link
            href="/program"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 text-xs font-bold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
          >
            Kembali ke Katalog {catalog.length} Program
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 3-Step Progress Indicator */}
      <nav aria-label="Tahapan HRD Training Planner" className="rti-card p-4">
        <ol className="grid gap-3 sm:grid-cols-3">
          {[
            { id: 1 as const, label: "1. Profil Kebutuhan & Sasaran", sub: "Kategori, peserta, metode & tujuan" },
            { id: 2 as const, label: "2. Rekomendasi Katalog 2027", sub: "Kurasi program, format & skema" },
            { id: 3 as const, label: "3. Data PIC & Kirim Inquiry", sub: "Nomor referensi & tindak lanjut proposal" },
          ].map((item) => {
            const active = step === item.id;
            const done = step > item.id;
            return (
              <li
                key={item.id}
                className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                  active
                    ? "border-[#0B1F3A] bg-[#0B1F3A] text-white dark:border-[#D4B474] dark:bg-[#D4B474] dark:text-[#071528]"
                    : done
                      ? "border-[#0F766E]/35 bg-[#0F766E]/8 text-[var(--text-primary)]"
                      : "border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-secondary)]"
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                    active
                      ? "bg-[#E2C78E] text-[#0B1F3A] dark:bg-[#071528] dark:text-[#E2C78E]"
                      : done
                        ? "bg-[#0F766E] text-white"
                        : "bg-[var(--card-bg)] text-[var(--text-secondary)]"
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : item.id}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">{item.label}</p>
                  <p className={`truncate text-[11px] ${active ? "opacity-85" : "text-[var(--text-secondary)]"}`}>
                    {item.sub}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </nav>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200"
        >
          {error}
        </div>
      )}

      {/* STEP 1: Training Needs Profile */}
      {step === 1 && (
        <div className="rti-card space-y-6 p-6 sm:p-8">
          <div>
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[var(--gold-ink)]">
              TAHAP 1 DARI 3
            </span>
            <h2 className="mt-1 text-xl font-bold text-[var(--text-primary)]">
              Tentukan Kategori Kompetensi, Profil Peserta &amp; Metode Pelatihan
            </h2>
          </div>

          <div>
            <p className="text-xs font-bold text-[var(--text-primary)]">
              Pilih 1–4 Kategori / Academy Prioritas
            </p>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {academies.map((ac) => {
                const selected = academyCodes.includes(ac.code);
                return (
                  <button
                    key={ac.code}
                    type="button"
                    onClick={() => toggleAcademy(ac.code)}
                    aria-pressed={selected}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                      selected
                        ? "border-[#0B1F3A] bg-[#0B1F3A] text-white dark:border-[#D4B474] dark:bg-[#D4B474] dark:text-[#071528]"
                        : "border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[#1B4B8A]"
                    }`}
                  >
                    <span className="truncate font-semibold">
                      <span className="mr-1.5 font-mono font-bold">{ac.code}</span>
                      {ac.shortName}
                    </span>
                    <span className="shrink-0 font-mono text-[10.5px] opacity-80">
                      {ac.programCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Level Peserta
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as PlannerCriteria["level"])}
                className="rti-input text-xs"
              >
                <option value="ALL">Semua Level (Basic–Executive)</option>
                <option value="BASIC">Basic (Staf / Officer)</option>
                <option value="INTERMEDIATE">Intermediate (Supervisor)</option>
                <option value="ADVANCED">Advanced (Manager / Pinca)</option>
                <option value="EXECUTIVE">Executive (Kadiv / Direksi)</option>
              </select>
            </label>

            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Estimasi Jumlah Peserta
              <input
                type="number"
                min={1}
                max={2000}
                value={participants}
                onChange={(e) => setParticipants(Math.min(2000, Math.max(1, Math.floor(Number(e.target.value) || 1))))}
                className="rti-input text-xs"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Metode Pembelajaran
              <select
                value={deliveryMode}
                onChange={(e) => setDeliveryMode(e.target.value as PlannerCriteria["deliveryMode"])}
                className="rti-input text-xs"
              >
                <option value="INHOUSE">In-House (On-Site / Custom)</option>
                <option value="ONLINE">Live Online / Virtual</option>
                <option value="HYBRID">Blended / Hybrid</option>
                <option value="PUBLIC">Kelas Publik (Per Peserta)</option>
              </select>
            </label>

            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Preferensi Durasi
              <select
                value={durationPref}
                onChange={(e) => setDurationPref(e.target.value as PlannerCriteria["durationPref"])}
                className="rti-input text-xs"
              >
                <option value="ANY">Fleksibel</option>
                <option value="1">1 Hari</option>
                <option value="2">2 Hari (Workshop Standar)</option>
                <option value="3PLUS">3+ Hari (Masterclass / Flagship)</option>
              </select>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-sm">Jenis institusi<select className="rti-input" value={institutionType} onChange={e => setInstitutionType(e.target.value)}>{["BPD","Bank Umum","Bank Syariah / UUS","BPR / BPRS","Multifinance","Asuransi","LJK lainnya","BUMN / BUMD"].map(v => <option key={v}>{v}</option>)}</select></label>
            <label className="grid gap-1 text-sm">Jumlah cabang/unit<input className="rti-input" type="number" min={1} max={10000} value={branchCount} onChange={e => setBranchCount(Math.min(10000, Math.max(1, Math.floor(Number(e.target.value) || 1))))} /></label>
            <label className="grid gap-1 text-sm">Jumlah pegawai (opsional)<input className="rti-input" type="number" min={0} max={50000} value={headcount} onChange={e => setHeadcount(Math.min(50000, Math.max(0, Math.floor(Number(e.target.value) || 0))))} /></label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Estimasi Waktu Pelaksanaan
              <input
                type="text"
                value={targetTimeline}
                onChange={(e) => setTargetTimeline(e.target.value)}
                placeholder="Contoh: Q2 2027 / Mei 2027"
                className="rti-input text-xs"
              />
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Lokasi Pelaksanaan
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Jakarta / Surabaya / Live Online"
                className="rti-input text-xs"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Tujuan Pelatihan &amp; Sasaran Bisnis / RBB (Opsional)
              <textarea
                rows={3}
                value={goalText}
                onChange={(e) => setGoalText(e.target.value)}
                placeholder="Contoh: Penguatan analisis kredit komersial, kesiapan POJK 17/2026 RBB, penurunan temuan audit..."
                className="rti-input text-xs"
              />
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Tantangan Kompetensi &amp; Kebutuhan Kustomisasi (Opsional)
              <textarea
                rows={3}
                value={challengeText}
                onChange={(e) => setChallengeText(e.target.value)}
                placeholder="Contoh: Studi kasus agunan proyek, integrasi RCSA/KRI, simulasi penanganan fraud..."
                className="rti-input text-xs"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
            <p className="text-[11px] text-[var(--text-secondary)]">
              Rekomendasi awal dihasilkan langsung dari katalog resmi {catalog.length} program RTI Institute.
            </p>
            <button
              type="button"
              onClick={goToStep2}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0B1F3A] px-6 text-xs font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
            >
              Lihat Rekomendasi Program
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Real-Time Catalog Recommendations & Needs Summary */}
      {step === 2 && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <div className="rti-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[var(--gold-ink)]">
                    <Sparkles className="h-3.5 w-3.5" /> REKOMENDASI AWAL BERBASIS KATALOG 2027
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                    Pilih Program yang Ingin Dimasukkan ke Proposal
                  </h2>
                </div>
                <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-bold text-[var(--royal)]">
                  {selectedCodes.length} dipilih
                </span>
              </div>

              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                Hasil di bawah ini merupakan rekomendasi awal otomatis berbasis aturan katalog—proposal
                resmi, jadwal final, dan ruang lingkup tetap disusun serta dikonfirmasi oleh konsultan RTI Institute.
              </p>

              <div className="mt-4 space-y-3">
                {recommendation.recommendedPrograms.map((prog) => {
                  const checked = selectedCodes.includes(prog.code);
                  return (
                    <label
                      key={prog.code}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                        checked
                          ? "border-[#0B1F3A] bg-[#0B1F3A]/[0.04] dark:border-[#D4B474] dark:bg-[#D4B474]/10"
                          : "border-[var(--border-subtle)] bg-[var(--surface)] hover:border-[#1B4B8A]/50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleProgramCode(prog.code)}
                        className="mt-1 h-4 w-4 accent-[#0B1F3A]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="rounded bg-[#0B1F3A] px-2 py-0.5 font-mono font-bold text-[#E2C78E]">
                            {prog.code}
                          </span>
                          <span className="font-semibold text-[var(--royal)]">
                            {prog.academyShortName}
                          </span>
                          <span className="text-[var(--text-secondary)]">
                            · {prog.level} · {prog.days < 1 ? `${Math.round(prog.days * 8)} Jam` : `${prog.days} Hari`}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-bold text-[var(--text-primary)]">
                          {prog.titleId}
                        </p>
                        <p className="mt-1 text-xs text-[var(--text-secondary)]">{prog.taglineId}</p>
                        <Link
                          href={`/program/${prog.slug}`}
                          target="_blank"
                          className="mt-1.5 inline-block text-[11px] font-bold text-[var(--royal)] hover:underline"
                        >
                          Tinjau detail silabus →
                        </Link>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
                <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  Tambahkan Topik Khusus / Custom (Opsional)
                  <input
                    type="text"
                    value={customTopicTitle}
                    onChange={(e) => setCustomTopicTitle(e.target.value)}
                    placeholder="Contoh: Workshop Penyusunan RBB 2028 & Simulasi Stress Testing Internal"
                    className="rti-input text-xs"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Right Summary Card */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rti-card p-5 text-xs">
              <div className="flex items-center gap-2 font-bold text-[var(--text-primary)]">
                <Compass className="h-4 w-4 text-[var(--gold-ink)]" />
                <span>Training Needs Summary</span>
              </div>
              <dl className="mt-3.5 space-y-3 border-t border-[var(--border-subtle)] pt-3.5">
                <div>
                  <dt className="text-[var(--text-secondary)]">Format yang Disarankan</dt>
                  <dd className="mt-0.5 font-bold text-[var(--text-primary)]">
                    {recommendation.suggestedFormat}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-secondary)]">Estimasi Durasi &amp; Batch</dt>
                  <dd className="mt-0.5 font-bold text-[var(--text-primary)]">
                    {recommendation.estimatedDurationLabel} · {recommendation.estimatedBatchesPerProgram} batch/program ({participants} peserta)
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-secondary)]">Skema Komersial Disarankan</dt>
                  <dd className="mt-0.5 font-bold text-[#0F766E]">
                    {recommendation.suggestedScheme}
                  </dd>
                </div>
              </dl>

              {recommendation.preliminaryObjectives.length > 0 && (
                <div className="mt-4 border-t border-[var(--border-subtle)] pt-3.5">
                  <p className="font-bold text-[var(--text-primary)]">
                    Preliminary Learning Objectives
                  </p>
                  <ul className="mt-2 space-y-1.5 text-[11.5px] text-[var(--text-secondary)]">
                    {recommendation.preliminaryObjectives.slice(0, 4).map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--gold-ink)]" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-5 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={goToStep3}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0B1F3A] px-4 text-xs font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
                >
                  Lanjut ke Pengajuan Proposal
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-4 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Ubah Kriteria Kebutuhan
                </button>
              </div>
            </div>
          </aside>
          <div className="lg:col-span-12"><AnnualPlanWorkspace programs={selectedPrograms} year={planYear} startMonth={startMonth} onYear={setPlanYear} onMonth={setStartMonth} participants={participants} deliveryMode={deliveryMode} institutionType={institutionType} headcount={headcount} onUseBudget={setIndicativeBudget} /></div>
        </div>
      )}

      {/* STEP 3: PIC & Formal Proposal Inquiry Submission */}
      {step === 3 && (
        <form onSubmit={handleSubmit} className="rti-card space-y-5 p-6 sm:p-8">
          <div>
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[var(--gold-ink)]">
              TAHAP 3 DARI 3 · KIRIM PERMINTAAN PROPOSAL
            </span>
            <h2 className="mt-1 text-xl font-bold text-[var(--text-primary)]">
              Lengkapi Identitas Institusi &amp; PIC untuk Menerima Nomor Referensi
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Nama Bank / Institusi *
              <input
                type="text"
                required
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Contoh: PT Bank Pembangunan Daerah ..."
                className="rti-input text-xs"
              />
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Direktorat / Divisi *
              <input
                type="text"
                required
                value={directorate}
                onChange={(e) => setDirectorate(e.target.value)}
                placeholder="Contoh: Divisi Human Capital / Learning & Development"
                className="rti-input text-xs"
              />
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Nama PIC *
              <input
                type="text"
                required
                value={picName}
                onChange={(e) => setPicName(e.target.value)}
                placeholder="Nama lengkap penanggung jawab"
                className="rti-input text-xs"
              />
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Jabatan PIC *
              <input
                type="text"
                required
                value={picTitle}
                onChange={(e) => setPicTitle(e.target.value)}
                placeholder="Contoh: L&D Manager / Head of HC / Procurement"
                className="rti-input text-xs"
              />
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Email Perusahaan *
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@namabank.co.id"
                className="rti-input text-xs"
              />
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Nomor WhatsApp / Telepon *
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="rti-input text-xs"
              />
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Estimasi Anggaran (Opsional)
              <input
                type="text"
                value={indicativeBudget}
                onChange={(e) => setIndicativeBudget(e.target.value)}
                placeholder="Contoh: Rp 50–150 jt / Tahunan"
                className="rti-input text-xs"
              />
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              Kebutuhan Kustomisasi (Opsional)
              <input
                type="text"
                value={customizationNeeds}
                onChange={(e) => setCustomizationNeeds(e.target.value)}
                placeholder="Contoh: Studi kasus internal, pre/post test, CV trainer"
                className="rti-input text-xs"
              />
            </label>
          </div>

          <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
            Catatan Tambahan untuk Konsultan (Opsional)
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Membutuhkan 2 opsi tanggal dan lampiran profil trainer praktisi"
              className="rti-input text-xs"
            />
          </label>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={pdpConsent}
              onChange={(e) => setPdpConsent(e.target.checked)}
              required
              className="mt-0.5 h-4 w-4 accent-[#0B1F3A]"
            />
            <span>
              Saya menyetujui pemrosesan data pada formulir ini oleh{" "}
              <strong className="text-[var(--text-primary)]">{settings.brand.name}</strong> untuk
              menindaklanjuti permintaan perencanaan pelatihan &amp; proposal resmi sesuai{" "}
              <Link href="/privasi" target="_blank" className="font-semibold text-[var(--royal)] underline">
                Kebijakan Privasi (UU No. 27/2022)
              </Link>
              .
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-4 text-xs font-semibold text-[var(--text-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Rekomendasi
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0B1F3A] px-6 text-xs font-bold text-white transition hover:bg-[#1B4B8A] disabled:opacity-60 dark:bg-[#D4B474] dark:text-[#071528]"
            >
              {submitting ? (
                <>Menyimpan Pengajuan...</>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Kirim Permintaan Proposal ({selectedCodes.length + (customTopicTitle.trim().length >= 3 ? 1 : 0)} Program)
                </>
              )}
            </button>
          </div>

          <p className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
            <span>
              Pengajuan ini menghasilkan nomor referensi resmi dan diteruskan ke konsultan RTI
              Institute untuk penyusunan proposal (bukan komitmen kontrak otomatis).
            </span>
          </p>
        </form>
      )}
    </div>
  );
}
