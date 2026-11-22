import fs from "node:fs";
import path from "node:path";
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const ROOT_DIR = process.cwd();
const GIT_DIR = path.join(ROOT_DIR, ".git");
const PID_FILE = path.join(GIT_DIR, "auto-sync.pid");
const LOG_FILE = path.join(GIT_DIR, "auto-sync.log");

const IGNORED_SEGMENTS = new Set([
  ".git",
  "node_modules",
  ".next",
  "out",
  ".pglite-data",
  ".rti-production-stage",
  "coverage",
]);

const IGNORED_PREFIXES = [
  ".rti-release-backup-",
  "public/uploads/",
  "storage/training-kits/",
];

const IGNORED_EXTENSIONS = [".log", ".tsbuildinfo", ".dump"];

function parseArgs(argv) {
  const flags = new Set();
  const values = {};
  for (const arg of argv) {
    if (arg.startsWith("--") && arg.includes("=")) {
      const [key, value] = arg.slice(2).split("=", 2);
      values[key] = value;
    } else if (arg.startsWith("--")) {
      flags.add(arg.slice(2));
    }
  }
  return { flags, values };
}

function formatTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function log(message) {
  console.log(`[git-auto-sync ${formatTimestamp()}] ${message}`);
}

function logError(message) {
  console.error(`[git-auto-sync ${formatTimestamp()}] ${message}`);
}

function isProcessRunning(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err?.code === "EPERM";
  }
}

function readExistingPid() {
  if (!fs.existsSync(PID_FILE)) return null;
  const raw = fs.readFileSync(PID_FILE, "utf8").trim();
  const pid = Number.parseInt(raw, 10);
  if (!Number.isInteger(pid)) return null;
  return pid;
}

function removePidFileIfOwned() {
  try {
    if (readExistingPid() === process.pid) {
      fs.unlinkSync(PID_FILE);
    }
  } catch {
    // Ignore cleanup errors on exit.
  }
}

function isIgnoredPath(filename) {
  if (!filename) return false;
  const normalized = filename.replace(/\\/g, "/").replace(/^\.\/+/, "");
  if (!normalized) return false;

  const segments = normalized.split("/");
  if (segments.some((segment) => IGNORED_SEGMENTS.has(segment))) {
    return true;
  }
  if (segments.some((segment) => segment.startsWith(".env") && segment !== ".env.example")) {
    return true;
  }
  if (IGNORED_PREFIXES.some((prefix) => normalized.startsWith(prefix))) {
    return true;
  }
  if (IGNORED_EXTENSIONS.some((ext) => normalized.endsWith(ext))) {
    return true;
  }
  return false;
}

function isGitOperationInProgress() {
  const markers = [
    "index.lock",
    "MERGE_HEAD",
    "REBASE_HEAD",
    "CHERRY_PICK_HEAD",
    "BISECT_LOG",
    "rebase-merge",
    "rebase-apply",
  ];
  return markers.some((marker) => fs.existsSync(path.join(GIT_DIR, marker)));
}

async function runGit(args, extraEnv = {}) {
  const env = {
    ...process.env,
    GIT_TERMINAL_PROMPT: "0",
    GCM_INTERACTIVE: "never",
    ...extraEnv,
  };
  return execFileAsync("git", args, {
    cwd: ROOT_DIR,
    env,
    windowsHide: true,
    maxBuffer: 10 * 1024 * 1024,
  });
}

async function getCurrentBranch() {
  const { stdout } = await runGit(["symbolic-ref", "--short", "HEAD"]);
  return stdout.trim();
}

async function hasRemoteOrigin() {
  try {
    const { stdout } = await runGit(["remote", "get-url", "origin"]);
    return Boolean(stdout.trim());
  } catch {
    return false;
  }
}

async function getChangedFiles() {
  const { stdout } = await runGit(["status", "--porcelain"]);
  if (!stdout.trim()) return [];
  return stdout
    .split(/\r?\n/)
    .filter((line) => line.length >= 4)
    .map((line) => line.slice(3).trim().replace(/^"|"$/g, ""));
}

