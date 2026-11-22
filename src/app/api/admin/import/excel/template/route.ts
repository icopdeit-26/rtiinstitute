import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/auth/session";

export async function GET() {
  try {
    await requireAdminPermission("catalog:publish");
    await requireAdminPermission("pricing:read");

    const [academies, tiers, samplePrograms, sampleFlagships] = await Promise.all([
      prisma.academy.findMany({
        where: { deletedAt: null },
        orderBy: { sortOrder: "asc" },
        select: { code: true, nameId: true, shortName: true },
      }),
      prisma.priceTier.findMany({
        where: { deletedAt: null, format: "INHOUSE" },
        orderBy: { inhousePrice: "asc" },
        select: { key: true, tierName: true, days: true, inhousePrice: true, publicPrice: true },
      }),
      prisma.program.findMany({
        where: { deletedAt: null, status: "PUBLISHED" },
        orderBy: { code: "asc" },
        take: 5,
        include: {
          academy: { select: { code: true } },
          cluster: { select: { nameId: true } },
          segments: { include: { segment: { select: { slug: true } } } },
        },
      }),
      prisma.flagship.findMany({
        where: { deletedAt: null, status: "PUBLISHED" },
        orderBy: { sortOrder: "asc" },
        take: 3,
        select: { code: true, titleId: true, basePrice: true },
      }),
    ]);

    const wb = XLSX.utils.book_new();

    // 1. Sheet: Master Program (exact headers expected by catalog-excel-importer.ts)
    const programRows = samplePrograms.map((p) => ({
      Code: p.code,
      "Academy Code": p.academy.code,
      Title: p.titleId,
      Tagline: p.taglineId,
      Level: p.level,
      Days: Number(p.days),
      "Price Tier": p.priceTierKey,
      Cluster: p.cluster?.nameId ?? "",
      Why: p.whyId,
      "Business Relevance": p.businessRelevance,
      "Regulatory Relevance": p.regulatoryRelevance,
      Target: p.target,
      Topics: p.topics.join("; "),
      Deliverables: p.deliverables.join("; "),
      Segments: p.segments.map((s) => s.segment.slug).join("; "),
      "Override Inhouse": p.priceOverrideInhouse ? Number(p.priceOverrideInhouse) : "",
      "Override Public": p.priceOverridePublic ? Number(p.priceOverridePublic) : "",
    }));

    const wsPrograms = XLSX.utils.json_to_sheet(programRows, { header: [
      "Code", "Academy Code", "Title", "Tagline", "Level", "Days", "Price Tier", "Cluster", "Why",
      "Business Relevance", "Regulatory Relevance", "Target", "Topics", "Deliverables", "Segments",
      "Override Inhouse", "Override Public",
    ] });
    wsPrograms["!cols"] = [
      { wch: 12 }, // Code
      { wch: 14 }, // Academy Code
      { wch: 44 }, // Title
      { wch: 42 }, // Tagline
      { wch: 14 }, // Level
      { wch: 8 },  // Days
      { wch: 12 }, // Price Tier
      { wch: 24 }, // Cluster
      { wch: 40 }, // Why
      { wch: 38 }, // Business Relevance
      { wch: 36 }, // Regulatory Relevance
      { wch: 32 }, // Target
      { wch: 44 }, // Topics
      { wch: 38 }, // Deliverables
      { wch: 28 }, // Segments
      { wch: 18 }, // Override Inhouse
      { wch: 18 }, // Override Public
    ];
    XLSX.utils.book_append_sheet(wb, wsPrograms, "Master Program");

    // 2. Sheet: Pricing Matrix
    const pricingRows = tiers.map((t) => ({
      Key: t.key,
      "Tier Name": t.tierName,
      Days: Number(t.days),
      "Inhouse Price": Number(t.inhousePrice),
      "Public Price": t.publicPrice ? Number(t.publicPrice) : "",
    }));

    const wsPricing = XLSX.utils.json_to_sheet(pricingRows, {
      header: ["Key", "Tier Name", "Days", "Inhouse Price", "Public Price"],
    });
    wsPricing["!cols"] = [
      { wch: 10 },
      { wch: 34 },
      { wch: 8 },
      { wch: 18 },
      { wch: 18 },
    ];
    XLSX.utils.book_append_sheet(wb, wsPricing, "Pricing Matrix");

    // 3. Sheet: Flagship
    const flagshipRows = sampleFlagships.map((f) => ({
      Code: f.code,
      Title: f.titleId,
      "Base Price": Number(f.basePrice),
    }));

    const wsFlagship = XLSX.utils.json_to_sheet(flagshipRows, { header: ["Code", "Title", "Base Price"] });
    wsFlagship["!cols"] = [{ wch: 12 }, { wch: 46 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, wsFlagship, "Flagship");

    // 4. Sheet: Panduan Pengisian (safely ignored by importer, helpful reference for Admin)
    const guideRows = [
      {
        Sheet: "Master Program",
        Kolom: "Code",
        Wajib: "YA",
        Keterangan: "Kode unik program (mis. CSD-01, GRC-45). Importer bersifat idempoten (Upsert by Code).",
      },
      {
        Sheet: "Master Program",
        Kolom: "Academy Code",
        Wajib: "YA",
        Keterangan: `Harus sesuai kode Academy di database: ${academies.map((a) => a.code).join(", ")}.`,
      },
      {
        Sheet: "Master Program",
        Kolom: "Title",
        Wajib: "YA",
        Keterangan: "Judul resmi program (minimal 3 karakter). Perubahan judul membuat redirect permanen dari slug lama.",
      },
      {
        Sheet: "Master Program",
        Kolom: "Level",
        Wajib: "YA",
        Keterangan: "Pilih salah satu: BASIC, INTERMEDIATE, ADVANCED, atau EXECUTIVE.",
      },
      {
        Sheet: "Master Program",
        Kolom: "Days",
        Wajib: "YA",
        Keterangan: "Durasi dalam hari (> 0). Gunakan 0.5 untuk half-day, 1, 2, 3, atau 5.",
      },
      {
        Sheet: "Master Program",
        Kolom: "Price Tier",
        Wajib: "YA",
        Keterangan: `Kunci tier harga yang tersedia di Pricing Matrix: ${tiers.map((t) => t.key).join(", ")}.`,
      },
      {
        Sheet: "Master Program",
        Kolom: "Topics / Deliverables",
        Wajib: "Opsional",
        Keterangan: "Pisahkan beberapa poin dengan tanda titik koma (;) atau baris baru.",
      },
      {
        Sheet: "Master Program",
        Kolom: "Override Inhouse / Public",
        Wajib: "Opsional",
        Keterangan: "Kosongkan jika mengikuti harga Tier standar. Isi angka penuh dalam Rupiah jika override.",
      },
      {
        Sheet: "Pricing Matrix",
        Kolom: "Key / Tier Name / Inhouse Price",
        Wajib: "YA (jika sheet ada)",
        Keterangan: "Isi nominal Rupiah penuh (mis. 35000000) atau dalam jutaan (< 10000 otomatis dikali 1 juta).",
      },
      {
        Sheet: "Flagship",
        Kolom: "Code / Title / Base Price",
        Wajib: "YA (jika sheet ada)",
        Keterangan: "Memperbarui judul dan harga dasar Opsi A berdasarkan kode Flagship (mis. FLG-01).",
      },
    ];

    const wsGuide = XLSX.utils.json_to_sheet(guideRows);
    wsGuide["!cols"] = [{ wch: 18 }, { wch: 28 }, { wch: 20 }, { wch: 78 }];
    XLSX.utils.book_append_sheet(wb, wsGuide, "Panduan Pengisian");

    const arrayBuffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

    return new NextResponse(new Uint8Array(arrayBuffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition":
          'attachment; filename="Template_Import_Katalog_RTI_2027.xlsx"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: err.message === "FORBIDDEN" ? 403 : 401 });
    }
    console.error("[API admin/import/excel/template]", err instanceof Error ? err.name : "Unknown");
    return NextResponse.json(
      { error: "Gagal membuat file template Excel" },
      { status: 500 }
    );
  }
}
