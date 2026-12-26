"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  MessageCircle,
  RotateCcw,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { dispatchAnalyticsEvent } from "@/lib/analytics/events";
import { buildWhatsAppUrl } from "@/lib/utils";
import { formSubmissionAttempt, type FormSubmissionAttempt } from "@/lib/leads/submission-request";

export interface AcademyOptionDTO {
  code: string;
  nameId: string;
  shortName: string;
}

const SEGMENTS = [
  { value: "bank-umum-bpd", label: "Bank Umum & BPD" },
  { value: "bank-syariah-uus", label: "Bank Syariah & UUS" },
  { value: "bpr-bprs", label: "BPR / BPRS" },
  { value: "multifinance-leasing", label: "Multifinance & Leasing" },
  { value: "asuransi-dana-pensiun", label: "Asuransi & Dana Pensiun" },
  { value: "fintech-p2p-payment", label: "Fintech / P2P / Payment" },
  { value: "koperasi-lkm", label: "Koperasi & LKM" },
  { value: "bumn-bumd-korporasi", label: "BUMN, BUMD & Korporasi" },
  { value: "pemda-lembaga-publik", label: "Pemerintah Daerah / BLUD" },
  { value: "individu-profesional", label: "Individu Profesional" },
];

const QUICK_THEMES = [
  "Penyusunan RBB & Stress Test POJK 17/2026",
  "Implementasi ICOFR & Penguatan Audit Internal Bank",
  "Penerapan CRMS OJK & Pembiayaan Berkelanjutan",
  "AI Produktif & Automasi Kerja untuk SDM Perbankan",
  "Strategi Akuisisi CASA & Kualitas Kredit Komersial",
  "Ketahanan Siber & Kepatuhan UU PDP (UU 27/2022)",
];

interface SubmittedResult {
  requestCode: string;
  leadCode: string;
  organization: string;
  topicTitle: string;
}

