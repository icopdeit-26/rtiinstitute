import masterData from "./data/master-catalog-2027.json";
import editorialData from "./data/program-editorial-2027.json";

export interface ProgramEditorialFields {
  objectives: string[];
  outcomes: string[];
  prerequisite: string;
  activities: string;
  evaluation: string;
  trainerQual: string;
}
export type ProgramEditorialPatch = Partial<ProgramEditorialFields>;

const fields = ["objectives", "outcomes", "prerequisite", "activities", "evaluation", "trainerQual"] as const;
const baselineByCode = new Map(masterData.programs.map((p) => [p.code, p]));
const editorialByCode: Record<string, ProgramEditorialPatch> = editorialData;
const sameValue = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function getProgramEditorialCopy(code: string): ProgramEditorialPatch {
  return editorialByCode[code] ?? {};
}

/** Compare against the catalog baseline field by field. An editor's newer copy always wins. */
export function planProgramEditorial(code: string, current: ProgramEditorialFields) {
  const baseline = baselineByCode.get(code);
  const desired = getProgramEditorialCopy(code);
  const data: ProgramEditorialPatch = {};
  const before: ProgramEditorialPatch = {};
  const skipped: Array<keyof ProgramEditorialFields> = [];
  const alreadyCurrent: Array<keyof ProgramEditorialFields> = [];
  if (!baseline) return { data, before, skipped, alreadyCurrent };

  function compareField<K extends keyof ProgramEditorialFields>(field: K) {
    const proposed = desired[field];
    if (proposed === undefined) return;
    if (sameValue(current[field], proposed)) {
      alreadyCurrent.push(field);
    } else if (baseline && sameValue(current[field], baseline[field])) {
      data[field] = proposed;
      before[field] = current[field];
    } else {
      skipped.push(field);
    }
  }
  for (const field of fields) compareField(field);
  return { data, before, skipped, alreadyCurrent };
}

/** Public details may render approved copy while database reconciliation is pending.
 * Unknown records and edited fields retain their stored value. Never writes to the database.
 */
export function projectPublicProgramEditorial<T extends ProgramEditorialFields & { code: string }>(program: T): T {
  return { ...program, ...planProgramEditorial(program.code, program).data };
}
