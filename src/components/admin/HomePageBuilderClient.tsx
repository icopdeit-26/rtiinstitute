"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, CheckCircle2 } from "lucide-react";

interface BlockItem {
  id: string;
  blockKey: string;
  blockType: string;
  titleId: string | null;
  sortOrder: number;
  isActive: boolean;
}

export function HomePageBuilderClient({ initialBlocks, canEdit }: { initialBlocks: BlockItem[]; canEdit: boolean }) {
  const [blocks, setBlocks] = useState(() => initialBlocks.map((block, index) => ({ ...block, sortOrder: index + 1 })));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; text: string } | null>(null);

  function move(idx: number, dir: -1 | 1) {
    setFeedback(null);
    setBlocks((current) => {
      const target = idx + dir;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next.map((block, index) => ({ ...block, sortOrder: index + 1 }));
    });
  }

  function toggle(id: string) {
    setFeedback(null);
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, isActive: !b.isActive } : b)));
  }

  async function save() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/pages/home", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blocks: blocks.map(({ id, sortOrder, isActive }) => ({ id, sortOrder, isActive })),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFeedback({ success: false, text: data.error || "Gagal menyimpan susunan Beranda." });
        return;
      }
      setFeedback({ success: true, text: "Susunan blok Beranda berhasil disimpan & langsung aktif di halaman publik." });
    } catch {
      setFeedback({ success: false, text: "Koneksi terputus. Coba simpan kembali." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div role={feedback.success ? "status" : "alert"} className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold ${feedback.success ? "border-[var(--teal)]/40 bg-[var(--teal)]/10" : "border-red-500/40 bg-red-500/10"}`}>
          {feedback.success && <CheckCircle2 className="h-4 w-4 text-[var(--teal)]" />}
          {feedback.text}
        </div>
      )}
      <div className="rti-card divide-y divide-[var(--border-subtle)]">
        {blocks.length === 0 && <p className="p-4 text-xs">Belum ada blok Beranda yang dapat diatur.</p>}
        {blocks.map((b, idx) => (
          <div key={b.id} className="flex items-center justify-between gap-4 p-4 text-xs">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--surface-muted)] font-mono font-bold">
                {b.sortOrder}
              </span>
              <div>
                <p className="font-bold text-[var(--text-primary)]">{b.titleId || b.blockKey}</p>
                <p className="font-mono text-[11px] text-[var(--text-secondary)]">{b.blockType}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className="flex cursor-pointer items-center gap-1.5 font-semibold">
                <input
                  type="checkbox"
                  checked={b.isActive}
                  disabled={!canEdit || saving}
                  onChange={() => toggle(b.id)}
                  className="h-4 w-4 accent-[var(--teal)]"
                />
                Aktif
              </label>
              <button
                type="button"
                onClick={() => move(idx, -1)}
                disabled={!canEdit || saving || idx === 0}
                aria-label="Naikkan urutan"
                className="rounded-lg border border-[var(--border-subtle)] p-1.5 disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                disabled={!canEdit || saving || idx === blocks.length - 1}
                aria-label="Turunkan urutan"
                className="rounded-lg border border-[var(--border-subtle)] p-1.5 disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
      {canEdit && (
        <button
          type="button"
          disabled={saving || blocks.length === 0}
          onClick={save}
          className="min-h-[44px] rounded-xl bg-[var(--navy)] px-6 text-xs font-bold text-white"
        >
          {saving ? "Menyimpan..." : "Simpan & Publikasikan Susunan Beranda"}
        </button>
      )}
    </div>
  );
}
