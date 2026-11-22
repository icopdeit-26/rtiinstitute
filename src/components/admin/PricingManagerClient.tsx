"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Play } from "lucide-react";
import { formatIDR } from "@/lib/utils";

interface TierRow {
  key: string;
  tierName: string;
  format: string;
  inhousePrice: number;
  publicPrice: number | null;
  programCount: number;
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

export function PricingManagerClient({
  initialTiers,
  canWrite,
  canPublish,
}: {
  initialTiers: TierRow[];
  canWrite: boolean;
  canPublish: boolean;
}) {
  const [tiers, setTiers] = useState(initialTiers);
  const [selectedKey, setSelectedKey] = useState(initialTiers[0]?.key ?? "");
  const [newInhouse, setNewInhouse] = useState(String(initialTiers[0]?.inhousePrice ?? ""));
  const [newPublic, setNewPublic] = useState(String(initialTiers[0]?.publicPrice ?? ""));
  const [simResult, setSimResult] = useState<PricingSimulation | null>(null);
  const [status, setStatus] = useState<{ error: boolean; message: string } | null>(null);
  const [pending, setPending] = useState<"simulation" | "publish" | null>(null);
  const hasChange = simResult !== null && (
    simResult.oldInhousePrice !== simResult.newInhousePrice ||
    simResult.oldPublicPrice !== simResult.newPublicPrice
  );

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

  return (
    <div className="space-y-6">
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

      {/* Simulator & Editor */}
      {canWrite && tiers.length > 0 && (
        <div className="rti-card p-5">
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
      )}

      {/* Matrix Table */}
      <div className="rti-card overflow-x-auto p-5">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
            <tr>
              <th className="py-2 pr-3">Key</th>
              <th className="py-2 pr-3">Nama Tier</th>
              <th className="py-2 pr-3">Format</th>
              <th className="py-2 pr-3 text-right">In-House</th>
              <th className="py-2 pr-3 text-right">Publik / Org</th>
              <th className="py-2 text-right">Program Terhubung</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {tiers.length === 0 && (
              <tr><td className="py-4 text-[var(--text-secondary)]" colSpan={6}>Belum ada tier harga.</td></tr>
            )}
            {tiers.map((t) => (
              <tr key={t.key}>
                <td className="py-2.5 pr-3 font-mono font-bold text-[var(--royal)]">{t.key}</td>
                <td className="py-2.5 pr-3 font-semibold">{t.tierName}</td>
                <td className="py-2.5 pr-3">{t.format}</td>
                <td className="py-2.5 pr-3 text-right font-bold">{formatIDR(t.inhousePrice)}</td>
                <td className="py-2.5 pr-3 text-right">
                  {formatOptionalPrice(t.publicPrice)}
                </td>
                <td className="py-2.5 text-right font-semibold">{t.programCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatOptionalPrice(amount: number | null) {
  return amount === null ? "—" : formatIDR(amount);
}
