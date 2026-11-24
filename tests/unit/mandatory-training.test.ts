import { describe, expect, it } from "vitest";
import {
  ANNUAL_REGULATORY_CALENDAR_12M,
  ANNUAL_TRAINING_MATRIX,
  ANTI_FRAUD_FOUR_PILLARS,
  BI_REGULATORY_TRAINING_SUMMARY,
  CYBER_SCENARIO_EXERCISES,
  CYBERSECURITY_PRACTICE_FREQUENCIES,
  FIVE_PRIORITY_ANNUAL_PROGRAMS,
  REGULATORY_SUPPORTING_THEMES,
  SECTORAL_TRAINING_BUDGET_MANDATES,
  TRAINING_OBLIGATION_CATEGORIES,
  getComplementaryTrainingNote,
  getProgramTrainingRequirement,
  getTrainingRequirement,
  getTrainingRequirementLabel,
  trainingRequirementCodes,
  trainingRequirementSearchCodes,
} from "@/lib/catalog/mandatory-training";

describe("mandatory & annual training catalog metadata", () => {
  it("tags all mandatory annual & certification refreshment programs with accurate labels and references", () => {
    expect(trainingRequirementCodes("annual")?.sort()).toEqual([
      "GRC-C08",
      "GRC-C18",
      "GRC-C19",
      "GRC-C20",
      "GRC-C22",
      "GRC-C23",
      "GRC-R24",
      "GRC-R25",
    ]);

    for (const code of ["GRC-C08", "GRC-C19", "GRC-C20"]) {
      const detail = getProgramTrainingRequirement(code);
      expect(detail?.requirement).toBe("annual");
      expect(detail?.badgeLabel).toBe("Wajib Tahunan");
      expect(detail?.notices).toHaveLength(2);
      expect(detail?.notices[0].references[0].label).toContain("POJK 8/2023 Pasal 8 dan 72");
      expect(detail?.notices[1].regulator).toBe("Bank Indonesia");
      expect(detail?.notices[1].references[0].label).toContain("PBI 10/2024 Pasal 10 huruf c");
    }

    for (const code of ["GRC-C18", "GRC-C22"]) {
      const detail = getProgramTrainingRequirement(code);
      expect(detail?.requirement).toBe("annual");
      expect(detail?.badgeLabel).toBe("Wajib Tahunan — Unit Pelindungan Konsumen");
      expect(getTrainingRequirementLabel("annual", code)).toBe(
        "Wajib Tahunan — Unit Pelindungan Konsumen"
      );
      expect(detail?.notices[0].references[0].label).toContain("POJK 22/2023 Pasal 91 ayat 1–7");
      expect(detail?.complementary?.code).toBe("CXS-07");
    }

    for (const code of ["GRC-R24", "GRC-R25"]) {
      const detail = getProgramTrainingRequirement(code);
      expect(detail?.requirement).toBe("annual");
      expect(detail?.badgeLabel).toBe("Wajib Tahunan — Pemeliharaan SMR");
      expect(detail?.notices[0].caveat).toContain("lembaga sertifikasi");
    }

    const c23 = getProgramTrainingRequirement("GRC-C23");
    expect(c23?.requirement).toBe("annual");
    expect(c23?.badgeLabel).toBe("Wajib Tahunan — Pengurus PPDP");
    expect(c23?.notices[0].references[0].label).toContain("POJK 34/2024");
  });

  it("tags anti-fraud, cybersecurity, tabletop, and BI-FAST/RTGS programs as Mendukung Program Tahunan", () => {
    expect(trainingRequirementCodes("supporting")?.sort()).toEqual([
      "DTC-17",
      "DTC-28",
      "DTC-29",
      "DTC-30",
      "GRC-C12",
      "GRC-C21",
      "OPX-13",
      "OPX-24",
    ]);

    for (const code of ["GRC-C12", "GRC-C21", "OPX-13"]) {
      const detail = getProgramTrainingRequirement(code);
      expect(detail?.requirement).toBe("supporting");
      expect(detail?.badgeLabel).toBe("Mendukung Program Tahunan");
      expect(detail?.notices[0].references[0].label).toContain("POJK 12/2024 Pasal 7 dan Lampiran I");
    }

    const dtc17 = getProgramTrainingRequirement("DTC-17");
    expect(dtc17?.requirement).toBe("supporting");
    expect(dtc17?.notices).toHaveLength(2);
    expect(dtc17?.notices[0].regulator).toBe("Bank Indonesia");
    expect(dtc17?.notices[0].references.map((r) => r.label)).toEqual([
      "PADG 24/2024 Pasal 13",
      "Perubahan PADG 29/2026",
    ]);
    expect(dtc17?.notices[1].caveat).toContain("tidak menetapkan angka minimum pelatihan 2 kali setahun");

    const dtc28 = getProgramTrainingRequirement("DTC-28");
    expect(dtc28?.requirement).toBe("supporting");
    expect(dtc28?.notices[0].caveat).toContain("belum tentu memenuhi kewajiban pengujian");

    const opx23 = getProgramTrainingRequirement("OPX-23");
    expect(opx23?.requirement).toBe("certification");
    expect(opx23?.badgeLabel).toBe("Persiapan Sertifikasi BI");
    expect(opx23?.notices[0].scope).toContain("31 Desember 2026");
  });

  it("provides regulatory context notes for CXS-07, OPX-05, OPX-08, and DTC-22 without inflating mandatory tags", () => {
    for (const code of ["CXS-07", "OPX-05", "OPX-08", "DTC-22"]) {
      expect(getTrainingRequirement(code)).toBeNull();
      expect(getComplementaryTrainingNote(code)).not.toBeNull();
    }

    expect(getComplementaryTrainingNote("CXS-07")?.primaryProgram?.code).toBe("GRC-C18");
    expect(getComplementaryTrainingNote("OPX-05")?.primaryProgram?.code).toBe("OPX-23");
    expect(getComplementaryTrainingNote("OPX-08")?.primaryProgram?.code).toBe("OPX-24");
    expect(getComplementaryTrainingNote("DTC-22")?.primaryProgram?.code).toBe("DTC-28");
  });

  it("includes all BI-related programs in BI filter and supports curated regulatory search terms", () => {
    expect(trainingRequirementCodes("bi")?.sort()).toEqual([
      "DTC-17",
      "DTC-28",
      "DTC-29",
      "DTC-30",
      "GRC-C08",
      "GRC-C19",
      "GRC-C20",
      "OPX-23",
      "OPX-24",
      "TFB-05",
    ]);
    expect(trainingRequirementSearchCodes("PADG 24/2024")).toContain("DTC-17");
    expect(trainingRequirementSearchCodes("PBI 5/2024")).toEqual(["OPX-23", "OPX-05"]);
    expect(trainingRequirementSearchCodes("PADG 14/2025")).toEqual(["OPX-24", "OPX-08"]);
    expect(trainingRequirementSearchCodes("POJK 24/2022")).toContain("GRC-R24");
    expect(trainingRequirementSearchCodes("POJK 34/2024")).toEqual(["GRC-C23"]);
    expect(trainingRequirementSearchCodes("tabletop exercise")).toEqual(["DTC-28"]);
  });

  it("exposes structured 3-tier obligation categories, BI summary, 15 supporting themes, 12-month calendar, and 4 OJK budget mandates without tracking params", () => {
    expect(TRAINING_OBLIGATION_CATEGORIES.map((c) => c.code)).toEqual(["A", "B", "C"]);
    expect(ANNUAL_TRAINING_MATRIX).toHaveLength(6);
    expect(BI_REGULATORY_TRAINING_SUMMARY).toHaveLength(6);
    expect(REGULATORY_SUPPORTING_THEMES).toHaveLength(15);
    expect(SECTORAL_TRAINING_BUDGET_MANDATES).toHaveLength(4);
    expect(SECTORAL_TRAINING_BUDGET_MANDATES.map((m) => m.percentage)).toEqual([
      "3,5%",
      "3,5%",
      "3%",
      "2,5%",
    ]);
    expect(SECTORAL_TRAINING_BUDGET_MANDATES.map((m) => m.rate)).toEqual([
      0.035,
      0.035,
      0.03,
      0.025,
    ]);
    expect(ANTI_FRAUD_FOUR_PILLARS).toHaveLength(4);
    expect(CYBERSECURITY_PRACTICE_FREQUENCIES).toHaveLength(7);
    expect(CYBER_SCENARIO_EXERCISES).toHaveLength(6);
    expect(ANNUAL_REGULATORY_CALENDAR_12M).toHaveLength(12);
    expect(FIVE_PRIORITY_ANNUAL_PROGRAMS).toHaveLength(5);

    const allUrls = [
      ...ANNUAL_TRAINING_MATRIX.flatMap((r) => [
        ...r.references.map((ref) => ref.url),
        ...(r.additionalNote?.references.map((ref) => ref.url) ?? []),
      ]),
      ...BI_REGULATORY_TRAINING_SUMMARY.flatMap((r) => r.references.map((ref) => ref.url)),
      ...SECTORAL_TRAINING_BUDGET_MANDATES.map((m) => m.url),
    ];
    for (const url of allUrls) {
      expect(url).not.toContain("utm_source=");
    }
  });
});
