"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Building2,
  CheckCircle2,
  DollarSign,
  Megaphone,
  Menu as MenuIcon,
  Palette,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import type { NavMenuItem, SiteSettings } from "@/lib/cms/settings";

const DEFAULT_RTI_THEME: SiteSettings["theme"] = {
  navy: "#0B1F3A",
  royal: "#1B4B8A",
  gold: "#A8843E",
  teal: "#0F766E",
  surface: "#F7F9FC",
  surfaceMuted: "#EEF2F7",
  levelBasic: "#0F766E",
  levelIntermediate: "#1B4B8A",
  levelAdvanced: "#5B439E",
  levelExecutiveBg: "#0B1F3A",
  levelExecutiveText: "#E2C78E",
};

type SettingsTab =
  | "brand"
  | "contact"
  | "theme"
  | "pricing"
  | "promoBanner"
  | "pdp"
  | "system"
  | "headerMenu";

const TABS: Array<{
  id: SettingsTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "brand", label: "Identitas Brand", icon: Building2 },
  { id: "contact", label: "Kontak & DPO", icon: Phone },
  { id: "theme", label: "Tema & Warna", icon: Palette },
  { id: "pricing", label: "Harga & PPN", icon: DollarSign },
  { id: "promoBanner", label: "Banner Beranda", icon: Megaphone },
  { id: "pdp", label: "Privasi (UU PDP)", icon: ShieldCheck },
  { id: "system", label: "Sistem & SLA", icon: Sliders },
  { id: "headerMenu", label: "Menu Header", icon: MenuIcon },
];

const THEME_FIELDS: Array<{
  key: keyof SiteSettings["theme"];
  label: string;
  group: "Utama" | "Level Kompetensi";
}> = [
  { key: "navy", label: "Navy Utama (--navy)", group: "Utama" },
  { key: "royal", label: "Royal Blue (--royal)", group: "Utama" },
  { key: "gold", label: "Gold Aksen (--gold)", group: "Utama" },
  { key: "teal", label: "Teal Aksen (--teal)", group: "Utama" },
  { key: "surface", label: "Surface Latar (--surface)", group: "Utama" },
  { key: "surfaceMuted", label: "Surface Muted (--surface-muted)", group: "Utama" },
  { key: "levelBasic", label: "Badge Basic", group: "Level Kompetensi" },
  { key: "levelIntermediate", label: "Badge Intermediate", group: "Level Kompetensi" },
  { key: "levelAdvanced", label: "Badge Advanced", group: "Level Kompetensi" },
  { key: "levelExecutiveBg", label: "Badge Executive (Bg)", group: "Level Kompetensi" },
  { key: "levelExecutiveText", label: "Badge Executive (Teks)", group: "Level Kompetensi" },
];

