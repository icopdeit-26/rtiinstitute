"use client";

import React, { useState } from "react";
import Link from "next/link";

interface SegRow {
  id: string;
  slug: string;
  nameId: string;
  examplesText: string;
  status: string;
  programCount: number;
}

export function SegmentsManagerClient({ initialSegments, canEdit }: { initialSegments: SegRow[]; canEdit: boolean }) {
  const [segments, setSegments] = useState(initialSegments);
  const [feedback, setFeedback] = useState<{ success: boolean; text: string } | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function toggleStatus(seg: SegRow) {
    const nextStatus = seg.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    setSavingId(seg.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/segments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: seg.id, status: nextStatus }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFeedback({ success: false, text: data.error || "Gagal memperbarui segmen." });
        return;
      }
      setSegments((prev) =>
        prev.map((s) => (s.id === seg.id ? { ...s, status: nextStatus } : s))
      );
      setFeedback({ success: true, text: `Status segmen "${seg.nameId}" diubah menjadi ${nextStatus}.` });
    } catch {
      setFeedback({ success: false, text: "Koneksi terputus. Coba ubah status segmen kembali." });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div role={feedback.success ? "status" : "alert"} className={`rounded-xl border p-3 text-xs font-semibold ${feedback.success ? "border-[var(--teal)]/40 bg-[var(--teal)]/10" : "border-red-500/40 bg-red-500/10"}`}>
          {feedback.text}
        </div>
      )}
      <div className="rti-card overflow-x-auto p-5">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
            <tr>
              <th className="py-2 pr-3">Segmen</th>
              <th className="py-2 pr-3">Contoh Institusi</th>
              <th className="py-2 pr-3 text-right">Program Terhubung</th>
              <th className="py-2 pr-3">Status</th>
              {canEdit && <th className="py-2 text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {segments.map((s) => (
              <tr key={s.id}>
                <td className="py-3 pr-3 font-bold">
                  <Link href={`/solusi/${s.slug}`} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--royal)] hover:underline">
                    {s.nameId}
                  </Link>
                </td>
                <td className="py-3 pr-3 text-[var(--text-secondary)]">{s.examplesText}</td>
                <td className="py-3 pr-3 text-right font-semibold">{s.programCount}</td>
                <td className="py-3 pr-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      s.status === "PUBLISHED"
                        ? "bg-[var(--teal)]/15 text-[var(--teal)]"
                        : "bg-[var(--gold)]/20 text-[var(--navy)] dark:text-[var(--gold)]"
                    }`}
                  >
                    {s.status}
                  </span>
                </td>
                {canEdit && <td className="py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleStatus(s)}
                    disabled={savingId !== null}
                    className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-[11px] font-bold hover:bg-[var(--surface-muted)] disabled:opacity-60"
                  >
                    {savingId === s.id ? "Menyimpan..." : s.status === "PUBLISHED" ? "Kembalikan ke Draft" : "Publikasikan"}
                  </button>
                </td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
