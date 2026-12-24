import assert from "node:assert/strict";
import { test } from "node:test";
import { verifyLiveOperations } from "./verify-live-operations.mjs";

function healthyResponse(url) {
  const path = new URL(url).pathname;
  if (path === "/api/health") return Response.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
  if (path === "/admin") return new Response(null, { status: 307, headers: { Location: "/admin/login" } });
  if (path.startsWith("/admin/")) return new Response('<meta name="robots" content="noindex,nofollow">');
  return new Response("RTI Institute", { headers: {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Strict-Transport-Security": "max-age=31536000",
  } });
}

test("healthy deployment passes all read-only checks", async () => {
  const calls = [];
  const fetcher = async (url, options) => {
    calls.push({ url, options });
    return healthyResponse(url);
  };
  assert.deepEqual(await verifyLiveOperations(fetcher), []);
  assert.equal(calls.length, 5);
  assert.ok(calls.every(({ options }) => !options.method && options.redirect === "manual" && !options.body));
});

test("unhealthy readiness and unexpected admin access are reported", async () => {
  const fetcher = async url => {
    if (url.endsWith("/api/health")) return Response.json({ ok: false }, { status: 503 });
    if (url.endsWith("/admin")) return new Response("protected content");
    return healthyResponse(url);
  };
  assert.deepEqual(await verifyLiveOperations(fetcher), [
    "Application readiness",
    "Admin authentication boundary",
  ]);
});

test("cross-origin login redirects are rejected", async () => {
  const fetcher = async url => url.endsWith("/admin")
    ? new Response(null, { status: 302, headers: { Location: "https://example.invalid/admin/login" } })
    : healthyResponse(url);
  assert.deepEqual(await verifyLiveOperations(fetcher), ["Admin authentication boundary"]);
});