export function SettingsEditorClient({
  initialSettings,
  initialHeaderMenu = [],
}: {
  initialSettings: SiteSettings;
  initialHeaderMenu?: NavMenuItem[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SettingsTab>("brand");
  const [brand, setBrand] = useState(initialSettings.brand);
  const [contact, setContact] = useState(initialSettings.contact);
  const [theme, setTheme] = useState(initialSettings.theme);
  const [pricing, setPricing] = useState(initialSettings.pricing);
  const [promo, setPromo] = useState(initialSettings.promoBanner);
  const [pdp, setPdp] = useState(initialSettings.pdp);
  const [system, setSystem] = useState(initialSettings.system);
  const [headerMenu, setHeaderMenu] = useState<NavMenuItem[]>(initialHeaderMenu);

  const [feedback, setFeedback] = useState<{ success: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function saveGroup(
    key: "brand" | "contact" | "theme" | "pricing" | "promoBanner" | "pdp" | "system",
    value: object,
    options?: { headerMenu?: NavMenuItem[]; label?: string }
  ) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key,
          value,
          ...(options?.headerMenu ? { headerMenu: options.headerMenu } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ success: false, text: data.error || "Gagal menyimpan pengaturan." });
        return;
      }
      const saved = data.setting?.valueJson;
      if (saved && !options?.headerMenu) {
        switch (key) {
          case "brand": setBrand((c) => ({ ...c, ...saved })); break;
          case "contact": setContact((c) => ({ ...c, ...saved })); break;
          case "theme": setTheme((c) => ({ ...c, ...saved })); break;
          case "pricing": setPricing((c) => ({ ...c, ...saved })); break;
          case "promoBanner": setPromo((c) => ({ ...c, ...saved })); break;
          case "pdp": setPdp((c) => ({ ...c, ...saved })); break;
          case "system": setSystem((c) => ({ ...c, ...saved })); break;
        }
      }
      setFeedback({
        success: true,
        text: `Parameter "${options?.label ?? key}" berhasil disimpan dan langsung berlaku di seluruh situs.`,
      });
      router.refresh();
    } catch {
      setFeedback({ success: false, text: "Koneksi terputus. Coba simpan kembali." });
    } finally {
      setSaving(false);
    }
  }

  function moveMenuItem(idx: number, dir: -1 | 1) {
    setHeaderMenu((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  }

  function addMenuItem() {
    if (headerMenu.length >= 24) return;
    setHeaderMenu((prev) => [
      ...prev,
      { labelId: "Halaman Baru", labelEn: "New Page", href: "/program" },
    ]);
  }

  function removeMenuItem(idx: number) {
    setHeaderMenu((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateMenuItem(idx: number, patch: Partial<NavMenuItem>) {
    setHeaderMenu((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  }

  return (
    <div className="space-y-5">
      {feedback && (
        <div
          role={feedback.success ? "status" : "alert"}
          className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold ${
            feedback.success
              ? "border-[var(--teal)]/40 bg-[var(--teal)]/10 text-[var(--text-primary)]"
              : "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300"
          }`}
        >
          {feedback.success && <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--teal)]" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Horizontal Tab Bar */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card-bg)] p-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => { setActiveTab(tab.id); setFeedback(null); }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition ${
                active
                  ? "bg-[var(--navy)] text-white shadow-xs"
                  : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <fieldset disabled={saving} className="min-w-0">
        {/* 1. BRAND */}
        {activeTab === "brand" && (
          <div className="rti-card space-y-4 p-5 text-xs">
            <div>
              <h2 className="font-sans text-base font-bold">Identitas Brand &amp; Lokalitas</h2>
              <p className="mt-0.5 text-[var(--text-secondary)]">
                Digunakan pada header, footer, metadata SEO, dokumen penawaran, dan schema Organization JSON-LD.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1 font-bold">
                Nama Brand
                <input
                  value={brand.name}
                  onChange={(e) => setBrand({ ...brand, name: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Nama Badan Hukum (Legal Name)
                <input
                  value={brand.legalName}
                  onChange={(e) => setBrand({ ...brand, legalName: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold sm:col-span-2">
                Positioning Utama
                <input
                  value={brand.positioning}
                  onChange={(e) => setBrand({ ...brand, positioning: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold sm:col-span-2">
                Tagline Brand
                <input
                  value={brand.tagline}
                  onChange={(e) => setBrand({ ...brand, tagline: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold sm:col-span-2">
                Brand Promise
                <input
                  value={brand.brandPromise}
                  onChange={(e) => setBrand({ ...brand, brandPromise: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Domain Resmi Website
                <input
                  value={brand.websiteDomain}
                  onChange={(e) => setBrand({ ...brand, websiteDomain: e.target.value })}
                  placeholder="rtiinstitute.id"
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-mono font-normal"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1 font-bold">
                  Bahasa Default
                  <select
                    value={brand.defaultLocale}
                    onChange={(e) => setBrand({ ...brand, defaultLocale: e.target.value as "id" | "en" })}
                    className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                  >
                    <option value="id">Indonesia (id)</option>
                    <option value="en">English (en)</option>
                  </select>
                </label>
                <label className="grid gap-1 font-bold">
                  Zona Waktu
                  <input
                    value={brand.timezone}
                    onChange={(e) => setBrand({ ...brand, timezone: e.target.value })}
                    className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-mono font-normal"
                  />
                </label>
              </div>
              <label className="grid gap-1 font-bold">
                Path Logo Emblem (/brand/...)
                <input
                  value={brand.logoUrl}
                  onChange={(e) => setBrand({ ...brand, logoUrl: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-mono font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Path Logo Lengkap (/brand/...)
                <input
                  value={brand.logoFullUrl}
                  onChange={(e) => setBrand({ ...brand, logoFullUrl: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-mono font-normal"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => saveGroup("brand", brand, { label: "Identitas Brand" })}
              className="min-h-[40px] rounded-xl bg-[var(--navy)] px-5 font-bold text-white"
            >
              Simpan Identitas Brand
            </button>
          </div>
        )}

        {/* 2. CONTACT & DPO */}
        {activeTab === "contact" && (
          <div className="rti-card space-y-4 p-5 text-xs">
            <div>
              <h2 className="font-sans text-base font-bold">Kontak Resmi, WhatsApp, Alamat &amp; DPO (Zero Hardcode)</h2>
              <p className="mt-0.5 text-[var(--text-secondary)]">
                Seluruh tombol WhatsApp, footer NAP SEO lokal, halaman Kontak, dan kontak DPO pada Kebijakan Privasi membaca parameter ini.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1 font-bold">
                Telepon Konsultasi (Tampil)
                <input
                  type="tel"
                  value={contact.consultationPhoneDisplay}
                  onChange={(e) => setContact({ ...contact, consultationPhoneDisplay: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Nomor WhatsApp (Format 62...)
                <input
                  type="tel"
                  value={contact.whatsappNumber}
                  onChange={(e) => setContact({ ...contact, whatsappNumber: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-mono font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Tampilan Tautan WhatsApp
                <input
                  value={contact.whatsappDisplay}
                  onChange={(e) => setContact({ ...contact, whatsappDisplay: e.target.value })}
                  placeholder="wa.me/6287883336017"
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-mono font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Email Resmi Konsultasi
                <input
                  type="email"
                  value={contact.email}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold sm:col-span-2">
                Alamat Kantor Lengkap
                <textarea
                  rows={2}
                  value={contact.address}
                  onChange={(e) => setContact({ ...contact, address: e.target.value })}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Jam Operasional
                <input
                  value={contact.operatingHours}
                  onChange={(e) => setContact({ ...contact, operatingHours: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                URL Embed Peta (HTTPS, Opsional)
                <input
                  type="url"
                  value={contact.mapEmbedUrl}
                  onChange={(e) => setContact({ ...contact, mapEmbedUrl: e.target.value })}
                  placeholder="https://..."
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Nama Pejabat Pelindungan Data Pribadi (DPO)
                <input
                  value={contact.dpoName}
                  onChange={(e) => setContact({ ...contact, dpoName: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Email Resmi DPO (UU PDP)
                <input
                  type="email"
                  value={contact.dpoEmail}
                  onChange={(e) => setContact({ ...contact, dpoEmail: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => saveGroup("contact", contact, { label: "Kontak & DPO" })}
              className="min-h-[40px] rounded-xl bg-[var(--navy)] px-5 font-bold text-white"
            >
              Simpan Kontak &amp; DPO
            </button>
          </div>
        )}

        {/* 3. THEME TOKENS (ALL 11) */}
        {activeTab === "theme" && (
          <div className="rti-card space-y-5 p-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-sans text-base font-bold">11 Token Warna Desain &amp; Level Kompetensi</h2>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  Perubahan token warna langsung diterapkan sebagai CSS variables global di seluruh website.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTheme({ ...DEFAULT_RTI_THEME })}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset ke Default RTI
              </button>
            </div>

            {(["Utama", "Level Kompetensi"] as const).map((groupName) => (
              <div key={groupName}>
                <p className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[var(--royal)]">
                  Palet {groupName}
                </p>
                <div className="mt-2.5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {THEME_FIELDS.filter((f) => f.group === groupName).map((field) => (
                    <div key={field.key}>
                      <label htmlFor={`theme-${field.key}`} className="block font-bold">
                        {field.label}
                      </label>
                      <div className="mt-1 flex items-center gap-2">
                        <input
                          type="color"
                          aria-label={`Pilih warna ${field.label}`}
                          value={/^#[0-9a-f]{6}$/i.test(theme[field.key]) ? theme[field.key] : DEFAULT_RTI_THEME[field.key]}
                          onChange={(e) => setTheme({ ...theme, [field.key]: e.target.value })}
                          className="h-10 w-12 rounded-lg border"
                        />
                        <input
                          id={`theme-${field.key}`}
                          value={theme[field.key]}
                          onChange={(e) => setTheme({ ...theme, [field.key]: e.target.value })}
                          className="min-h-[40px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 font-mono"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => saveGroup("theme", theme, { label: "Tema Warna" })}
              className="min-h-[40px] rounded-xl bg-[var(--navy)] px-5 font-bold text-white"
            >
              Simpan Semua Token Warna
            </button>
          </div>
        )}

        {/* 4. PRICING PARAMETERS */}
        {activeTab === "pricing" && (
          <div className="rti-card space-y-4 p-5 text-xs">
            <div>
              <h2 className="font-sans text-base font-bold">Parameter Harga, Privasi Rate Card, PPN &amp; Kredit</h2>
              <p className="mt-0.5 text-[var(--text-secondary)]">
                Menyelaraskan mode visibilitas harga, persentase kisaran, tarif PPN (tersinkron ke PricingRule TAX), serta dasar perhitungan Learning Credit.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1 font-bold sm:col-span-2">
                Kebijakan Keterbukaan Harga di Website Publik
                <select
                  value={pricing.visibilityMode}
                  onChange={(e) =>
                    setPricing({
                      ...pricing,
                      visibilityMode: e.target.value as SiteSettings["pricing"]["visibilityMode"],
                    })
                  }
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-semibold"
                >
                  <option value="RANGE">RANGE — Kisaran Harga (Nominal pasti tetap terkunci)</option>
                  <option value="GATED">GATED — Terkunci / Lead Gate (Tampil setelah isi profil institusi)</option>
                  <option value="REQUEST_ONLY">REQUEST_ONLY — Tertutup Penuh (Hanya via Penawaran Resmi / WA)</option>
                  <option value="PUBLIC">PUBLIC — Terbuka Penuh (Nominal tampil langsung di katalog)</option>
                </select>
              </label>

              <label className="grid gap-1 font-bold">
                Band Bawah Kisaran (%, Mode RANGE)
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  value={Number.isFinite(pricing.rangeLowPercent) ? pricing.rangeLowPercent : ""}
                  onChange={(e) => setPricing({ ...pricing, rangeLowPercent: e.target.valueAsNumber })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Band Atas Kisaran (%, Mode RANGE)
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  value={Number.isFinite(pricing.rangeHighPercent) ? pricing.rangeHighPercent : ""}
                  onChange={(e) => setPricing({ ...pricing, rangeHighPercent: e.target.valueAsNumber })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                PPN (%)
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  value={Number.isFinite(pricing.vatPercent) ? pricing.vatPercent : ""}
                  onChange={(e) => setPricing({ ...pricing, vatPercent: e.target.valueAsNumber })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Masa Berlaku Penawaran (Hari Kalender)
                <input
                  type="number"
                  min={1}
                  max={3650}
                  value={Number.isFinite(pricing.quoteValidDays) ? pricing.quoteValidDays : ""}
                  onChange={(e) => setPricing({ ...pricing, quoteValidDays: e.target.valueAsNumber })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Prefix Nomor Penawaran (Quote Prefix)
                <input
                  value={pricing.quoteNumberPrefix}
                  onChange={(e) => setPricing({ ...pricing, quoteNumberPrefix: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-mono font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Ambang Persetujuan Diskon (%)
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  value={Number.isFinite(pricing.discountApprovalThresholdPercent) ? pricing.discountApprovalThresholdPercent : ""}
                  onChange={(e) =>
                    setPricing({ ...pricing, discountApprovalThresholdPercent: e.target.valueAsNumber })
                  }
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold sm:col-span-2">
                Harga Dasar 1 Learning Credit (Baseline Class Price, Rp)
                <input
                  type="number"
                  min={0}
                  step={50000}
                  value={Number.isFinite(pricing.baselineClassPrice) ? pricing.baselineClassPrice : ""}
                  onChange={(e) => setPricing({ ...pricing, baselineClassPrice: e.target.valueAsNumber })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-mono font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold sm:col-span-2">
                Teks Disclaimer Harga (Wilayah, Scope &amp; PPN)
                <textarea
                  rows={3}
                  value={pricing.disclaimerText}
                  onChange={(e) => setPricing({ ...pricing, disclaimerText: e.target.value })}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 font-normal"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => saveGroup("pricing", pricing, { label: "Parameter Harga" })}
              className="min-h-[40px] rounded-xl bg-[var(--navy)] px-5 font-bold text-white"
            >
              Simpan Parameter Harga
            </button>
          </div>
        )}

        {/* 5. PROMO BANNER */}
        {activeTab === "promoBanner" && (
          <div className="rti-card space-y-4 p-5 text-xs">
            <h2 className="font-sans text-base font-bold">Banner Pengumuman Katalog Beranda</h2>
            <label className="flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={promo.active}
                onChange={(e) => setPromo({ ...promo, active: e.target.checked })}
                className="h-4 w-4 accent-[var(--teal)]"
              />
              Aktifkan Banner Pengumuman di Situs Publik
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1 font-bold sm:col-span-2">
                Teks Banner (Bahasa Indonesia)
                <textarea
                  rows={2}
                  value={promo.textId}
                  onChange={(e) => setPromo({ ...promo, textId: e.target.value })}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold sm:col-span-2">
                Teks Banner (English)
                <textarea
                  rows={2}
                  value={promo.textEn}
                  onChange={(e) => setPromo({ ...promo, textEn: e.target.value })}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Label Tombol CTA
                <input
                  value={promo.ctaLabelId}
                  onChange={(e) => setPromo({ ...promo, ctaLabelId: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Tautan Tujuan CTA (Jalur Lokal, misal /harga)
                <input
                  value={promo.ctaHref}
                  onChange={(e) => setPromo({ ...promo, ctaHref: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-mono font-normal"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => saveGroup("promoBanner", promo, { label: "Banner Pengumuman" })}
              className="min-h-[40px] rounded-xl bg-[var(--navy)] px-5 font-bold text-white"
            >
              Simpan Banner
            </button>
          </div>
        )}

        {/* 6. UU PDP PRIVACY */}
        {activeTab === "pdp" && (
          <div className="rti-card space-y-4 p-5 text-xs">
            <div>
              <h2 className="font-sans text-base font-bold">Parameter Privasi &amp; Kepatuhan UU PDP (UU No. 27/2022)</h2>
              <p className="mt-0.5 text-[var(--text-secondary)]">
                Mengubah versi kebijakan akan meminta pengunjung menyetujui ulang preferensi cookie &amp; analitik secara transparan.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1 font-bold">
                Versi Kebijakan Privasi
                <input
                  value={pdp.policyVersion}
                  onChange={(e) => setPdp({ ...pdp, policyVersion: e.target.value })}
                  placeholder="2027.1"
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-mono font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Masa Retensi Data Default (Hari)
                <input
                  type="number"
                  min={1}
                  max={3650}
                  value={Number.isFinite(pdp.dataRetentionDays) ? pdp.dataRetentionDays : ""}
                  onChange={(e) => setPdp({ ...pdp, dataRetentionDays: e.target.valueAsNumber })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold sm:col-span-2">
                Teks Banner Persetujuan Cookie (Indonesia)
                <textarea
                  rows={2}
                  value={pdp.consentBannerTextId}
                  onChange={(e) => setPdp({ ...pdp, consentBannerTextId: e.target.value })}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold sm:col-span-2">
                Teks Banner Persetujuan Cookie (English)
                <textarea
                  rows={2}
                  value={pdp.consentBannerTextEn}
                  onChange={(e) => setPdp({ ...pdp, consentBannerTextEn: e.target.value })}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 font-normal"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => saveGroup("pdp", pdp, { label: "Privasi UU PDP" })}
              className="min-h-[40px] rounded-xl bg-[var(--navy)] px-5 font-bold text-white"
            >
              Simpan Parameter Privasi
            </button>
          </div>
        )}

        {/* 7. SYSTEM & SLA */}
        {activeTab === "system" && (
          <div className="rti-card space-y-4 p-5 text-xs">
            <div>
              <h2 className="font-sans text-base font-bold">Operasional Sistem, Pengindeksan &amp; SLA Lead</h2>
              <p className="mt-0.5 text-[var(--text-secondary)]">
                Kontrol mode pemeliharaan (menahan pengindeksan Google/sitemap), SLA respons konsultasi, dan ambang eskalasi prospek bernilai besar.
              </p>
            </div>
            <label className="flex items-start gap-2.5 rounded-xl border border-[var(--gold)]/40 bg-[var(--gold)]/10 p-4">
              <input
                type="checkbox"
                checked={system.maintenanceMode}
                onChange={(e) => setSystem({ ...system, maintenanceMode: e.target.checked })}
                className="mt-0.5 h-4 w-4 accent-[var(--navy)]"
              />
              <span>
                <strong className="block text-[var(--text-primary)]">
                  Mode Pemeliharaan (Tahan Pengindeksan Mesin Pencari)
                </strong>
                <span className="text-[var(--text-secondary)]">
                  Bila aktif, robots.txt dan meta robots akan menyetel noindex serta mengosongkan sitemap.xml sampai dinonaktifkan kembali.
                </span>
              </span>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1 font-bold">
                Target internal respons prospek (menit, jam kerja). Tidak ditampilkan di situs
                <input
                  type="number"
                  min={1}
                  max={1440}
                  value={Number.isFinite(system.leadSlaMinutes) ? system.leadSlaMinutes : ""}
                  onChange={(e) => setSystem({ ...system, leadSlaMinutes: e.target.valueAsNumber })}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold">
                Ambang Nilai Eskalasi Konsultan Senior (Rp)
                <input
                  type="number"
                  min={0}
                  step={1000000}
                  value={Number.isFinite(system.chatbotHandoffThresholdIdr) ? system.chatbotHandoffThresholdIdr : ""}
                  onChange={(e) =>
                    setSystem({ ...system, chatbotHandoffThresholdIdr: e.target.valueAsNumber })
                  }
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-mono font-normal"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => saveGroup("system", system, { label: "Sistem & SLA" })}
              className="min-h-[40px] rounded-xl bg-[var(--navy)] px-5 font-bold text-white"
            >
              Simpan Parameter Sistem
            </button>
          </div>
        )}

        {/* 8. HEADER NAVIGATION MENU */}
        {activeTab === "headerMenu" && (
          <div className="rti-card space-y-4 p-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-sans text-base font-bold">Manajemen Menu Navigasi Header</h2>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  Atur daftar tautan navigasi (jalur lokal unik, misal <code>/program</code>, <code>/hrd-planner</code>, <code>/insight</code>).
                </p>
              </div>
              <button
                type="button"
                onClick={addMenuItem}
                disabled={headerMenu.length >= 24}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--royal)] px-3 font-bold text-[var(--royal)] disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah Tautan
              </button>
            </div>

            <div className="space-y-2.5">
              {headerMenu.map((item, idx) => (
                <div
                  key={idx}
                  className="grid items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 sm:grid-cols-12"
                >
                  <input
                    aria-label={`Label Indonesia item ${idx + 1}`}
                    value={item.labelId}
                    onChange={(e) => updateMenuItem(idx, { labelId: e.target.value })}
                    placeholder="Label (ID)"
                    className="min-h-[36px] rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5 sm:col-span-3"
                  />
                  <input
                    aria-label={`Label Inggris item ${idx + 1}`}
                    value={item.labelEn}
                    onChange={(e) => updateMenuItem(idx, { labelEn: e.target.value })}
                    placeholder="Label (EN)"
                    className="min-h-[36px] rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5 sm:col-span-3"
                  />
                  <input
                    aria-label={`Tautan item ${idx + 1}`}
                    value={item.href}
                    onChange={(e) => updateMenuItem(idx, { href: e.target.value })}
                    placeholder="/jalur-halaman"
                    className="min-h-[36px] rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5 font-mono sm:col-span-4"
                  />
                  <div className="flex items-center justify-end gap-1 sm:col-span-2">
                    <button
                      type="button"
                      onClick={() => moveMenuItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Naikkan urutan"
                      className="rounded-lg border border-[var(--border-subtle)] p-1.5 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveMenuItem(idx, 1)}
                      disabled={idx === headerMenu.length - 1}
                      aria-label="Turunkan urutan"
                      className="rounded-lg border border-[var(--border-subtle)] p-1.5 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeMenuItem(idx)}
                      aria-label="Hapus item menu"
                      className="rounded-lg border border-red-300 p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                saveGroup("brand", {}, {
                  headerMenu: headerMenu.map(({ labelId, labelEn, href, badge }) => ({
                    labelId,
                    labelEn,
                    href,
                    ...(badge?.trim() ? { badge: badge.trim() } : {}),
                  })),
                  label: "Menu Navigasi Header",
                })
              }
              className="min-h-[40px] rounded-xl bg-[var(--navy)] px-5 font-bold text-white"
            >
              Simpan Menu Header
            </button>
          </div>
        )}
      </fieldset>
    </div>
  );
}
