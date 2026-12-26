import { describe, expect, it } from "vitest";
import { annualPlanRows, annualBudget, csvCell, escapeHtml } from "../../src/lib/planner/annual-plan";
import { analyticsPagePath } from "../../src/lib/analytics/events";
import type { PlannerProgramInput } from "../../src/lib/planner/recommendations";
const program: PlannerProgramInput = {code:"GRC-1",slug:"grc",titleId:"Risk",taglineId:"Risk",level:"BASIC",days:2,formats:["INHOUSE"],objectives:["Learn"],academyCode:"GRC",academyShortName:"Risk",isFlagship:false,popularityScore:0};
describe("annual plan", () => {
  it("computes batches, quarter and per-seat investment", () => {
    const rows = annualPlanRows([program],2027,4,61,"INHOUSE");
    expect(rows[0]).toMatchObject({period:"2027-04",quarter:2,batches:3});
    const b = annualBudget(rows,100,10,"INHOUSE");
    expect(b.total).toBe(330); expect(b.quarters).toEqual([0,330,0,0]); expect(b.seats).toBe(61); expect(b.classDays).toBe(6);
  });
  it("calculates public fees per participant",()=>expect(annualBudget(annualPlanRows([program],2027,1,10,"PUBLIC"),100,0,"PUBLIC").total).toBe(1000));
  it("handles no programs and protects exports",()=>{expect(annualBudget([],100,0,"INHOUSE").perSeat).toBe(0);expect(csvCell("=1+1")).toBe("\"'=1+1\"");expect(escapeHtml("<script>")).toBe("&lt;script&gt;");});
  it("does not expose raw or administrative routes to analytics",()=>{expect(analyticsPagePath("/program/budi@example.com")).toBe("/program/detail");expect(analyticsPagePath("/admin/prospek/private")).toBeNull();expect(analyticsPagePath("/hrd-planner?email=test")).toBeNull();});
});
