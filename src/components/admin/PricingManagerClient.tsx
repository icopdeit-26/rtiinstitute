"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Percent,
  Play,
  Plus,
  Save,
  Sliders,
  Trash2,
} from "lucide-react";
import { formatIDR } from "@/lib/utils";
import type { ExtraParticipantRuleParams, MultiBatchRuleParams } from "@/lib/pricing/engine";

interface TierRow {
  key: string;
  tierName: string;
  format: string;
  inhousePrice: number;
  publicPrice: number | null;
  rangeLow: number | null;
  rangeHigh: number | null;
  programCount: number;
}

interface PackageRow {
  id: string;
  slug: string;
  name: string;
  credits: number;
  price: number | null;
  rangeLow: number | null;
  rangeHigh: number | null;
  inclusions: string[];
  highlight: boolean;
  isCustom: boolean;
  status: string;
}

interface PricingSimulation {
  tierKey: string;
  tierName: string;
  oldInhousePrice: number;
  newInhousePrice: number;
  oldPublicPrice: number | null;
  newPublicPrice: number | null;
  deltaPercent: number;
  affectedProgramCount: number;
  samplePrograms: Array<{ code: string; titleId: string }>;
  updatedAt: string;
}

type PricingTab = "tiers" | "packages" | "rules";

export function PricingManagerClient({
  initialTiers,
  initialPackages,
  initialMultiBatch,
  initialExtraParticipant,
  canWrite,
  canPublish,
}: {
  initialTiers: TierRow[];
  initialPackages: PackageRow[];
  initialMultiBatch: MultiBatchRuleParams;
  initialExtraParticipant: ExtraParticipantRuleParams;
  canWrite: boolean;
  canPublish: boolean;
}) {
  const [activeTab, setActiveTab] = useState<PricingTab>("tiers");

  // Tab 1: Tier Matrix & Simulation
  const [tiers, setTiers] = useState(initialTiers);
  const [selectedKey, setSelectedKey] = useState(initialTiers[0]?.key ?? "");
  const [newInhouse, setNewInhouse] = useState(String(initialTiers[0]?.inhousePrice ?? ""));
  const [newPublic, setNewPublic] = useState(String(initialTiers[0]?.publicPrice ?? ""));
  const [newRangeLow, setNewRangeLow] = useState(String(initialTiers[0]?.rangeLow ?? ""));
  const [newRangeHigh, setNewRangeHigh] = useState(String(initialTiers[0]?.rangeHigh ?? ""));
  const [simResult, setSimResult] = useState<PricingSimulation | null>(null);
  const [status, setStatus] = useState<{ error: boolean; message: string } | null>(null);
  const [pending, setPending] = useState<"simulation" | "publish" | "range" | "package" | "rules" | null>(null);

  // Tab 2: Partnership Packages
  const [packages, setPackages] = useState(initialPackages);
  const [editingPkgId, setEditingPkgId] = useState<string>(initialPackages[0]?.id ?? "");

  // Tab 3: Multi-Batch & Extra Participant Rules
  const [multiBatch, setMultiBatch] = useState<MultiBatchRuleParams>(initialMultiBatch);
  const [extraParticipant, setExtraParticipant] = useState<ExtraParticipantRuleParams>(initialExtraParticipant);

  const hasChange = simResult !== null && (
    simResult.oldInhousePrice !== simResult.newInhousePrice ||
    simResult.oldPublicPrice !== simResult.newPublicPrice
  );

  const activePackage = packages.find((p) => p.id === editingPkgId) ?? packages[0] ?? null;

  function clearPreview() {
    setSimResult(null);
    setStatus(null);
  }

  function selectTier(key: string) {
    setSelectedKey(key);
    const t = tiers.find((row) => row.key === key);
    if (t) {
      setNewInhouse(String(t.inhousePrice));
      setNewPublic(String(t.publicPrice ?? ""));
      setNewRangeLow(String(t.rangeLow ?? ""));
      setNewRangeHigh(String(t.rangeHigh ?? ""));
    }
    clearPreview();
  }

  async function submitChange(simulateOnly: boolean) {
    if (!selectedKey || pending || (!simulateOnly && (!hasChange || !canPublish))) return;
    setStatus(null);
    const inhousePrice = Number(newInhouse);
    const publicPrice = newPublic === "" ? null : Number(newPublic);
    if (!Number.isFinite(inhousePrice) || inhousePrice <= 0 ||
        (publicPrice !== null && (!Number.isFinite(publicPrice) || publicPrice <= 0))) {
      setStatus({ error: true, message: "Masukkan harga yang lebih besar dari nol." });
      return;
    }

    setPending(simulateOnly ? "simulation" : "publish");
    if (simulateOnly) setSimResult(null);
    try {
      const res = await fetch("/api/admin/pricing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: selectedKey,
          inhousePrice,
          publicPrice,
          simulateOnly,
          expectedUpdatedAt: simulateOnly ? undefined : simResult?.updatedAt,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409) setSimResult(null);
        setStatus({ error: true, message: data.error ?? "Gagal memperbarui tier harga." });
        return;
      }
      if (simulateOnly) {
        setSimResult(data.simulation);
      } else {
        setTiers((prev) => prev.map((tier) =>
          tier.key === selectedKey ? { ...tier, inhousePrice, publicPrice } : tier
        ));
        setSimResult(null);
        setStatus({
          error: false,
          message: `Tier ${selectedKey} berhasil dipublikasikan. ${data.affectedPrograms} program mewarisi perubahan harga.`,
        });
      }
    } catch {
      setStatus({ error: true, message: "Gagal memproses harga. Muat ulang dan periksa tier sebelum mencoba lagi." });
      setSimResult(null);
    } finally {
      setPending(null);
    }
  }

  async function saveTierRange() {
    if (!selectedKey || !canPublish || pending) return;
    setStatus(null);
    const rangeLow = newRangeLow.trim() === "" ? null : Number(newRangeLow);
    const rangeHigh = newRangeHigh.trim() === "" ? null : Number(newRangeHigh);
    if ((rangeLow !== null && (!Number.isFinite(rangeLow) || rangeLow <= 0)) ||
        (rangeHigh !== null && (!Number.isFinite(rangeHigh) || rangeHigh <= 0))) {
      setStatus({ error: true, message: "Nilai kisaran harga harus lebih besar dari nol atau dikosongkan." });
      return;
    }
    if (rangeLow !== null && rangeHigh !== null && rangeLow > rangeHigh) {
      setStatus({ error: true, message: "Kisaran atas harus lebih besar atau sama dengan kisaran bawah." });
      return;
    }
    setPending("range");
    try {
      const res = await fetch("/api/admin/pricing/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "TIER_RANGE", key: selectedKey, rangeLow, rangeHigh }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ error: true, message: data.error ?? "Gagal memperbarui kisaran harga tier." });
        return;
      }
      setTiers((prev) => prev.map((t) =>
        t.key === selectedKey ? { ...t, rangeLow, rangeHigh } : t
      ));
      setStatus({
        error: false,
        message: `Kisaran harga tampilan publik untuk tier ${selectedKey} berhasil diperbarui.`,
      });
    } catch {
      setStatus({ error: true, message: "Koneksi terputus saat menyimpan kisaran tier." });
    } finally {
      setPending(null);
    }
  }

  function updateLocalPackage(id: string, patch: Partial<PackageRow>) {
    setPackages((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  async function savePackage(pkg: PackageRow) {
    if (!canPublish || pending) return;
    setStatus(null);
    setPending("package");
    try {
      const res = await fetch("/api/admin/pricing/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "PACKAGE",
          id: pkg.id,
          name: pkg.name,
          credits: pkg.credits,
          price: pkg.isCustom ? null : pkg.price,
          rangeLow: pkg.rangeLow,
          rangeHigh: pkg.rangeHigh,
          inclusions: pkg.inclusions.map((line) => line.trim()).filter(Boolean),
          highlight: pkg.highlight,
          isCustom: pkg.isCustom,
          status: pkg.status,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ error: true, message: data.error ?? "Gagal menyimpan paket kemitraan." });
        return;
      }
      setStatus({ error: false, message: `Paket "${pkg.name}" berhasil disimpan dan langsung aktif di halaman Harga.` });
    } catch {
      setStatus({ error: true, message: "Koneksi terputus saat menyimpan paket kemitraan." });
    } finally {
      setPending(null);
    }
  }

  async function saveMultiBatchRules() {
    if (!canPublish || pending) return;
    setStatus(null);
    setPending("rules");
    try {
      const res = await fetch("/api/admin/pricing/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "MULTI_BATCH",
          tiers: multiBatch.tiers,
          partnershipThresholdClasses: multiBatch.partnershipThresholdClasses,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ error: true, message: data.error ?? "Gagal menyimpan aturan diskon multi-batch." });
        return;
      }
      setStatus({ error: false, message: "Aturan diskon multi-batch berhasil diperbarui untuk seluruh kalkulator & RFQ." });
    } catch {
      setStatus({ error: true, message: "Koneksi terputus saat menyimpan aturan multi-batch." });
    } finally {
      setPending(null);
    }
  }

  async function saveExtraParticipantRule() {
    if (!canPublish || pending) return;
    setStatus(null);
    setPending("rules");
    try {
      const res = await fetch("/api/admin/pricing/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "EXTRA_PARTICIPANT",
          standardCapacity: extraParticipant.standardCapacity,
          extraPercentOfPublic: extraParticipant.extraPercentOfPublic,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ error: true, message: data.error ?? "Gagal menyimpan aturan kapasitas peserta." });
        return;
      }
      setStatus({ error: false, message: "Aturan kapasitas standar & biaya peserta tambahan berhasil disimpan." });
    } catch {
      setStatus({ error: true, message: "Koneksi terputus saat menyimpan aturan kapasitas." });
    } finally {
      setPending(null);
    }
  }

  const tabs: Array<{ id: PricingTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "tiers", label: "Tier Harga & Simulasi", icon: Sliders },
    { id: "packages", label: "Paket Annual Partnership", icon: Award },
    { id: "rules", label: "Aturan Diskon & Kapasitas", icon: Percent },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setStatus(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                isActive
                  ? "bg-[var(--navy)] text-white shadow-xs"
                  : "border border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {status && (
        <div
          role={status.error ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold ${
            status.error ? "border-red-500/40 bg-red-500/10" : "border-[var(--teal)]/40 bg-[var(--teal)]/10"
          }`}
        >
          {status.error ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4 text-[var(--teal)]" />}
          {status.message}
        </div>
      )}

      {/* TAB 1: TIER MATRIX & SIMULATION */}
      {activeTab === "tiers" && (
        <div className="space-y-6">
          {canWrite && tiers.length > 0 && (
            <div className="rti-card p-5 space-y-5">
              <div>
                <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
                  Editor Tier &amp; Simulasi Dampak Perubahan Harga
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Jalankan simulasi untuk melihat dampak perubahan sebelum memublikasikan harga.
                </p>

                <div className="mt-4 grid gap-4 md:grid-cols-4">
                  <div>
                    <label htmlFor="pricing-tier" className="block text-xs font-bold">Pilih Tier</label>
                    <select
                      id="pricing-tier"
                      value={selectedKey}
                      onChange={(e) => selectTier(e.target.value)}
                      disabled={pending !== null}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs font-semibold"
                    >
                      {tiers.map((t) => (
                        <option key={t.key} value={t.key}>
                          {t.key} — {t.tierName} ({t.programCount} prog)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="pricing-inhouse" className="block text-xs font-bold">Harga In-House Baru (Rp)</label>
                    <input
                      id="pricing-inhouse"
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={newInhouse}
                      disabled={pending !== null}
                      onChange={(e) => { setNewInhouse(e.target.value); clearPreview(); }}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="pricing-public" className="block text-xs font-bold">Harga Publik / Org (Rp)</label>
                    <input
                      id="pricing-public"
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={newPublic}
                      disabled={pending !== null}
                      onChange={(e) => { setNewPublic(e.target.value); clearPreview(); }}
                      placeholder="Kosongkan jika khusus in-house"
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                    />
                  </div>
                  <div className="flex items-end gap-2">
                    <button
                      type="button"
                      onClick={() => submitChange(true)}
                      disabled={pending !== null}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1 rounded-xl border border-[var(--royal)] text-xs font-bold text-[var(--royal)] disabled:opacity-50"
                    >
                      <Play className="h-3.5 w-3.5" /> {pending === "simulation" ? "Menghitung…" : "Simulasi"}
                    </button>
                    {canPublish && (
                      <button
                        type="button"
                        onClick={() => submitChange(false)}
                        disabled={pending !== null || !hasChange}
                        className="min-h-[42px] flex-1 rounded-xl bg-[var(--navy)] text-xs font-bold text-white disabled:opacity-50"
                      >
                        {pending === "publish" ? "Mempublikasikan…" : "Publish"}
                      </button>
                    )}
                  </div>
                </div>

                {simResult && (
                  <div className="mt-4 rounded-xl border border-[var(--gold)] bg-[var(--gold)]/12 p-4 text-xs">
                    <p className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
                      <AlertTriangle className="h-4 w-4 text-[var(--navy)] dark:text-[var(--gold)]" />
                      Hasil Simulasi Dampak Tier {simResult.tierKey} ({simResult.tierName})
                    </p>
                    <p className="mt-1 text-[var(--text-secondary)]">
                      In-House <strong>{formatIDR(simResult.oldInhousePrice)}</strong> →{" "}
                      <strong>{formatIDR(simResult.newInhousePrice)}</strong> ({simResult.deltaPercent > 0 ? "+" : ""}
                      {simResult.deltaPercent}%)
                    </p>
                    <p className="mt-1 text-[var(--text-secondary)]">
                      Publik / Org <strong>{formatOptionalPrice(simResult.oldPublicPrice)}</strong> →{" "}
                      <strong>{formatOptionalPrice(simResult.newPublicPrice)}</strong>
                    </p>
                    <p className="mt-1 text-[var(--text-secondary)]">
                      {hasChange
                        ? `${simResult.affectedProgramCount} program mewarisi perubahan pada komponen harga tier ini.`
                        : "Tidak ada perubahan harga."}
                    </p>
                    {simResult.samplePrograms.length > 0 && (
                      <p className="mt-1 text-[var(--text-secondary)]">
                        Contoh program {simResult.samplePrograms.map(({ code }) => code).join(", ")}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {canPublish && (
                <div className="border-t border-[var(--border-subtle)] pt-4">
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    Kisaran Harga Khusus (Opsional — untuk Mode Tampilan RANGE)
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    Jika dikosongkan, kisaran dihitung otomatis dari persentase ± di menu Parameter &amp; Tema.
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div>
                      <label htmlFor="tier-range-low" className="block text-[11px] font-bold">Kisaran Bawah (Rp)</label>
                      <input
                        id="tier-range-low"
                        type="number"
                        min="0"
                        value={newRangeLow}
                        onChange={(e) => setNewRangeLow(e.target.value)}
                        placeholder="Otomatis"
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label htmlFor="tier-range-high" className="block text-[11px] font-bold">Kisaran Atas (Rp)</label>
                      <input
                        id="tier-range-high"
                        type="number"
                        min="0"
                        value={newRangeHigh}
                        onChange={(e) => setNewRangeHigh(e.target.value)}
                        placeholder="Otomatis"
                        className="mt-1 min-h-[38px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        disabled={pending !== null}
                        onClick={saveTierRange}
                        className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--navy)] bg-[var(--surface)] px-4 text-xs font-bold text-[var(--navy)] hover:bg-[var(--surface-muted)] disabled:opacity-50 dark:border-[var(--gold)] dark:text-[var(--gold)]"
                      >
                        <Save className="h-3.5 w-3.5" />
                        {pending === "range" ? "Menyimpan..." : "Simpan Kisaran Tier"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Matrix Table */}
          <div className="rti-card overflow-x-auto p-5">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                <tr>
                  <th className="py-2 pr-3">Key</th>
                  <th className="py-2 pr-3">Nama Tier</th>
                  <th className="py-2 pr-3">Format</th>
                  <th className="py-2 pr-3 text-right">In-House</th>
                  <th className="py-2 pr-3 text-right">Publik / Org</th>
                  <th className="py-2 pr-3 text-right">Kisaran Manual</th>
                  <th className="py-2 text-right">Program Terhubung</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {tiers.length === 0 && (
                  <tr><td className="py-4 text-[var(--text-secondary)]" colSpan={7}>Belum ada tier harga.</td></tr>
                )}
                {tiers.map((t) => (
                  <tr key={t.key} className={t.key === selectedKey ? "bg-[var(--royal)]/5" : ""}>
                    <td className="py-2.5 pr-3 font-mono font-bold text-[var(--royal)]">
                      <button type="button" onClick={() => selectTier(t.key)} className="hover:underline">
                        {t.key}
                      </button>
                    </td>
                    <td className="py-2.5 pr-3 font-semibold">{t.tierName}</td>
                    <td className="py-2.5 pr-3">{t.format}</td>
                    <td className="py-2.5 pr-3 text-right font-bold">{formatIDR(t.inhousePrice)}</td>
                    <td className="py-2.5 pr-3 text-right">{formatOptionalPrice(t.publicPrice)}</td>
                    <td className="py-2.5 pr-3 text-right text-[11px] text-[var(--text-secondary)]">
                      {t.rangeLow || t.rangeHigh
                        ? `${formatOptionalPrice(t.rangeLow)} – ${formatOptionalPrice(t.rangeHigh)}`
                        : "Otomatis"}
                    </td>
                    <td className="py-2.5 text-right font-semibold">{t.programCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: PARTNERSHIP PACKAGES */}
      {activeTab === "packages" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            {packages.map((pkg) => (
              <button
                key={pkg.id}
                type="button"
                onClick={() => setEditingPkgId(pkg.id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  activePackage?.id === pkg.id
                    ? "border-[var(--royal)] bg-[var(--royal)]/8"
                    : "border-[var(--border-subtle)] bg-[var(--card-bg)] hover:bg-[var(--surface-muted)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text-primary)]">{pkg.name}</span>
                  <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-bold">
                    {pkg.status}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                  {pkg.isCustom ? "Kredit Custom" : `${pkg.credits} Learning Credits`} ·{" "}
                  {pkg.price ? formatIDR(pkg.price, { compact: true }) : "Custom Quote"}
                </p>
              </button>
            ))}
          </div>

          {activePackage && (
            <div className="rti-card p-6 lg:col-span-8">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
                    Edit Paket: {activePackage.name}
                  </h2>
                  <p className="text-[11px] text-[var(--text-secondary)]">Slug: <code>{activePackage.slug}</code></p>
                </div>
                {canPublish && (
                  <button
                    type="button"
                    disabled={pending !== null}
                    onClick={() => savePackage(activePackage)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--navy)] px-4 text-xs font-bold text-white disabled:opacity-50"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {pending === "package" ? "Menyimpan..." : "Simpan Paket"}
                  </button>
                )}
              </div>

              <div className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
                <div>
                  <label className="block font-bold">Nama Paket</label>
                  <input
                    type="text"
                    disabled={!canPublish}
                    value={activePackage.name}
                    onChange={(e) => updateLocalPackage(activePackage.id, { name: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                  />
                </div>
                <div>
                  <label className="block font-bold">Status Publikasi</label>
                  <select
                    disabled={!canPublish}
                    value={activePackage.status}
                    onChange={(e) => updateLocalPackage(activePackage.id, { status: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                    <option value="IN_REVIEW">IN_REVIEW</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold">Jumlah Learning Credits</label>
                  <input
                    type="number"
                    min="0"
                    disabled={!canPublish}
                    value={activePackage.credits}
                    onChange={(e) => updateLocalPackage(activePackage.id, { credits: Number(e.target.value) })}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                  />
                </div>
                <div>
                  <label className="block font-bold">Harga Paket (Rp — kosong jika Custom)</label>
                  <input
                    type="number"
                    min="0"
                    disabled={!canPublish || activePackage.isCustom}
                    value={activePackage.price ?? ""}
                    onChange={(e) =>
                      updateLocalPackage(activePackage.id, {
                        price: e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block font-bold">Kisaran Bawah (Rp — opsional)</label>
                  <input
                    type="number"
                    min="0"
                    disabled={!canPublish}
                    value={activePackage.rangeLow ?? ""}
                    onChange={(e) =>
                      updateLocalPackage(activePackage.id, {
                        rangeLow: e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                  />
                </div>
                <div>
                  <label className="block font-bold">Kisaran Atas (Rp — opsional)</label>
                  <input
                    type="number"
                    min="0"
                    disabled={!canPublish}
                    value={activePackage.rangeHigh ?? ""}
                    onChange={(e) =>
                      updateLocalPackage(activePackage.id, {
                        rangeHigh: e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-wrap gap-5">
                  <label className="inline-flex items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      disabled={!canPublish}
                      checked={activePackage.highlight}
                      onChange={(e) => updateLocalPackage(activePackage.id, { highlight: e.target.checked })}
                    />
                    Tandai sebagai Paket Unggulan (Highlight)
                  </label>
                  <label className="inline-flex items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      disabled={!canPublish}
                      checked={activePackage.isCustom}
                      onChange={(e) => updateLocalPackage(activePackage.id, { isCustom: e.target.checked })}
                    />
                    Paket Custom (Harga berdasarkan permintaan)
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold">Daftar Benefit / Inclusions (1 baris = 1 poin)</label>
                  <textarea
                    rows={6}
                    disabled={!canPublish}
                    value={activePackage.inclusions.join("\n")}
                    onChange={(e) =>
                      updateLocalPackage(activePackage.id, { inclusions: e.target.value.split("\n") })
                    }
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MULTI-BATCH & EXTRA PARTICIPANT RULES */}
      {activeTab === "rules" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rti-card p-6 lg:col-span-7">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
                  Aturan Diskon Multi-Batch In-House
                </h2>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Digunakan otomatis pada Kalkulator Estimasi, RFQ, dan rekomendasi Annual Learning Partnership.
                </p>
              </div>
              {canPublish && (
                <button
                  type="button"
                  disabled={pending !== null}
                  onClick={saveMultiBatchRules}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--navy)] px-4 text-xs font-bold text-white disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  Simpan Diskon
                </button>
              )}
            </div>

            <div className="mt-4 space-y-3 text-xs">
              {multiBatch.tiers.map((tier, idx) => (
                <div key={idx} className="grid grid-cols-12 items-end gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3">
                  <div className="col-span-3">
                    <label className="block text-[11px] font-bold">Min Batch</label>
                    <input
                      type="number"
                      min="1"
                      disabled={!canPublish}
                      value={tier.minBatches}
                      onChange={(e) => {
                        const next = [...multiBatch.tiers];
                        next[idx] = { ...tier, minBatches: Number(e.target.value) };
                        setMultiBatch({ ...multiBatch, tiers: next });
                      }}
                      className="mt-1 min-h-[36px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5"
                    />
                  </div>
                  <div className="col-span-4">
                    <label className="block text-[11px] font-bold">Max Batch (kosong = ∞)</label>
                    <input
                      type="number"
                      min="1"
                      disabled={!canPublish}
                      value={tier.maxBatches ?? ""}
                      placeholder="Tak terbatas"
                      onChange={(e) => {
                        const next = [...multiBatch.tiers];
                        next[idx] = {
                          ...tier,
                          maxBatches: e.target.value === "" ? null : Number(e.target.value),
                        };
                        setMultiBatch({ ...multiBatch, tiers: next });
                      }}
                      className="mt-1 min-h-[36px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5"
                    />
                  </div>
                  <div className="col-span-3">
                    <label className="block text-[11px] font-bold">Diskon (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      step="0.5"
                      disabled={!canPublish}
                      value={tier.discountPercent}
                      onChange={(e) => {
                        const next = [...multiBatch.tiers];
                        next[idx] = { ...tier, discountPercent: Number(e.target.value) };
                        setMultiBatch({ ...multiBatch, tiers: next });
                      }}
                      className="mt-1 min-h-[36px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5"
                    />
                  </div>
                  <div className="col-span-2 flex justify-end">
                    {canPublish && multiBatch.tiers.length > 1 && (
                      <button
                        type="button"
                        aria-label="Hapus tingkat diskon"
                        onClick={() =>
                          setMultiBatch({
                            ...multiBatch,
                            tiers: multiBatch.tiers.filter((_, i) => i !== idx),
                          })
                        }
                        className="rounded-lg p-2 text-red-600 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {canPublish && (
                <button
                  type="button"
                  onClick={() =>
                    setMultiBatch({
                      ...multiBatch,
                      tiers: [...multiBatch.tiers, { minBatches: 12, maxBatches: null, discountPercent: 10 }],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-bold hover:bg-[var(--surface-muted)]"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah Tingkat Diskon
                </button>
              )}

              <div className="border-t border-[var(--border-subtle)] pt-4">
                <label htmlFor="partnership-threshold" className="block font-bold">
                  Ambang Rekomendasi Annual Learning Partnership (Jumlah Kelas)
                </label>
                <input
                  id="partnership-threshold"
                  type="number"
                  min="2"
                  max="100"
                  disabled={!canPublish}
                  value={multiBatch.partnershipThresholdClasses}
                  onChange={(e) =>
                    setMultiBatch({ ...multiBatch, partnershipThresholdClasses: Number(e.target.value) })
                  }
                  className="mt-1 min-h-[40px] w-48 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                />
                <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                  Jika total kelas di keranjang penawaran mencapai angka ini, sistem menampilkan saran paket kemitraan tahunan.
                </p>
              </div>
            </div>
          </div>

          <div className="rti-card p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
                  Kapasitas Kelas &amp; Peserta Tambahan
                </h2>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Menentukan batas peserta standar in-house dan perhitungan biaya kelebihan peserta.
                </p>
              </div>
              {canPublish && (
                <button
                  type="button"
                  disabled={pending !== null}
                  onClick={saveExtraParticipantRule}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--navy)] px-4 text-xs font-bold text-white disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  Simpan
                </button>
              )}
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div>
                <label htmlFor="standard-capacity" className="block font-bold">
                  Kapasitas Standar In-House (orang / batch)
                </label>
                <input
                  id="standard-capacity"
                  type="number"
                  min="5"
                  max="100"
                  disabled={!canPublish}
                  value={extraParticipant.standardCapacity}
                  onChange={(e) =>
                    setExtraParticipant({ ...extraParticipant, standardCapacity: Number(e.target.value) })
                  }
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                />
              </div>

              <div>
                <label htmlFor="extra-percent" className="block font-bold">
                  Rasio Biaya Peserta Tambahan (% dari Harga Publik)
                </label>
                <input
                  id="extra-percent"
                  type="number"
                  min="0"
                  max="150"
                  step="1"
                  disabled={!canPublish}
                  value={Math.round(extraParticipant.extraPercentOfPublic * 100)}
                  onChange={(e) =>
                    setExtraParticipant({
                      ...extraParticipant,
                      extraPercentOfPublic: Number(e.target.value) / 100,
                    })
                  }
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                />
                <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                  Contoh: 60% berarti setiap peserta di atas {extraParticipant.standardCapacity} orang dikenakan 60% × harga publik per orang.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function formatOptionalPrice(amount: number | null) {
  return amount === null ? "—" : formatIDR(amount);
}
