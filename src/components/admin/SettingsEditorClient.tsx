"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import type { SiteSettings } from "@/lib/cms/settings";

export function SettingsEditorClient({ initialSettings }: { initialSettings: SiteSettings }) {
  const router = useRouter();
  const [contact, setContact] = useState(initialSettings.contact);
  const [theme, setTheme] = useState(initialSettings.theme);
  const [pricing, setPricing] = useState(initialSettings.pricing);
  const [promo, setPromo] = useState(initialSettings.promoBanner);
  const [feedback, setFeedback] = useState<{ success: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function saveGroup(key: "contact" | "theme" | "pricing" | "promoBanner", value: object) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ success: false, text: data.error || "Gagal menyimpan pengaturan." });
        return;
      }
      const saved = data.setting?.valueJson;
      if (saved) {
        switch (key) {
          case "contact": setContact((current) => ({ ...current, ...saved })); break;
          case "theme": setTheme((current) => ({ ...current, ...saved })); break;
          case "pricing": setPricing((current) => ({ ...current, ...saved })); break;
          case "promoBanner": setPromo((current) => ({ ...current, ...saved })); break;
        }
      }
      setFeedback({ success: true, text: `Parameter "${key}" berhasil diperbarui dan langsung berlaku di seluruh situs!` });
      if (key === "theme") router.refresh();
    } catch {
      setFeedback({ success: false, text: "Koneksi terputus. Coba simpan kembali." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div role={feedback.success ? "status" : "alert"} className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold ${feedback.success ? "border-[var(--teal)]/40 bg-[var(--teal)]/10" : "border-red-500/40 bg-red-500/10"}`}>
          {feedback.success && <CheckCircle2 className="h-4 w-4 text-[var(--teal)]" />}
          {feedback.text}
        </div>
      )}

      <fieldset disabled={saving} className="min-w-0 space-y-6">
      {/* Kontak & WhatsApp */}
      <div className="rti-card p-5">
        <h2 className="font-sans text-base font-bold">Kontak Resmi &amp; WhatsApp (Zero Hardcode)</h2>
        <div className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
          <div>
            <label htmlFor="contact-phone" className="block font-bold">Telepon Konsultasi (Tampil)</label>
            <input
              id="contact-phone"
              type="tel"
              value={contact.consultationPhoneDisplay}
              onChange={(e) => setContact({ ...contact, consultationPhoneDisplay: e.target.value })}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
            />
          </div>
          <div>
            <label htmlFor="contact-whatsapp" className="block font-bold">Nomor WhatsApp (Format 62...)</label>
            <input
              id="contact-whatsapp"
              type="tel"
              value={contact.whatsappNumber}
              onChange={(e) => setContact({ ...contact, whatsappNumber: e.target.value })}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block font-bold">Email Resmi</label>
            <input
              id="contact-email"
              type="email"
              value={contact.email}
              onChange={(e) => setContact({ ...contact, email: e.target.value })}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
            />
          </div>
          <div>
            <label htmlFor="contact-hours" className="block font-bold">Jam Operasional</label>
            <input
              id="contact-hours"
              value={contact.operatingHours}
              onChange={(e) => setContact({ ...contact, operatingHours: e.target.value })}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
            />
          </div>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => saveGroup("contact", {
            consultationPhoneDisplay: contact.consultationPhoneDisplay,
            whatsappNumber: contact.whatsappNumber,
            email: contact.email,
            operatingHours: contact.operatingHours,
          })}
          className="mt-4 min-h-[40px] rounded-xl bg-[var(--navy)] px-5 text-xs font-bold text-white"
        >
          Simpan Kontak
        </button>
      </div>

      {/* Theme Tokens */}
      <div className="rti-card p-5">
        <h2 className="font-sans text-base font-bold">Token Warna Desain</h2>
        <div className="mt-4 grid gap-4 text-xs sm:grid-cols-4">
          {(["navy", "royal", "gold", "teal"] as const).map((k) => (
            <div key={k}>
              <label htmlFor={`theme-${k}`} className="block font-bold uppercase">--{k}</label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="color"
                  aria-label={`Pilih warna ${k}`}
                  value={/^#[0-9a-f]{6}$/i.test(theme[k]) ? theme[k] : initialSettings.theme[k]}
                  onChange={(e) => setTheme({ ...theme, [k]: e.target.value })}
                  className="h-10 w-12 rounded-lg border"
                />
                <input
                  id={`theme-${k}`}
                  value={theme[k]}
                  onChange={(e) => setTheme({ ...theme, [k]: e.target.value })}
                  className="min-h-[40px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-2 font-mono"
                />
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => saveGroup("theme", { navy: theme.navy, royal: theme.royal, gold: theme.gold, teal: theme.teal })}
          className="mt-4 min-h-[40px] rounded-xl bg-[var(--navy)] px-5 text-xs font-bold text-white"
        >
          Simpan Tema Warna
        </button>
      </div>

      {/* Pricing & Promo Banner */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rti-card p-5 text-xs">
          <h2 className="font-sans text-base font-bold">Parameter Harga, Privasi Rate Card &amp; PPN</h2>
          <div className="mt-4 space-y-3">
            <div>
              <label htmlFor="pricing-visibility" className="block font-bold">Kebijakan Keterbukaan Harga di Website</label>
              <select
                id="pricing-visibility"
                value={pricing.visibilityMode}
                onChange={(e) =>
                  setPricing({
                    ...pricing,
                    visibilityMode: e.target.value as SiteSettings["pricing"]["visibilityMode"],
                  })
                }
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-semibold"
              >
                <option value="RANGE">Kisaran Harga (Nominal pasti tetap terkunci)</option>
                <option value="GATED">
                  Terkunci / Lead Gate (Tampil setelah calon klien isi profil institusi)
                </option>
                <option value="REQUEST_ONLY">
                  Tertutup Penuh (Hanya via Penawaran Resmi / WhatsApp)
                </option>
                <option value="PUBLIC">
                  Terbuka Penuh (Nominal tampil langsung di katalog)
                </option>
              </select>
            </div>
            <div>
              <label htmlFor="pricing-disclaimer" className="block font-bold">Teks Disclaimer Harga</label>
              <input
                id="pricing-disclaimer"
                value={pricing.disclaimerText}
                onChange={(e) => setPricing({ ...pricing, disclaimerText: e.target.value })}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pricing-vat" className="block font-bold">PPN (%)</label>
                <input
                  id="pricing-vat"
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  value={Number.isFinite(pricing.vatPercent) ? pricing.vatPercent : ""}
                  onChange={(e) => setPricing({ ...pricing, vatPercent: e.target.valueAsNumber })}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                />
              </div>
              <div>
                <label htmlFor="pricing-validity" className="block font-bold">Masa Berlaku Penawaran (Hari)</label>
                <input
                  id="pricing-validity"
                  type="number"
                  min={1}
                  value={Number.isFinite(pricing.quoteValidDays) ? pricing.quoteValidDays : ""}
                  onChange={(e) => setPricing({ ...pricing, quoteValidDays: e.target.valueAsNumber })}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                />
              </div>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveGroup("pricing", {
                visibilityMode: pricing.visibilityMode,
                vatPercent: pricing.vatPercent,
                disclaimerText: pricing.disclaimerText,
                quoteValidDays: pricing.quoteValidDays,
              })}
              className="min-h-[40px] rounded-xl bg-[var(--navy)] px-5 font-bold text-white"
            >
              Simpan Parameter Harga
            </button>
          </div>
        </div>

        <div className="rti-card p-5 text-xs">
          <h2 className="font-sans text-base font-bold">Banner Pengumuman Beranda</h2>
          <div className="mt-4 space-y-3">
            <label className="flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={promo.active}
                onChange={(e) => setPromo({ ...promo, active: e.target.checked })}
                className="h-4 w-4 accent-[var(--teal)]"
              />
              Tampilkan Pemberitahuan Katalog di Beranda
            </label>
            <textarea
              aria-label="Teks Banner (Bahasa Indonesia)"
              rows={2}
              value={promo.textId}
              onChange={(e) => setPromo({ ...promo, textId: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
            />
            <button
              type="button"
              disabled={saving}
              onClick={() => saveGroup("promoBanner", { active: promo.active, textId: promo.textId })}
              className="min-h-[40px] rounded-xl bg-[var(--navy)] px-5 font-bold text-white"
            >
              Simpan Banner
            </button>
          </div>
        </div>
      </div>
      </fieldset>
    </div>
  );
}
