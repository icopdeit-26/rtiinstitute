import { describe, expect, it } from "vitest";
import syllabi from "../../prisma/data/syllabi-2027.json";
import { syllabusMethodLabel, syllabusTopicLabel } from "@/lib/catalog/syllabus-copy";

describe("syllabus presentation", () => {
  it("translates only known display labels", () => {
    expect(syllabusMethodLabel("Role-play dan umpan balik")).toBe("Simulasi peran dan umpan balik");
    expect(syllabusMethodLabel("Coaching khusus")).toBe("Coaching khusus");
    expect(syllabusTopicLabel("Keluaran: ICAAP Workbook")).toBe("Hasil kerja: ICAAP Workbook");
    expect(syllabusTopicLabel("Keluaran data model")).toBe("Keluaran data model");
  });

  it("preserves every technical topic and the exact named result across the reference syllabi", () => {
    for (const sessions of Object.values(syllabi)) {
      for (const session of sessions) {
        for (const topic of session.subtopics) {
          const shown = syllabusTopicLabel(topic);
          expect(shown).toBe(topic.startsWith("Keluaran: ") ? topic.replace(/^Keluaran: /, "Hasil kerja: ") : topic);
        }
        expect(syllabusMethodLabel(session.method)).toBe(session.method === "Role-play dan umpan balik" ? "Simulasi peran dan umpan balik" : session.method);
      }
    }
  });
});
