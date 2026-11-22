export interface PlannerProgramInput {
  code: string;
  slug: string;
  titleId: string;
  taglineId: string;
  level: "BASIC" | "INTERMEDIATE" | "ADVANCED" | "EXECUTIVE";
  days: number;
  formats: string[];
  objectives: string[];
  academyCode: string;
  academyShortName: string;
  isFlagship: boolean;
  popularityScore: number;
}

export interface PlannerCriteria {
  academyCodes: string[];
  level: "ALL" | "BASIC" | "INTERMEDIATE" | "ADVANCED" | "EXECUTIVE";
  participants: number;
  deliveryMode: "INHOUSE" | "ONLINE" | "HYBRID" | "PUBLIC";
  durationPref: "ANY" | "1" | "2" | "3PLUS";
  goalText: string;
  challengeText: string;
}

export interface PlannerRecommendationResult {
  recommendedPrograms: PlannerProgramInput[];
  suggestedFormat: string;
  estimatedBatchesPerProgram: number;
  suggestedScheme: string;
  estimatedDurationLabel: string;
  preliminaryObjectives: string[];
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 3);
}

export function recommendCatalogPrograms(
  catalog: PlannerProgramInput[],
  criteria: PlannerCriteria,
  limit = 6
): PlannerRecommendationResult {
  const keywords = tokenize(`${criteria.goalText} ${criteria.challengeText}`);
  const selectedAcademies = new Set(criteria.academyCodes);

  const scored = catalog.map((item) => {
    let score = 0;

    if (selectedAcademies.size > 0 && selectedAcademies.has(item.academyCode)) {
      score += 40;
    }

    if (criteria.level !== "ALL" && item.level === criteria.level) {
      score += 22;
    }

    if (criteria.durationPref === "1" && item.days <= 1) score += 12;
    else if (criteria.durationPref === "2" && item.days > 1 && item.days <= 2) score += 12;
    else if (criteria.durationPref === "3PLUS" && item.days >= 3) score += 12;

    if (item.formats.includes(criteria.deliveryMode)) {
      score += 8;
    }

    if (item.isFlagship) {
      score += 6;
    }

    const haystack = `${item.code} ${item.titleId} ${item.taglineId} ${item.academyShortName} ${item.objectives.join(" ")}`.toLowerCase();
    for (const kw of keywords) {
      if (haystack.includes(kw)) score += 10;
    }

    score += Math.min(8, Math.floor(item.popularityScore / 20));
    return { item, score };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.item.popularityScore - a.item.popularityScore;
  });

  const recommendedPrograms = scored.slice(0, limit).map((s) => s.item);
  const participants = Math.max(1, criteria.participants);
  const estimatedBatchesPerProgram =
    criteria.deliveryMode === "PUBLIC" ? 1 : Math.max(1, Math.ceil(participants / 30));

  let suggestedFormat: string;
  if (criteria.deliveryMode === "PUBLIC" && participants >= 9) {
    suggestedFormat =
      "In-House Training direkomendasikan (≥ 9 peserta umumnya lebih efisien dibanding Kelas Publik)";
  } else if (criteria.deliveryMode === "INHOUSE") {
    suggestedFormat = "In-House Training (On-Site / Live Virtual, kapasitas standar 25–30 peserta/batch)";
  } else if (criteria.deliveryMode === "ONLINE") {
    suggestedFormat = "Live Online / Virtual Classroom Interaktif";
  } else if (criteria.deliveryMode === "HYBRID") {
    suggestedFormat = "Blended / Hybrid Learning (Kombinasi Sesi Online & Workshop Tatap Muka)";
  } else {
    suggestedFormat = "Kelas Publik (per peserta) — ideal untuk < 9 peserta";
  }

  const projectedClasses = Math.max(1, Math.min(3, recommendedPrograms.length)) * estimatedBatchesPerProgram;
  let suggestedScheme: string;
  if (projectedClasses >= 12) {
    suggestedScheme = "Annual Learning Partnership (Efisiensi anggaran 6–21% dengan 1 kontrak tahunan)";
  } else if (projectedClasses >= 3) {
    suggestedScheme = "Multi-Batch Program (Potongan otomatis 5–8% untuk 3–11 batch)";
  } else if (criteria.deliveryMode === "PUBLIC" && participants < 9) {
    suggestedScheme = "Pay per Participant (Kelas Publik)";
  } else {
    suggestedScheme = "Pay per Class (In-House 1–2 Batch)";
  }

  const avgDays =
    recommendedPrograms.length > 0
      ? Math.round(
          (recommendedPrograms.slice(0, 3).reduce((acc, p) => acc + p.days, 0) /
            Math.min(3, recommendedPrograms.length)) *
            10
        ) / 10
      : 2;

  const estimatedDurationLabel =
    avgDays < 1 ? `${Math.round(avgDays * 8)} Jam / program` : `${avgDays} Hari / program (indikatif)`;

  const preliminaryObjectives = Array.from(
    new Set(recommendedPrograms.slice(0, 3).flatMap((p) => p.objectives.slice(0, 2)))
  ).slice(0, 6);

  return {
    recommendedPrograms,
    suggestedFormat,
    estimatedBatchesPerProgram,
    suggestedScheme,
    estimatedDurationLabel,
    preliminaryObjectives,
  };
}