async function getUnpushedCount() {
  try {
    const { stdout } = await runGit(["rev-list", "--count", "@{u}..HEAD"]);
    return { hasUpstream: true, count: Number.parseInt(stdout.trim(), 10) || 0 };
  } catch {
    return { hasUpstream: false, count: 1 };
  }
}

function buildCommitMessage(files) {
  const preview = files.slice(0, 3).join(", ");
  const extra = files.length > 3 ? `, +${files.length - 3} file lainnya` : "";
  return `auto-sync: ${formatTimestamp()} (${preview}${extra})`;
}

async function pushWithRecovery(branch, hasUpstream) {
  const pushArgs = hasUpstream ? ["push", "origin", branch] : ["push", "-u", "origin", branch];
  try {
    await runGit(pushArgs);
    return { pushed: true };
  } catch (err) {
    const stderr = `${err?.stderr || ""}\n${err?.message || ""}`;
    if (/non-fast-forward|fetch first|rejected/i.test(stderr)) {
      log("Remote lebih baru, mencoba pull --rebase sebelum push ulang...");
      try {
        await runGit(["pull", "--rebase", "origin", branch]);
        await runGit(pushArgs);
        return { pushed: true };
      } catch (rebaseErr) {
        try {
          await runGit(["rebase", "--abort"]);
        } catch {
          // Ignore if no rebase is active.
        }
        return {
          pushed: false,
          reason: `Gagal rebase otomatis: ${(rebaseErr?.stderr || rebaseErr?.message || "").trim()}`,
        };
      }
    }
    return {
      pushed: false,
      reason: stderr.trim(),
    };
  }
}

let syncing = false;
let syncAgainRequested = false;

async function syncNow(trigger = "manual") {
  if (syncing) {
    syncAgainRequested = true;
    return false;
  }

  if (isGitOperationInProgress()) {
    log("Operasi git lain sedang berjalan; sinkronisasi ditunda.");
    return false;
  }

  syncing = true;
  try {
    if (!(await hasRemoteOrigin())) {
      logError("Remote 'origin' belum dikonfigurasi.");
      return false;
    }

    let branch;
    try {
      branch = await getCurrentBranch();
    } catch {
      log("HEAD sedang detached; sinkronisasi dilewati.");
      return false;
    }

    const changedFiles = await getChangedFiles();
    if (changedFiles.length > 0) {
      await runGit(["add", "-A"]);
      const stagedCheck = await runGit(["diff", "--cached", "--name-only"]);
      const stagedFiles = stagedCheck.stdout
        .split(/\r?\n/)
        .map((f) => f.trim())
        .filter(Boolean);

      if (stagedFiles.length > 0) {
        const message = buildCommitMessage(stagedFiles);
        await runGit(["commit", "-m", message], { RTI_SKIP_POST_COMMIT_PUSH: "1" });
        log(`Commit dibuat (${trigger}): ${message}`);
      }
    }

    const upstream = await getUnpushedCount();
    if (upstream.count > 0 || !upstream.hasUpstream) {
      const result = await pushWithRecovery(branch, upstream.hasUpstream);
      if (result.pushed) {
        log(`Berhasil push ke origin/${branch}.`);
        return true;
      }
      logError(`Push gagal (akan dicoba lagi): ${result.reason}`);
      return false;
    }

    return true;
  } catch (err) {
    logError(`Error sinkronisasi: ${(err?.stderr || err?.message || String(err)).trim()}`);
    return false;
  } finally {
    syncing = false;
    if (syncAgainRequested) {
      syncAgainRequested = false;
      setTimeout(() => {
        void syncNow("queued");
      }, 1000);
    }
  }
}

function handleStatus() {
  const pid = readExistingPid();
  if (pid && isProcessRunning(pid)) {
    console.log(`git-auto-sync AKTIF (PID: ${pid})`);
  } else {
    console.log("git-auto-sync TIDAK AKTIF");
  }
  if (fs.existsSync(LOG_FILE)) {
    const lines = fs.readFileSync(LOG_FILE, "utf8").trim().split(/\r?\n/);
    const tail = lines.slice(-10);
    if (tail.length > 0 && tail[0] !== "") {
      console.log("\nLog terakhir:");
      for (const line of tail) {
        console.log(`  ${line}`);
      }
    }
  }
}

