"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Lock, MessageCircle, ShieldCheck, Unlock, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { buildWhatsAppUrl, formatWhatsAppNumber } from "@/lib/utils";
import { Modal } from "@/components/shared/Modal";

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

export function PriceUnlockModal() {
  const {
    settings,
    priceModalOpen,
    priceModalContext,
    closePriceUnlockModal,
    markPriceUnlocked,
    showToast,
  } = useApp();

  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [title, setTitle] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [segment, setSegment] = useState("bank-umum-bpd");
  // UU PDP: consent must be an explicit action, never pre-ticked.
  const [pdpConsent, setPdpConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submissionRef = useRef<{ body: string; key: string } | null>(null);

  if (!priceModalOpen) return null;

  const isRequestOnly = settings.pricing.visibilityMode !== "GATED";
  const waUrl = buildWhatsAppUrl(
    settings.contact.whatsappNumber,
    `Halo Tim ${settings.brand.name}, saya ingin meminta kisaran investasi resmi${
      priceModalContext ? ` untuk ${priceModalContext}` : " Katalog 2027"
    }.`
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const body = JSON.stringify({
        name, organization, title, email, whatsapp, segment, contextLabel: priceModalContext || undefined, pdpConsent,
      });
      if (submissionRef.current?.body !== body) submissionRef.current = { body, key: crypto.randomUUID() };
      const res = await fetch("/api/pricing/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": submissionRef.current.key },
        body,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal membuka akses estimasi harga");
        return;
      }
      markPriceUnlocked(data.leadCode);
      closePriceUnlockModal();
      showToast(`Estimasi investasi terbuka untuk ${data.organization} (${data.leadCode})`);
    } catch {
      setError("Koneksi bermasalah. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      label="Akses Estimasi Investasi Resmi RTI Institute"
      onClose={closePriceUnlockModal}
      className="fixed inset-0 z-[98] flex items-center justify-center bg-[#0A1628]/65 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[var(--border-subtle)] bg-[var(--card-bg)] p-6 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--royal)]/12 text-[var(--royal)]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--royal)]">
                Akses Rate Card Institusi
              </span>
              <h2 className="font-sans text-lg font-bold text-[var(--text-primary)]">
                {isRequestOnly
                  ? "Minta Penawaran Investasi Resmi"
                  : "Buka Estimasi Investasi Katalog 2027"}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={closePriceUnlockModal}
            aria-label="Tutup modal akses harga"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--surface-muted)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {priceModalContext && (
          <p className="mt-3 rounded-xl bg-[var(--surface-muted)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)]">
            Program/Paket: {priceModalContext}
          </p>
        )}

        {isRequestOnly ? (
          <div className="mt-4 space-y-4 text-xs text-[var(--text-secondary)]">
            <p className="leading-relaxed">
              Untuk menjaga ketepatan struktur investasi sesuai jumlah peserta, kustomisasi studi kasus, dan skema kemitraan institusi Anda, rincian biaya dikirimkan langsung melalui penawaran resmi oleh tim konsultasi RTI Institute.
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[var(--teal)] px-5 text-sm font-bold text-white shadow-sm hover:brightness-110"
            >
              <MessageCircle className="h-4 w-4" />
              Minta Penawaran via WhatsApp ({formatWhatsAppNumber(settings.contact.whatsappNumber)})
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
            <p className="leading-relaxed text-[var(--text-secondary)]">
              Lengkapi profil singkat institusi Anda (1× saja untuk 24 jam) untuk melihat estimasi investasi in-house, kelas publik, kalkulator titik impas, dan paket Annual Learning Partnership.
            </p>

            {error && (
              <div role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 font-semibold text-red-700">
                {error}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="unlock-name" className="block font-bold text-[var(--text-primary)]">
                  Nama Lengkap *
                </label>
                <input
                  id="unlock-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama Anda"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                />
              </div>
              <div>
                <label htmlFor="unlock-title" className="block font-bold text-[var(--text-primary)]">
                  Jabatan / Unit *
                </label>
                <input
                  id="unlock-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Mis. Kepala Divisi SDM / Risk"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="unlock-org" className="block font-bold text-[var(--text-primary)]">
                  Nama Institusi / Bank *
                </label>
                <input
                  id="unlock-org"
                  required
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="PT Bank ..."
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                />
              </div>
              <div>
                <label htmlFor="unlock-seg" className="block font-bold text-[var(--text-primary)]">
                  Segmen Industri
                </label>
                <select
                  id="unlock-seg"
                  value={segment}
                  onChange={(e) => setSegment(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                >
                  {SEGMENTS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="unlock-email" className="block font-bold text-[var(--text-primary)]">
                  Email Kerja *
                </label>
                <input
                  id="unlock-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@perusahaan.co.id"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                />
              </div>
              <div>
                <label htmlFor="unlock-wa" className="block font-bold text-[var(--text-primary)]">
                  Nomor WhatsApp *
                </label>
                <input
                  id="unlock-wa"
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2 rounded-xl bg-[var(--surface-muted)] p-3 text-[11px] leading-relaxed text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={pdpConsent}
                onChange={(e) => setPdpConsent(e.target.checked)}
                required
                className="mt-0.5 h-4 w-4 accent-[var(--royal)]"
              />
              <span>
                Saya menyetujui pemrosesan data kontak untuk penyampaian estimasi &amp; konsultasi pelatihan sesuai{" "}
                <Link href="/privasi" target="_blank" className="font-semibold text-[var(--royal)] underline">
                  Kebijakan Privasi (UU No. 27/2022 PDP)
                </Link>
                .
              </span>
            </label>

            <div className="flex flex-col gap-2 pt-1 sm:flex-row">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#10243D] to-[#2458A6] px-5 text-xs font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
              >
                <Unlock className="h-4 w-4" />
                {submitting ? "Membuka Akses..." : "Buka Estimasi Harga Sekarang"}
              </button>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[var(--teal)]/40 bg-[var(--teal)]/10 px-4 text-xs font-bold text-[var(--teal)] hover:bg-[var(--teal)] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                Via WhatsApp
              </a>
            </div>

            <p className="flex items-center gap-1.5 text-[10px] text-[var(--text-secondary)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--teal)]" />
              Data Anda dilindungi &amp; tidak pernah dibagikan ke pihak ketiga tanpa persetujuan.
            </p>
          </form>
        )}
      </div>
    </Modal>
  );
}