export function CustomTopicRequestForm({
  academies,
  initialTopic = "",
}: {
  academies: AcademyOptionDTO[];
  initialTopic?: string;
}) {
  const { settings, showToast, locale } = useApp();
  const isEn = locale === "en";

  const [topicTitle, setTopicTitle] = useState(initialTopic);
  const [academyCode, setAcademyCode] = useState("CUSTOM");
  const [level, setLevel] = useState("INTERMEDIATE");
  const [format, setFormat] = useState("INHOUSE");
  const [participants, setParticipants] = useState(25);
  const [duration, setDuration] = useState("2 Hari");
  const [location, setLocation] = useState("Jakarta & Sekitarnya");
  const [targetTimeline, setTargetTimeline] = useState("");
  const [trainerPreference, setTrainerPreference] = useState("");
  const [objectivesAndDeliverables, setObjectivesAndDeliverables] = useState("");

  const [name, setName] = useState("");
  const [unitName, setUnitName] = useState("");
  const [organization, setOrganization] = useState("");
  const [segment, setSegment] = useState("bank-umum-bpd");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [pdpConsent, setPdpConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const attempt = useRef<FormSubmissionAttempt | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmittedResult | null>(null);

  const isOutsideJakarta =
    location.trim().length > 0 && !/jakarta|jabodetabek/i.test(location);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    if (!pdpConsent) {
      setError("Centang persetujuan pemrosesan data untuk mengirim permintaan.");
      return;
    }
    setSubmitting(true);

    try {
      const body = JSON.stringify({
          topicTitle,
          academyCode,
          level,
          format,
          participants: Number(participants) || 25,
          duration,
          location,
          targetTimeline,
          trainerPreference,
          objectivesAndDeliverables,
          name,
          unitName,
          organization,
          segment,
          email,
          whatsapp,
          pdpConsent,
      });
      attempt.current = formSubmissionAttempt(body, attempt.current);
      const res = await fetch("/api/requests/topic", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": attempt.current.key },
        body,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Permintaan tema belum terkirim. Silakan coba lagi.");
        return;
      }
      attempt.current = null;
      dispatchAnalyticsEvent("submit_topic_request", { academy_code: academyCode, delivery_mode: format });
      dispatchAnalyticsEvent("generate_lead", { source: "request_tema", lead_type: "topic" });
      setSubmitted({
        requestCode: data.requestCode,
        leadCode: data.leadCode,
        organization: data.organization,
        topicTitle: data.topicTitle,
      });
      showToast(`Permintaan tema berhasil dicatat (${data.requestCode})`);
    } catch {
      setError("Koneksi terputus. Silakan coba lagi dalam beberapa saat.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setSubmitted(null);
    setTopicTitle("");
    setObjectivesAndDeliverables("");
    setTrainerPreference("");
    setTargetTimeline("");
    setPdpConsent(false);
    setError(null);
  }

  if (submitted) {
    const waConfirmUrl = buildWhatsAppUrl(
      settings.contact.whatsappNumber,
      [
        `Halo Tim ${settings.brand.name}, kami baru saja mengajukan Request Tema Pelatihan melalui website:`,
        `• No. Referensi: ${submitted.requestCode}`,
        `• Institusi: ${submitted.organization}`,
        `• Tema: ${submitted.topicTitle}`,
        `• Format / Durasi: ${format}, ${duration}, ~${participants} peserta`,
        `• Lokasi: ${location}`,
        `Mohon bantu tindak lanjut rancangan silabus & estimasi penawaran resminya.`,
      ].join("\n")
    );

    return (
      <div className="rti-card relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0B1F3A] via-[#A8843E] to-[#0F766E]"
        />
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0F766E]/12 text-[#0F766E]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
              PERMINTAAN TERCATAT · {submitted.requestCode}
            </span>
            <h2 className="mt-1 font-editorial text-2xl font-semibold text-[var(--text-primary)]">
              Request Tema Pelatihan Berhasil Dikirim
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Terima kasih, <strong className="text-[var(--text-primary)]">{name}</strong> ({submitted.organization}). Tim konsultan kurikulum kami akan menyiapkan rancangan silabus 25 elemen, opsi trainer praktisi, dan estimasi awal dengan target <strong className="text-[var(--text-primary)]">3 hari kerja</strong>.
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Tema Pelatihan
              </span>
              <p className="mt-1 font-bold text-[var(--text-primary)]">{submitted.topicTitle}</p>
            </div>
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Parameter Kelas
              </span>
              <p className="mt-1 font-semibold text-[var(--text-primary)]">
                {format} · {duration} · ~{participants} peserta · {location}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={waConfirmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#0F766E] px-5 text-xs font-bold text-white shadow-xs transition hover:bg-[#0B5E58]"
          >
            <MessageCircle className="h-4 w-4" />
            Percepat Konfirmasi via WhatsApp
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--card-bg)] px-4 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Ajukan Tema Lainnya
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rti-card relative overflow-hidden p-6 sm:p-8">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0B1F3A] via-[#A8843E] to-[#0B1F3A]"
      />

      {/* Section 1: Detail Tema */}
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-[#0B1F3A] font-mono text-[11px] font-bold text-[#E2C78E]">
              01
            </span>
            <h2 className="font-sans text-sm font-bold text-[var(--text-primary)]">
              {isEn ? "Topic Specification & Training Scope" : "Spesifikasi Tema & Ruang Lingkup Pelatihan"}
            </h2>
          </div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {isEn ? "Required (*)" : "Wajib diisi (*)"}
          </span>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="req-topic-title" className="block text-xs font-bold text-[var(--text-primary)]">
              Tema / Judul Pelatihan yang Dibutuhkan *
            </label>
            <input
              id="req-topic-title"
              type="text"
              required
              minLength={3}
              maxLength={220}
              value={topicTitle}
              onChange={(e) => setTopicTitle(e.target.value)}
              placeholder="Contoh: Implementasi Stress Testing & Penyusunan RBB 2027 sesuai POJK 17/2026"
              className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                Inspirasi cepat:
              </span>
              {QUICK_THEMES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTopicTitle(preset)}
                  className="rounded border border-[var(--border-subtle)] bg-[var(--surface)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--text-secondary)] transition hover:border-[#0B1F3A] hover:bg-[#0B1F3A] hover:text-white"
                >
                  + {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="req-academy" className="block text-xs font-bold text-[var(--text-primary)]">
                Bidang / Academy Terkait
              </label>
              <select
                id="req-academy"
                value={academyCode}
                onChange={(e) => setAcademyCode(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--text-primary)] focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
              >
                <option value="CUSTOM">Lintas Academy / Tema Kustom Baru</option>
                {academies.map((ac) => (
                  <option key={ac.code} value={ac.code}>
                    [{ac.code}] {ac.nameId}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="req-level" className="block text-xs font-bold text-[var(--text-primary)]">
                Level Jabatan Peserta
              </label>
              <select
                id="req-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--text-primary)] focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
              >
                <option value="BASIC">Basic (Officer, MT &amp; Staff)</option>
                <option value="INTERMEDIATE">Intermediate (RM, Analyst &amp; Supervisor)</option>
                <option value="ADVANCED">Advanced (Dept Head, AVP &amp; Specialist)</option>
                <option value="EXECUTIVE">Executive (BOD, BOC, VP &amp; Div Head)</option>
                <option value="MIXED">Campuran / Lintas Level</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="req-format" className="block text-xs font-bold text-[var(--text-primary)]">
                Format Pelaksanaan
              </label>
              <select
                id="req-format"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--text-primary)] focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
              >
                <option value="INHOUSE">In-House Tatap Muka</option>
                <option value="ONLINE">Online / Live Virtual</option>
                <option value="HYBRID">Hybrid (Tatap Muka + Online)</option>
                <option value="ADVISORY">Training + Pendampingan</option>
              </select>
            </div>

            <div>
              <label htmlFor="req-duration" className="block text-xs font-bold text-[var(--text-primary)]">
                Estimasi Durasi
              </label>
              <select
                id="req-duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--text-primary)] focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
              >
                <option value="Half-Day / Briefing (2-4 jam)">Half-Day / Briefing (2–4 jam)</option>
                <option value="1 Hari">1 Hari</option>
                <option value="2 Hari">2 Hari</option>
                <option value="3 Hari">3 Hari (Masterclass)</option>
                <option value="Multi-Batch / Program Tahunan">Multi-Batch / Program Tahunan</option>
              </select>
            </div>

            <div>
              <label htmlFor="req-participants" className="block text-xs font-bold text-[var(--text-primary)]">
                Perkiraan Peserta
              </label>
              <input
                id="req-participants"
                type="number"
                min={1}
                max={1000}
                value={participants}
                onChange={(e) => setParticipants(Number(e.target.value))}
                className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-sm font-semibold tabular-nums text-[var(--text-primary)] focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="req-location" className="block text-xs font-bold text-[var(--text-primary)]">
                Kota / Lokasi Pelaksanaan *
              </label>
              <input
                id="req-location"
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Jakarta & Sekitarnya / Surabaya / Makassar / Online"
                className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
              />
              {isOutsideJakarta && (
                <p className="mt-1 flex items-center gap-1 text-[10.5px] font-medium text-[var(--gold-ink)]">
                  <MapPin className="h-3 w-3 shrink-0" />
                  Di luar Jakarta &amp; sekitarnya menyesuaikan aspek transportasi &amp; akomodasi trainer.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="req-timeline" className="block text-xs font-bold text-[var(--text-primary)]">
                Target Jadwal / Kuartal (Opsional)
              </label>
              <input
                id="req-timeline"
                type="text"
                value={targetTimeline}
                onChange={(e) => setTargetTimeline(e.target.value)}
                placeholder="Contoh: Q1 2027 / Februari 2027"
                className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--text-primary)] focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="req-deliverables" className="block text-xs font-bold text-[var(--text-primary)]">
              Detail Scope, Regulasi Acuan, Opsi Trainer &amp; Deliverables yang Diharapkan
            </label>
            <textarea
              id="req-deliverables"
              rows={3}
              value={objectivesAndDeliverables}
              onChange={(e) => setObjectivesAndDeliverables(e.target.value)}
              placeholder="Tuliskan konteks tantangan unit kerja, regulasi OJK/BI yang ingin dibahas, profil praktisi/trainer yang diharapkan, atau kertas kerja/deliverables khusus yang dibutuhkan..."
              className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] p-3 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="req-trainer" className="block text-xs font-bold text-[var(--text-primary)]">
              Preferensi Profil Trainer (Opsional)
            </label>
            <input
              id="req-trainer"
              type="text"
              value={trainerPreference}
              onChange={(e) => setTrainerPreference(e.target.value)}
              placeholder="Contoh: Mantan regulator OJK/BI, Praktisi CRO/Audit Bank KBMI 3-4, atau Akademisi + Praktisi"
              className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Profil PIC & Institusi */}
      <div className="mt-8">
        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-[#0B1F3A] font-mono text-[11px] font-bold text-[#E2C78E]">
            02
          </span>
          <h2 className="font-sans text-sm font-bold text-[var(--text-primary)]">
            Profil PIC &amp; Institusi (Tujuan Pengiriman Proposal &amp; Silabus)
          </h2>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="req-name" className="block text-xs font-bold text-[var(--text-primary)]">
              Nama Lengkap PIC *
            </label>
            <input
              id="req-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama lengkap Anda"
              className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="req-unit" className="block text-xs font-bold text-[var(--text-primary)]">
              Jabatan &amp; Divisi *
            </label>
            <input
              id="req-unit"
              type="text"
              required
              value={unitName}
              onChange={(e) => setUnitName(e.target.value)}
              placeholder="Contoh: Head of Learning & Development / HRD"
              className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="req-org" className="block text-xs font-bold text-[var(--text-primary)]">
              Nama Institusi / Bank *
            </label>
            <input
              id="req-org"
              type="text"
              required
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="Contoh: PT Bank ..."
              className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="req-segment" className="block text-xs font-bold text-[var(--text-primary)]">
              Segmen Institusi
            </label>
            <select
              id="req-segment"
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--text-primary)] focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
            >
              {SEGMENTS.map((seg) => (
                <option key={seg.value} value={seg.value}>
                  {seg.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="req-email" className="block text-xs font-bold text-[var(--text-primary)]">
              Email Kantor *
            </label>
            <input
              id="req-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@institusi.co.id"
              className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="req-wa" className="block text-xs font-bold text-[var(--text-primary)]">
              Nomor WhatsApp Aktif *
            </label>
            <input
              id="req-wa"
              type="tel"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none"
            />
          </div>
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
          <input
            type="checkbox"
            required
            checked={pdpConsent}
            onChange={(e) => setPdpConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#0B1F3A]"
          />
          <span>
            Saya menyetujui pemrosesan data permintaan ini untuk penyusunan silabus &amp; penawaran resmi sesuai{" "}
            <Link href="/privasi" className="font-semibold text-[#1B4B8A] underline dark:text-[#D4B474]">
              Kebijakan Privasi UU PDP (UU No. 27/2022)
            </Link>
            .
          </span>
        </label>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-7 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1B4B8A] disabled:opacity-60 dark:bg-[#D4B474] dark:text-[#071528]"
          >
            <Send className="h-4 w-4 text-[#E2C78E] dark:text-[#071528]" />
            <span>
              {submitting
                ? isEn
                  ? "Submitting Request..."
                  : "Mengirim Permintaan..."
                : isEn
                  ? "Request Topic & Syllabus"
                  : "Request Tema & Silabus"}
            </span>
          </button>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#0F766E]" />
            {isEn
              ? "Free TNA consultation & initial draft syllabus"
              : "Gratis konsultasi TNA & draft silabus awal"}
          </span>
        </div>
      </div>
    </form>
  );
}
