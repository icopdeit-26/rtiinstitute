import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const directory = process.argv[2];
const runs = Map.groupBy(readdirSync(directory).filter((name) => name.endsWith(".json")), (name) => name.split(".")[0]);
for (const [page, files] of runs) {
  const reports = files
    .map((file) => JSON.parse(readFileSync(path.join(directory, file), "utf8")))
    .filter((report) => report.categories.performance?.score != null)
    .sort((a, b) => a.categories.performance.score - b.categories.performance.score);
  if (!reports.length) { console.log(`LIGHTHOUSE ${page}: tidak ada hasil`); process.exitCode = 1; continue; }
  const { categories, audits } = reports[Math.floor(reports.length / 2)];
  const scores = Object.values(categories).map((item) => `${item.title} ${Math.round((item.score ?? 0) * 100)}`).join(" · ");
  const metrics = ["largest-contentful-paint", "cumulative-layout-shift", "total-blocking-time"].map((key) => `${key} ${audits[key]?.displayValue ?? "n/a"}`).join(" · ");
  const all = reports.map((report) => Math.round(report.categories.performance.score * 100)).join("/");
  console.log(`LIGHTHOUSE ${page} (median dari ${reports.length}; performance ${all}): ${scores}\n  ${metrics}`);
  for (const [title, category] of Object.entries(categories)) {
    for (const reference of category.auditRefs) {
      const audit = audits[reference.id];
      if (reference.weight > 0 && audit.score !== null && audit.score < 0.9) console.log(`  - ${title}: ${audit.id} (${audit.displayValue ?? audit.score})`);
    }
  }
  const minimum = { performance: 90, accessibility: 95, "best-practices": 95, seo: 95 };
  for (const [key, target] of Object.entries(minimum)) {
    if (Math.round((categories[key]?.score ?? 0) * 100) < target) { console.log(`  GAGAL ${key} < ${target}`); process.exitCode = 1; }
  }
  const parts = [];
  JSON.stringify(audits["lcp-breakdown-insight"]?.details ?? {}, (key, value) => {
    if (value?.snippet) parts.push(value.snippet.slice(0, 160));
    if (value?.subpart && value?.duration) parts.push(`${value.subpart} ${Math.round(value.duration.value ?? value.duration)}ms`);
    return value;
  });
  console.log(`  LCP: ${parts.join(" | ")} | FCP ${audits["first-contentful-paint"]?.displayValue}`);
  const requests = (audits["network-requests"]?.details?.items ?? []).filter((item) => ["Font", "Stylesheet", "Script", "Document"].includes(item.resourceType));
  const totals = Object.groupBy(requests, (item) => item.resourceType);
  console.log(`  transfer: ${Object.entries(totals).map(([type, items]) => `${type} ${items.length}x ${Math.round(items.reduce((sum, item) => sum + item.transferSize, 0) / 1024)}KB`).join(", ")}`);
  const work = (audits["mainthread-work-breakdown"]?.details?.items ?? []).slice(0, 4).map((item) => `${item.groupLabel} ${Math.round(item.duration)}ms`);
  console.log(`  thread utama: ${work.join(", ")}`);
}
