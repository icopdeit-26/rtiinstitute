import type { PlannerProgramInput } from "./recommendations";

export interface AnnualRow {
  code: string; title: string; academy: string; period: string; quarter: number; days: number; participants: number; batches: number; objectives: string[];
}
export function annualPlanRows(programs: PlannerProgramInput[], year: number, startMonth: number, participants: number, mode: string): AnnualRow[] {
  const count = Math.min(2000, Math.max(1, Math.floor(participants || 1)));
  const start = Math.min(12, Math.max(1, Math.floor(startMonth || 1)));
  const safeYear = Math.min(2100, Math.max(2026, Math.floor(year || 2027)));
  return programs.map((p, i) => {
    const month = start + Math.floor(i * (13 - start) / Math.max(1, programs.length));
    return { code: p.code, title: p.titleId, academy: p.academyShortName, period: safeYear + "-" + String(month).padStart(2, "0"), quarter: Math.ceil(month / 3), days: p.days, participants: count, batches: mode === "PUBLIC" ? 1 : Math.ceil(count / 30), objectives: p.objectives };
  });
}
export function annualBudget(rows: AnnualRow[], unitCost: number, extras: number, mode: string) {
  const valid = (n: number) => Number.isFinite(n) && n >= 0 ? Math.min(n, 1e12) : 0;
  const unit = valid(unitCost), extra = valid(extras);
  const lines = rows.map(row => ({ ...row, cost: unit * (mode === "PUBLIC" ? row.participants : row.batches) + extra * row.batches }));
  const total = lines.reduce((n, row) => n + row.cost, 0);
  const seats = rows.reduce((n, row) => n + row.participants, 0);
  const classDays = rows.reduce((n, row) => n + row.days * row.batches, 0);
  return { lines, total, seats, classDays, perSeat: seats ? total / seats : 0, perDay: classDays ? total / classDays : 0, quarters: [1,2,3,4].map(q => lines.filter(r => r.quarter === q).reduce((n,r) => n + r.cost,0)) };
}
export function csvCell(value: string | number): string {
  const raw = String(value);
  const trimmed = Array.from(raw).findIndex(c => c.charCodeAt(0) > 32 && c.trim() !== "");
  const first = trimmed < 0 ? "" : Array.from(raw)[trimmed];
  const safe = typeof value === "string" && (["=", "+", "@", "-"].includes(first) || raw.startsWith("\t") || raw.startsWith("\r") || raw.startsWith("\n")) ? "'" + raw : raw;
  return '"' + safe.replace(/"/g, '""') + '"';
}
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}
