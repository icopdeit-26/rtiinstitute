import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const directory = process.argv[2];
for (const file of readdirSync(directory).filter((name) => name.endsWith(".json"))) {
  const { categories, audits } = JSON.parse(readFileSync(path.join(directory, file), "utf8"));
  const scores = Object.values(categories).map((item) => `${item.title} ${Math.round((item.score ?? 0) * 100)}`).join(" · ");
  const metrics = ["largest-contentful-paint", "cumulative-layout-shift", "total-blocking-time", "server-response-time"]
    .map((key) => `${key} ${audits[key]?.displayValue ?? "n/a"}`).join(" · ");
  console.log(`LIGHTHOUSE ${file}: ${scores}\n  ${metrics}`);
  for (const [title, category] of Object.entries(categories)) {
    for (const reference of category.auditRefs) {
      const audit = audits[reference.id];
      if (reference.weight > 0 && audit.score !== null && audit.score < 0.9) console.log(`  - ${title}: ${audit.id} (${audit.displayValue ?? audit.score})`);
    }
  }
}