function handleStop() {
  const pid = readExistingPid();
  if (!pid || !isProcessRunning(pid)) {
    if (fs.existsSync(PID_FILE)) {
      fs.unlinkSync(PID_FILE);
    }
    console.log("git-auto-sync tidak sedang berjalan.");
    return;
  }
  try {
    process.kill(pid, "SIGTERM");
    console.log(`Menghentikan git-auto-sync (PID: ${pid})...`);
  } catch (err) {
    console.error(`Gagal menghentikan PID ${pid}:`, err?.message || err);
    process.exitCode = 1;
  }
}

function handleDaemonStart(debounceMs, intervalMs) {
  const existingPid = readExistingPid();
  if (existingPid && isProcessRunning(existingPid)) {
    console.log(`git-auto-sync sudah berjalan di background (PID: ${existingPid}).`);
    return;
  }

  const outFd = fs.openSync(LOG_FILE, "a");
  const child = spawn(
    process.execPath,
    [
      path.join(ROOT_DIR, "scripts", "git-auto-sync.mjs"),
      `--debounce=${debounceMs}`,
      `--interval=${intervalMs}`,
    ],
    {
      cwd: ROOT_DIR,
      detached: true,
      windowsHide: true,
      stdio: ["ignore", outFd, outFd],
    },
  );
  child.unref();
  fs.closeSync(outFd);
  console.log(`git-auto-sync berjalan di background (PID: ${child.pid}). Log: ${LOG_FILE}`);
}

async function startWatcher(debounceMs, intervalMs) {
  const existingPid = readExistingPid();
  if (existingPid && existingPid !== process.pid && isProcessRunning(existingPid)) {
    log(`Instance lain sudah berjalan (PID: ${existingPid}). Keluar.`);
    process.exit(0);
  }

  fs.writeFileSync(PID_FILE, `${process.pid}\n`, "utf8");
  process.on("exit", removePidFileIfOwned);

  log(`Watcher dimulai di ${ROOT_DIR} (debounce=${debounceMs}ms, interval=${intervalMs}ms)`);

  let debounceTimer = null;
  const scheduleSync = (changedPath) => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      void syncNow(changedPath ? `watch:${changedPath}` : "watch");
    }, debounceMs);
  };

  const watcher = fs.watch(ROOT_DIR, { recursive: true }, (_eventType, filename) => {
    if (!filename) return;
    const normalized = String(filename).replace(/\\/g, "/");
    if (isIgnoredPath(normalized)) return;
    scheduleSync(normalized);
  });

  watcher.on("error", (err) => {
    logError(`Watcher error: ${err?.message || err}`);
  });

  const intervalTimer = setInterval(() => {
    void syncNow("periodic");
  }, intervalMs);

  const shutdown = () => {
    log("Menghentikan git-auto-sync...");
    if (debounceTimer) clearTimeout(debounceTimer);
    clearInterval(intervalTimer);
    watcher.close();
    removePidFileIfOwned();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  await syncNow("startup");
}

async function main() {
  if (!fs.existsSync(GIT_DIR)) {
    console.error("Folder ini bukan repository git (.git tidak ditemukan).");
    process.exit(1);
  }

  const { flags, values } = parseArgs(process.argv.slice(2));
  const debounceMs = Number(values.debounce || process.env.GIT_AUTOSYNC_DEBOUNCE_MS || 5000);
  const intervalMs = Number(values.interval || process.env.GIT_AUTOSYNC_INTERVAL_MS || 30000);

  if (flags.has("status")) {
    handleStatus();
    return;
  }
  if (flags.has("stop")) {
    handleStop();
    return;
  }
  if (flags.has("daemon")) {
    handleDaemonStart(debounceMs, intervalMs);
    return;
  }
  if (flags.has("once")) {
    const ok = await syncNow("once");
    process.exit(ok ? 0 : 1);
  }

  await startWatcher(debounceMs, intervalMs);
}

main().catch((err) => {
  logError(err?.stack || err?.message || String(err));
  process.exit(1);
});
