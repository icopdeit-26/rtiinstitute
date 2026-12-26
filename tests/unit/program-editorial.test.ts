import { describe, expect, it } from "vitest";
import masterData from "../../prisma/data/master-catalog-2027.json";
import { getProgramEditorialCopy, planProgramEditorial } from "../../prisma/program-editorial";

describe("program editorial copy", () => {
  it("menyediakan revisi tujuan belajar untuk 318 program dengan hasil kerja yang tetap relevan", () => {
    const programs = masterData.programs;
    expect(programs).toHaveLength(318);
    const allowed = ["objectives", "outcomes", "prerequisite", "activities", "evaluation", "trainerQual"];
    for (const program of programs) {
      const patch = getProgramEditorialCopy(program.code);
      expect(patch.objectives?.length, program.code).toBeGreaterThan(0);
      expect(Object.keys(patch).every((key) => allowed.includes(key)), program.code).toBe(true);
      const plan = planProgramEditorial(program.code, program);
      expect(plan.skipped, program.code).toEqual([]);
      expect(plan.data, program.code).toEqual(patch);
      if (patch.outcomes) {
        expect(patch.outcomes.join(" "), program.code).toContain(program.deliverables[0]);
      }
      const revised = { ...program, ...patch };
      expect(planProgramEditorial(program.code, revised).data, program.code).toEqual({});
    }
  });

  it("menjaga perubahan editor, sekalipun bidang lain masih bisa diperbarui", () => {
    const program = masterData.programs.find((item) => item.code === "SBG-F01")!;
    const changed = { ...program, objectives: ["Tujuan baru yang telah disetujui editor."] };
    const plan = planProgramEditorial(program.code, changed);
    expect(plan.data.objectives).toBeUndefined();
    expect(plan.skipped).toContain("objectives");
    expect(plan.data.outcomes).toEqual(getProgramEditorialCopy(program.code).outcomes);
    expect(plan.before.outcomes).toEqual(program.outcomes);
  });
});
