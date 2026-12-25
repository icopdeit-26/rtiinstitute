import { pathToFileURL } from "node:url";

const origin = "https://rtiinstitute.id";

function requireCondition(condition, message) {
  if (!condition) throw new Error(message);
}

// GET-only checks: never submit credentials, reset requests, or prospect data.
export async function verifyLiveOperations(fetcher = fetch) {
  const failures = [];
  async function check(label, checkFn) {
    try {
      await checkFn();
      console.log("PASS", label);
    } catch (error) {
      failures.push(label);
      console.error("FAIL", label, error instanceof Error ? error.message : "UnknownError");
    }
  }

  async function get(path) {
    return fetcher(origin + path, {
      headers: { "User-Agent": "RTI-OperationsSmoke/1.0" },
      redirect: "manual",
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });
  }

  await check("Application readiness", async () => {
    const response = await get("/api/health");
    requireCondition(response.status === 200, "Health HTTP " + response.status);
    requireCondition(/\bno-store\b/i.test(response.headers.get("cache-control") ?? ""), "Health must not be cached");
    const payload = await response.json();
    requireCondition(payload?.ok === true, "Application not ready");
  });

  await check("Public homepage security headers", async () => {
    const response = await get("/");
    try {
      requireCondition(response.status === 200, "Homepage HTTP " + response.status);
      requireCondition(response.headers.get("x-content-type-options")?.toLowerCase() === "nosniff", "Missing nosniff");
      requireCondition(response.headers.get("x-frame-options")?.toUpperCase() === "DENY", "Missing frame protection");
      const hsts = response.headers.get("strict-transport-security") ?? "";
      requireCondition(Number(hsts.match(/\bmax-age=(\d+)/i)?.[1] ?? 0) >= 31536000, "Missing or insufficient HSTS");
      const body = await response.text();
      requireCondition(/RTI Institute/i.test(body), "Public homepage brand missing");
    } finally {
      if (!response.bodyUsed) await response.body?.cancel();
    }
  });

  await check("Admin authentication boundary", async () => {
    const response = await get("/admin");
    try {
      requireCondition([301, 302, 303, 307, 308].includes(response.status), "Protected route did not redirect");
      const location = response.headers.get("location");
      requireCondition(location, "Missing redirect location");
      const target = new URL(location, origin);
      requireCondition(target.origin === origin && target.pathname === "/admin/login", "Unexpected login destination");
    } finally {
      await response.body?.cancel();
    }
  });

  for (const path of ["/admin/login", "/admin/forgot-password"]) {
    await check("Public recovery page " + path, async () => {
      const response = await get(path);
      try {
        requireCondition(response.status === 200, "HTTP " + response.status);
        const body = await response.text();
        const robotsTags = (body.match(/<meta\b[^>]*>/gi) ?? []).filter(tag => /name\s*=\s*["']robots["']/i.test(tag));
        requireCondition(/\bnoindex\b/i.test(response.headers.get("x-robots-tag") ?? "") ||
          robotsTags.some(tag => /\bnoindex\b/i.test(tag)), "Admin page index protection missing");
      } finally {
        if (!response.bodyUsed) await response.body?.cancel();
      }
    });
  }

  return failures;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if ((await verifyLiveOperations()).length) process.exitCode = 1;
}
