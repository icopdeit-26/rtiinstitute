"use client";

import { useEffect } from "react";
import type { PublicProgramCardDTO } from "@/lib/catalog/queries";

interface ModelContext {
  registerTool: (tool: object, options?: { signal?: AbortSignal }) => unknown;
}

const LEVELS = ["BASIC", "INTERMEDIATE", "ADVANCED", "EXECUTIVE"];

const searchTool = {
  name: "search_programs",
  title: "Cari program pelatihan",
  description:
    "Mencari program pelatihan perbankan dan lembaga jasa keuangan di katalog RTI Institute. Mengembalikan kode, judul, level, durasi, dan tautan program.",
  inputSchema: {
    type: "object",
    properties: {
      query: { type: "string", description: "Kata kunci, kode program, atau kode regulasi, misalnya \"ICoFR\"" },
      level: { type: "string", enum: LEVELS },
    },
    required: ["query"],
  },
  annotations: { readOnlyHint: true },
  async execute(input: { query?: unknown; level?: unknown }) {
    const query = typeof input?.query === "string" ? input.query.trim().slice(0, 120) : "";
    if (!query) return "Isi query dengan kata kunci program.";
    const params = new URLSearchParams({ q: query, pageSize: "10" });
    if (typeof input.level === "string" && LEVELS.includes(input.level)) params.set("level", input.level);
    const response = await fetch(`/api/catalog/programs?${params}`);
    if (!response.ok) return "Katalog sedang tidak dapat dimuat. Coba lagi sebentar.";
    const { total, items }: { total: number; items: PublicProgramCardDTO[] } = await response.json();
    if (!items.length) return `Tidak ada program untuk "${query}".`;
    return [
      `${total} program ditemukan, menampilkan ${items.length}.`,
      ...items.map((item) =>
        `${item.code}: ${item.titleId} (${item.level}, ${item.days} hari) ${window.location.origin}/program/${item.slug}`),
    ].join("\n");
  },
};

/** Mendaftarkan pencarian katalog ke agen di browser (WebMCP). Tidak berbuat apa pun bila API belum tersedia. */
export function WebMcpTools() {
  useEffect(() => {
    // Chrome terbaru memakai document.modelContext; implementasi awal memakai navigator.modelContext.
    const context = (document as Document & { modelContext?: ModelContext }).modelContext
      ?? (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
    if (!context?.registerTool) return;
    const controller = new AbortController();
    void (async () => context.registerTool(searchTool, { signal: controller.signal }))().catch(() => undefined);
    return () => controller.abort();
  }, []);
  return null;
}
