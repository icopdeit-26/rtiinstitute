"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { GitCompareArrows, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { Modal } from "@/components/shared/Modal";
import { GatedPriceValue } from "@/components/shared/GatedPriceValue";
import { LevelBadge } from "@/components/shared/LevelBadge";
import type { PublicProgramCardDTO } from "@/lib/catalog/queries";
import type { PublishedPrice } from "@/lib/pricing/visibility";

export function CompareDrawer() {
  const { compareList, toggleCompare, clearCompare, canViewPrices, priceMode } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshed, setRefreshed] = useState<{ key: string; items: PublicProgramCardDTO[] }>();
  const missingPrices = useMemo(() => compareList
    .filter((item) => item.inhousePrice.kind !== priceMode || (item.publicPrice && item.publicPrice.kind !== priceMode))
    .map(({ id, code }) => ({ id, code })), [compareList, priceMode]);
  const refreshKey = modalOpen && canViewPrices && missingPrices.length ? JSON.stringify([priceMode, missingPrices]) : null;

  useEffect(() => {
    if (!refreshKey) return;
    const controller = new AbortController();
    void Promise.allSettled(missingPrices.map(async ({ id, code }) => {
      const query = new URLSearchParams({ q: code });
      const response = await fetch(`/api/catalog/programs?${query}`, { signal: controller.signal });
      if (!response.ok) return undefined;
      const data = await response.json() as { items: PublicProgramCardDTO[] };
      return data.items.find((item) => item.id === id);
    })).then((results) => {
      if (controller.signal.aborted) return;
      const items = results.flatMap((result) => result.status === "fulfilled" && result.value ? [result.value] : []);
      setRefreshed({ key: refreshKey, items });
    });
    return () => controller.abort();
  }, [missingPrices, refreshKey]);

  function renderPrice(price: PublishedPrice | null, code: string) {
    if (price && canViewPrices && price.kind !== priceMode) {
      return <span>{refreshed?.key === refreshKey ? "Estimasi belum tersedia" : "Memuat estimasi…"}</span>;
    }
    return <GatedPriceValue price={price && (canViewPrices ? price : { kind: "locked" })} contextLabel={`Perbandingan ${code}`} />;
  }

  if (compareList.length === 0) return null;
  const programs = compareList.map((item) => {
    const current = refreshed?.key === refreshKey && refreshed.items.find((row) => row.id === item.id);
    return current ? { ...item, inhousePrice: current.inhousePrice, publicPrice: current.publicPrice } : item;
  });

  return (
    <>
      <div className="fixed bottom-16 left-1/2 z-40 w-[94%] max-w-2xl -translate-x-1/2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--navy)] px-4 py-3 text-white shadow-2xl lg:bottom-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <GitCompareArrows className="h-4 w-4 text-[var(--gold)]" />
            <span className="font-bold">Bandingkan ({compareList.length}/3):</span>
            <div className="flex flex-wrap gap-1">
              {compareList.map((item) => (
                <span
                  key={item.code}
                  className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold"
                >
                  {item.code}
                  <button
                    type="button"
                    onClick={() => toggleCompare(item)}
                    aria-label={`Hapus ${item.code} dari perbandingan`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearCompare}
              className="text-xs text-white/75 hover:text-white"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="min-h-[38px] rounded-xl bg-[var(--gold)] px-3.5 text-xs font-extrabold text-[#10243D]"
            >
              Bandingkan Sekarang
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <Modal
          label="Perbandingan Program"
          onClose={() => setModalOpen(false)}
          className="fixed inset-0 z-[96] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[88vh] w-full max-w-5xl overflow-auto rounded-2xl bg-[var(--card-bg)] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <h2 className="font-sans text-lg font-bold text-[var(--text-primary)]">
                Perbandingan Program Berdampingan
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal perbandingan"
                className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-[var(--surface-muted)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)]">
                    <th className="w-36 py-3 pr-3 font-bold text-[var(--text-secondary)]">Aspek</th>
                    {compareList.map((p) => (
                      <th key={p.code} className="px-3 py-3 align-top">
                        <span className="font-mono text-[11px] font-bold text-[var(--royal)]">
                          {p.code}
                        </span>
                        <p className="mt-1 text-sm font-bold text-[var(--text-primary)]">
                          <Link
                            href={`/program/${p.slug}`}
                            onClick={() => setModalOpen(false)}
                            className="hover:underline"
                          >
                            {p.titleId}
                          </Link>
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  <tr>
                    <td className="py-3 pr-3 font-semibold text-[var(--text-secondary)]">Academy &amp; Level</td>
                    {compareList.map((p) => (
                      <td key={p.code} className="px-3 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="rounded-full px-2 py-0.5 text-[11px] font-bold text-white"
                            style={{ backgroundColor: p.academyColor }}
                          >
                            {p.academyShort}
                          </span>
                          <LevelBadge level={p.level} />
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-semibold text-[var(--text-secondary)]">Durasi</td>
                    {compareList.map((p) => (
                      <td key={p.code} className="px-3 py-3 font-semibold">
                        {p.days < 1 ? `${Math.round(p.days * 8)} jam` : `${p.days} hari`}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-semibold text-[var(--text-secondary)]">Harga In-House</td>
                    {programs.map((p) => (
                      <td key={p.code} className="px-3 py-3 font-extrabold text-[var(--text-primary)]">
                        {renderPrice(p.inhousePrice, p.code)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-semibold text-[var(--text-secondary)]">Harga Publik / Org</td>
                    {programs.map((p) => (
                      <td key={p.code} className="px-3 py-3">
                        {renderPrice(p.publicPrice, p.code)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-semibold text-[var(--text-secondary)]">Pokok Bahasan</td>
                    {compareList.map((p) => (
                      <td key={p.code} className="px-3 py-3 align-top">
                        <ul className="space-y-1 text-[var(--text-secondary)]">
                          {p.topics.slice(0, 4).map((t, i) => (
                            <li key={i}>• {t}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-semibold text-[var(--text-secondary)]">Deliverable</td>
                    {compareList.map((p) => (
                      <td key={p.code} className="px-3 py-3 align-top">
                        <ul className="space-y-1 text-[var(--text-secondary)]">
                          {p.deliverables.map((d, i) => (
                            <li key={i}>✓ {d}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
