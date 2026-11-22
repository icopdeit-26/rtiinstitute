import { describe, expect, it } from "vitest";
import {
  recommendCatalogPrograms,
  type PlannerProgramInput,
} from "@/lib/planner/recommendations";

const SAMPLE_CATALOG: PlannerProgramInput[] = [
  {
    code: "GRC-01",
    slug: "grc-01-tata-kelola-bank",
    titleId: "Tata Kelola Bank & Kepatuhan POJK 17/2026 RBB",
    taglineId: "Implementasi GCG dan RBB perbankan.",
    level: "INTERMEDIATE",
    days: 2,
    formats: ["INHOUSE", "ONLINE"],
    objectives: ["Memahami kerangka GCG bank", "Menyusun keselarasan RBB"],
    academyCode: "GRC",
    academyShortName: "GRC & Compliance",
    isFlagship: true,
    popularityScore: 95,
  },
  {
    code: "SBG-L13",
    slug: "sbg-l13-penilaian-agunan",
    titleId: "Collateral Valuation & Analisis Kredit Komersial",
    taglineId: "Penilaian agunan dan mitigasi risiko kredit.",
    level: "ADVANCED",
    days: 3,
    formats: ["INHOUSE", "PUBLIC"],
    objectives: ["Menilai agunan kredit secara objektif", "Menghitung DSCR & proyeksi arus kas"],
    academyCode: "SBG",
    academyShortName: "Sales & Business Growth",
    isFlagship: false,
    popularityScore: 80,
  },
  {
    code: "DTC-05",
    slug: "dtc-05-cyber-awareness",
    titleId: "Cybersecurity Awareness & UU PDP Perbankan",
    taglineId: "Ketahanan siber pegawai bank.",
    level: "BASIC",
    days: 1,
    formats: ["ONLINE", "INHOUSE"],
    objectives: ["Mengenali serangan phishing & rekayasa sosial"],
    academyCode: "DTC",
    academyShortName: "Digital & Cybersecurity",
    isFlagship: false,
    popularityScore: 70,
  },
];

describe("HRD Training Planner Recommendation Engine", () => {
  it("prioritizes matching academy, level, and goal keywords", () => {
    const result = recommendCatalogPrograms(SAMPLE_CATALOG, {
      academyCodes: ["SBG"],
      level: "ADVANCED",
      participants: 25,
      deliveryMode: "INHOUSE",
      durationPref: "3PLUS",
      goalText: "penilaian agunan dan kredit komersial",
      challengeText: "DSCR arus kas",
    });

    expect(result.recommendedPrograms[0].code).toBe("SBG-L13");
    expect(result.estimatedBatchesPerProgram).toBe(1);
    expect(result.suggestedScheme).toContain("Multi-Batch");
    expect(result.preliminaryObjectives.length).toBeGreaterThan(0);
  });

  it("recommends In-House when public class has >= 9 participants and Partnership at >= 12 classes", () => {
    const breakeven = recommendCatalogPrograms(SAMPLE_CATALOG, {
      academyCodes: ["GRC"],
      level: "INTERMEDIATE",
      participants: 15,
      deliveryMode: "PUBLIC",
      durationPref: "2",
      goalText: "",
      challengeText: "",
    });
    expect(breakeven.suggestedFormat).toContain("In-House Training direkomendasikan");

    const largeRollout = recommendCatalogPrograms(SAMPLE_CATALOG, {
      academyCodes: ["GRC", "SBG", "DTC"],
      level: "ALL",
      participants: 180,
      deliveryMode: "INHOUSE",
      durationPref: "ANY",
      goalText: "",
      challengeText: "",
    });
    expect(largeRollout.estimatedBatchesPerProgram).toBe(6);
    expect(largeRollout.suggestedScheme).toContain("Annual Learning Partnership");
  });
});
