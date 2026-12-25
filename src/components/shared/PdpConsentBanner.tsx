"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { preferencesChanged, readBrowserPreferences, storeBrowserPreferences } from "@/lib/analytics/browser-preferences";

const preferencesEvent = "rti-open-privacy-preferences";

function savedPolicy() {
  return readBrowserPreferences()?.policyVersion ?? null;
}

function subscribeToPolicy(onChange: () => void) {
  window.addEventListener(preferencesChanged, onChange);
  window.addEventListener("storage", onChange);
  window.addEventListener("focus", onChange);
  return () => {
    window.removeEventListener(preferencesChanged, onChange);
    window.removeEventListener("storage", onChange);
    window.removeEventListener("focus", onChange);
  };
}

export function PrivacyPreferencesButton() {
  return (
    <button
      type="button"
      className="mt-2 font-semibold text-[var(--royal)] underline"
      onClick={() => window.dispatchEvent(new Event(preferencesEvent))}
    >
      Atur preferensi cookie
    </button>
  );
}

export function PdpConsentBanner({ currentPolicyVersion }: { currentPolicyVersion: string }) {
  const { locale } = useApp();
  const isEn = locale === "en";
  const policyVersion = useSyncExternalStore(subscribeToPolicy, savedPolicy, () => undefined);
  const [savedHere, setSavedHere] = useState<string | null>(null);
  const [openedExplicitly, setOpenedExplicitly] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  // Optional categories start off; the visitor opts in explicitly.
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    function openPreferences() {
      const prefs = readBrowserPreferences();
      const matches = prefs?.policyVersion === currentPolicyVersion;
      setAnalytics(matches && prefs.analytics);
      setMarketing(matches && prefs.marketing);
      setOpenedExplicitly(true);
      setCustomizeOpen(true);
    }
    window.addEventListener(preferencesEvent, openPreferences);
    return () => window.removeEventListener(preferencesEvent, openPreferences);
  }, [currentPolicyVersion]);
  const visible = openedExplicitly || (
    policyVersion !== undefined && policyVersion !== currentPolicyVersion && savedHere !== currentPolicyVersion
  );

  async function saveConsent(prefs: { analytics: boolean; marketing: boolean }) {
    setSaving(true);
    setSaveError(false);
    try {
      const response = await fetch("/api/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categories: {
            essential: true,
            analytics: prefs.analytics,
            marketing: prefs.marketing,
            whatsapp: false,
            aiChat: false,
          },
        }),
      });
      if (!response.ok) throw new Error("Consent request failed");
      const saved = await response.json() as { policyVersion: string; expiresAt: string };
      const expiresAt = Date.parse(saved.expiresAt);
      if (typeof saved.policyVersion !== "string" || !Number.isFinite(expiresAt)) throw new Error("Invalid consent response");
      try {
        storeBrowserPreferences({ policyVersion: saved.policyVersion, expiresAt, ...prefs });
      } catch {
        setSavedHere(saved.policyVersion);
      }
      setOpenedExplicitly(false);
      setCustomizeOpen(false);
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  }

  if (!visible) return null;

  return (
    <aside
      aria-label="Persetujuan Privasi Data UU PDP"
      className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-3 z-[80] w-[calc(100%-1.5rem)] max-w-sm rounded-xl border border-[var(--border-strong)] bg-[var(--card-bg)]/98 p-4 shadow-xl shadow-[#0B1F3A]/15 backdrop-blur-md lg:bottom-5 lg:right-5"
    >
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--teal)]/25 bg-[var(--teal)]/10 text-[var(--teal)]">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1 text-xs leading-relaxed">
          <p className="font-bold text-[var(--text-primary)]">
            {isEn ? "Data Privacy (Law No. 27/2022)" : "Privasi Data (UU No. 27/2022)"}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {isEn
              ? "We record cookie preferences in compliance with Indonesia PDP Law. "
              : "Kami mencatat persetujuan cookie sesuai UU PDP. "}
            <Link href="/privasi" className="font-semibold text-[var(--royal)] hover:underline">
              {isEn ? "Privacy Policy" : "Kebijakan Privasi"}
            </Link>
          </p>
        </div>
      </div>

      {customizeOpen && (
        <div className="mt-3 space-y-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Preferensi Granular
            </span>
            <button
              type="button"
              onClick={() => setCustomizeOpen(false)}
              aria-label="Tutup pengaturan preferensi"
              className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <label className="flex items-center gap-2 rounded-xl bg-[var(--surface-muted)] px-3 py-2">
            <input type="checkbox" checked disabled className="h-3.5 w-3.5" />
            <span className="font-semibold text-[var(--text-primary)]">Esensial (Wajib)</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--surface-muted)] px-3 py-2">
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--royal)]"
            />
            <span className="font-semibold text-[var(--text-primary)]">Analitik Performa</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--surface-muted)] px-3 py-2">
            <input
              type="checkbox"
              checked={marketing}
              onChange={(e) => setMarketing(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--royal)]"
            />
            <span className="font-semibold text-[var(--text-primary)]">Pemasaran &amp; Personalisasi</span>
          </label>
        </div>
      )}

      {saveError && (
        <p role="alert" className="mt-3 text-xs font-semibold text-red-700">
          {isEn ? "Your preferences could not be saved. Please try again." : "Preferensi gagal disimpan. Silakan coba lagi."}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5">
        <button
          type="button"
          disabled={saving}
          onClick={() => setCustomizeOpen((v) => !v)}
          className="inline-flex min-h-11 items-center gap-1 whitespace-nowrap rounded-full border border-[var(--border-subtle)] px-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
        >
          <SlidersHorizontal className="h-3 w-3" />
          {isEn ? "Manage" : "Atur"}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => saveConsent({ analytics: false, marketing: false })}
          className="min-h-11 whitespace-nowrap rounded-full border border-[var(--border-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--surface)]"
        >
          {isEn ? "Essential" : "Esensial"}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() =>
            saveConsent(
              customizeOpen ? { analytics, marketing } : { analytics: true, marketing: true }
            )
          }
          className="min-h-11 whitespace-nowrap rounded-full bg-[#0B1F3A] px-3.5 text-xs font-semibold text-white hover:bg-[#1B4B8A]"
        >
          {customizeOpen ? (isEn ? "Save" : "Simpan") : isEn ? "Accept All" : "Setuju Semua"}
        </button>
      </div>
    </aside>
  );
}
