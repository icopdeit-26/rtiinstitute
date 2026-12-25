import { describe, expect, it } from "vitest";
import { buildLeadFormView, daysUntil, whatsappLink } from "@/lib/leads/lead-detail";

describe("lead detail view", () => {
  const view = buildLeadFormView(
    {
      docCode: "RFQ-TEST", submissionType: "RFQ", unitHeadcount: 0, expectedDeadline: "2026-12-22", gaps: [],
      commercialSchemes: ["Pay per class"], newRegulations: "",
      logistics: { location: "Surabaya", formatPreference: "In-house" },
      support: { customizationNeeds: "- satu\n- dua", indicativeBudget: "" },
      fieldFromTheFuture: "tetap tampil",
    },
    [{ title: "Manajemen Cabang", participants: 38, batches: 2, priority: "T" }],
  );

  it("labels filled fields and lists empty ones", () => {
    const fields = view.groups.flatMap((group) => group.fields);
    expect(fields).toContainEqual({ label: "Penyesuaian materi", value: "- satu\n- dua" });
    expect(fields).toContainEqual({ label: "Skema pembayaran", value: "Pay per class" });
    expect(fields).toContainEqual({ label: "fieldFromTheFuture", value: "tetap tampil" });
    expect(view.emptyLabels).toEqual(expect.arrayContaining(["Regulasi baru", "Perkiraan anggaran", "Jumlah pegawai unit"]));
    expect(fields.map((field) => field.label)).not.toContain("docCode");
  });

  it("totals seats from participants per batch", () => {
    expect(view.highlights).toContainEqual({ label: "Total peserta", value: "76" });
    expect(view.highlights).toContainEqual({ label: "Batas waktu", value: "22 Desember 2026" });
  });

  it("tolerates unexpected stored values", () => {
    expect(buildLeadFormView(null, "rusak")).toMatchObject({ programs: [], groups: [], highlights: [] });
  });

  it("counts deadline days in WIB and builds WhatsApp links", () => {
    expect(daysUntil("2026-12-22", new Date("2026-12-24T18:00:00Z"))).toBe(-3);
    expect(daysUntil("segera")).toBeNull();
    expect(whatsappLink("0812-3456-7890")).toBe("https://wa.me/6281234567890");
    expect(whatsappLink("-")).toBeNull();
  });
});
