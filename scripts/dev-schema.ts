import { spawnSync } from "node:child_process";
import path from "node:path";
import { getDatabaseUrl, isLocalDatabase } from "../src/lib/config/runtime-environment";

const operation = process.argv[2];
if (process.env.NODE_ENV === "production" || !isLocalDatabase(getDatabaseUrl())) {
  throw new Error("Perubahan skema pengembangan hanya boleh dijalankan pada database lokal nonproduksi.");
}

if (operation !== "push" && operation !== "migrate") throw new Error("Operasi pengembangan tidak dikenal.");
const command = operation === "push" ? ["db", "push"] : ["migrate", "dev"];
const result = spawnSync(process.execPath, [path.resolve("node_modules/prisma/build/index.js"), ...command], { stdio: "inherit" });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
