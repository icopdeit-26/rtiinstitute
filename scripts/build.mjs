import { spawnSync } from "node:child_process";
import path from "node:path";

const rootDir = process.cwd();
const cpuLimitPreload = "./scripts/limit-build-cpus.cjs";
const existingNodeOptions = process.env.NODE_OPTIONS ? `${process.env.NODE_OPTIONS} ` : "";
const buildEnv = {
  ...process.env,
  // Limit native Rust/Tokio/libuv thread pools so shared-hosting LVE/NPROC limits do not abort the build.
  NEXT_BUILD_CPUS: process.env.NEXT_BUILD_CPUS || "1",
  TOKIO_WORKER_THREADS: process.env.TOKIO_WORKER_THREADS || "1",
  RAYON_NUM_THREADS: process.env.RAYON_NUM_THREADS || "1",
  UV_THREADPOOL_SIZE: process.env.UV_THREADPOOL_SIZE || "2",
  NEXT_TELEMETRY_DISABLED: process.env.NEXT_TELEMETRY_DISABLED || "1",
};

function runNodeScript(relativeScriptPath, args, extraEnv = {}) {
  const scriptPath = path.join(rootDir, relativeScriptPath);
  const result = spawnSync(process.execPath, [scriptPath, ...args], {
    cwd: rootDir,
    env: { ...buildEnv, ...extraEnv },
    stdio: "inherit",
  });
  if (result.error) {
    console.error(`Failed to execute ${relativeScriptPath}:`, result.error);
    process.exit(1);
  }
  if (result.signal) {
    console.error(`Process ${relativeScriptPath} terminated by signal ${result.signal}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

runNodeScript("node_modules/prisma/build/index.js", ["generate"]);
runNodeScript("node_modules/next/dist/bin/next", ["build", "--webpack"], {
  NODE_OPTIONS: `${existingNodeOptions}--require ${cpuLimitPreload}`.trim(),
});
