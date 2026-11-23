import assert from "node:assert/strict";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { once } from "node:events";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, rmdir } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { authenticator } from "otplib";

const run = promisify(execFile);

async function main() {
  const database = URL.parse(process.env.DATABASE_URL ?? "");
  assert.ok(
    process.env.RTI_VERIFY_TEST_DB === "1" && database &&
    ["127.0.0.1", "localhost", "[::1]"].includes(database.hostname) && database.pathname === "/rti_verify",
    "Acceptance requires explicit opt-in and a local disposable PostgreSQL database named rti_verify.",
  );
  const canonical = "https://rti.example.invalid";
  const relay = "https://relay.example.invalid/acceptance";
  const key = randomBytes(32).toString("hex");
  const workerToken = randomBytes(32).toString("hex");
  const relaySecret = randomBytes(32).toString("hex");
  Object.assign(process.env, {
    NODE_ENV: "production",
    NEXT_TELEMETRY_DISABLED: "1",
    NEXT_PUBLIC_SITE_URL: canonical,
    RTI_PUBLIC_INDEXING: "0",
    RTI_TRUST_IP_HEADER: "x-rti-client-ip",
    RTI_INGRESS_SHARED_SECRET: key,
    AUTH_RATE_LIMIT_SECRET: randomBytes(32).toString("hex"),
    TOTP_ENCRYPTION_KEY: randomBytes(32).toString("hex"),
    PRICE_ACCESS_SECRET: randomBytes(32).toString("hex"),
    RTI_NOTIFICATION_WORKER_TOKEN: workerToken,
    RTI_NOTIFICATION_WEBHOOK_SECRET: relaySecret,
    RTI_NOTIFICATION_WEBHOOK_URL: relay,
  });

  const { default: next } = await import("next");
  const { prisma } = await import("../src/lib/db/prisma");
  const nextApp = next({ dev: false, dir: process.cwd(), hostname: "127.0.0.1" });
  const handle = nextApp.getRequestHandler();
  const server = createServer((req, res) => void handle(req, res));
  const originalFetch = globalThis.fetch;
  const attempts = new Map<string, number>();
  let pauseRelay = true;
  globalThis.fetch = async (input, options) => {
    if (new URL(input instanceof Request ? input.url : input).href !== relay) return originalFetch(input, options);
    const request = new Request(input, options);
    const body = await request.text();
    const timestamp = request.headers.get("x-rti-timestamp");
    const expectedSignature = createHmac("sha256", relaySecret).update(`${timestamp}.${body}`).digest("hex");
    assert.equal(request.headers.get("x-rti-signature"), `sha256=${expectedSignature}`);
    assert.deepEqual(Object.keys(JSON.parse(body)).sort(), ["kind", "reference_code"]);
    const jobId = request.headers.get("idempotency-key");
    assert.ok(jobId);
    attempts.set(jobId, (attempts.get(jobId) ?? 0) + 1);
    return new Response(null, { status: pauseRelay ? 503 : 204 });
  };

  try {
    await nextApp.prepare();
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    assert.ok(address && typeof address === "object");
    const loopback = `http://127.0.0.1:${address.port}`;
    const request = (route: string, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      headers.set("x-rti-client-ip", "192.0.2.33");
      headers.set("x-rti-ingress-key", key);
      return originalFetch(loopback + route, { redirect: "manual", ...init, headers, signal: AbortSignal.timeout(20_000) });
    };
    const json = (body: object, headers: HeadersInit = {}, method = "POST"): RequestInit => ({
      method,
      headers: { "Content-Type": "application/json", Origin: canonical, ...headers },
      body: JSON.stringify(body),
    });
    const responseCookie = (response: Response) => {
      const [cookie] = response.headers.getSetCookie();
      assert.match(cookie, /Secure/i);
      assert.match(cookie, /HttpOnly/i);
      assert.match(cookie, /SameSite=Lax/i);
      return cookie.split(";", 1)[0];
    };
    assert.equal((await prisma.program.count({ where: { deletedAt: null, status: "PUBLISHED" } })), 306);
    assert.equal((await originalFetch(loopback + "/api/health")).status, 503);
    assert.equal((await request("/api/health")).status, 503, "No provisioned staff");
    const password = randomBytes(24).toString("hex");
    const email = "acceptance-admin@example.invalid";
    const dir = await mkdtemp(path.join(tmpdir(), "rti-enrollment-"));
    const file = path.join(dir, "factor.txt");
    let factor: string;
    try {
      await run(process.execPath, ["--import", "tsx", "scripts/provision-admin.ts"], {
        env: {
          ...process.env, RTI_ADMIN_EMAIL: email, RTI_ADMIN_NAME: "Acceptance Administrator",
          RTI_ADMIN_ROLE: "SUPER_ADMIN", RTI_ADMIN_PASSWORD: password, RTI_ADMIN_ENROLLMENT_FILE: file,
        },
        timeout: 15_000,
      });
      const enrollment = await readFile(file, "utf8");
      const secret = enrollment.match(/^Kunci pendaftaran: ([A-Z2-7]+)$/m)?.[1];
      assert.ok(secret, "Provisioning generated a private TOTP enrollment");
      factor = secret;
    } finally {
      await rm(file, { force: true });
      await rmdir(dir);
    }
    const admin = await prisma.user.findUniqueOrThrow({ where: { email }, select: { id: true, email: true } });
    assert.equal((await request("/api/health")).status, 503, "Enrollment is awaiting MFA");
    const first = await request("/api/auth/login", json({ email: admin.email, password }));
    assert.equal(first.status, 200);
    const pending = responseCookie(first);
    const second = await request("/api/auth/verify-2fa", json({ code: authenticator.generate(factor) }, { Cookie: pending }));
    assert.equal(second.status, 200);
    const cookie = responseCookie(second);
    assert.notEqual(cookie, pending);
    assert.equal(await prisma.adminSession.count({ where: { userId: admin.id, totpVerified: true } }), 1);
    assert.equal((await request("/api/health")).status, 200);

    for (const route of ["/", "/program", "/tna", "/privasi", "/hrd-planner", "/insight", "/dokumen"]) {
      const page = await request(route);
      assert.equal(page.status, 200, route);
      assert.match(page.headers.get("content-security-policy") ?? "", /nonce-/i);
      assert.match(page.headers.get("cache-control") ?? "", /no-store/i);
      await page.text();
    }
    const tracked = "/?utm_source=uji";
    assert.ok(!(await request(tracked)).headers.getSetCookie().some(value => value.startsWith("rti_utm=")));
    const consentData = { essential: true, analytics: true, marketing: false };
    const consentOn = await request("/api/consent", json({ categories: consentData }));
    assert.equal(consentOn.status, 200);
    const policyCookies = consentOn.headers.getSetCookie().map(value => value.split(";", 1)[0]).join("; ");
    const attributed = await request(tracked, { headers: { Cookie: policyCookies } });
    assert.ok(attributed.headers.getSetCookie().some(value => value.startsWith("rti_utm=")));
    const consentOff = await request("/api/consent", json({
      categories: { ...consentData, analytics: false },
    }, { Cookie: policyCookies }));
    assert.equal(consentOff.status, 200);
    assert.ok(consentOff.headers.getSetCookie().some(value => /^rti_utm=.*max-age=0/i.test(value)));
    assert.equal(await prisma.consentRecord.count({ where: { revokedAt: { not: null }, sessionId: { startsWith: "sid_" } } }), 1);

    const canonicalContact = await prisma.contact.create({
      data: { email: "acceptance-contact@example.invalid", name: "Canonical Contact", whatsapp: "628000000001", consentFlagsJson: { existing: true } },
    });
    const base = {
      organization: "Lembaga Sintetis", email: canonicalContact.email, whatsapp: "628000000002", pdpConsent: true,
    };
    const topic = { ...base, name: "Pemohon Uji", unitName: "Kepala Audit", topicTitle: "Pelatihan penerimaan", location: "Jakarta" };
    const topicKey = randomUUID();
    const repeated = () => request("/api/requests/topic", json(topic, { "Idempotency-Key": topicKey }));
    const duplicates = await Promise.all([repeated(), repeated()]);
    assert.deepEqual(duplicates.map(response => response.status), [201, 201]);
    const [a, b] = await Promise.all(duplicates.map(response => response.json()));
    assert.equal(a.requestCode, b.requestCode);
    assert.equal((await request("/api/requests/topic", json({
      ...topic, topicTitle: "Pengajuan yang berbeda",
    }, { "Idempotency-Key": topicKey }))).status, 409);
    assert.equal((await request("/api/requests/topic", json({ ...topic, pdpConsent: false }))).status, 400);
    const tna = await request("/api/requests/tna", json({
      ...base, picName: "Pemohon Uji", picTitle: "Kepala Audit", directorate: "Direktorat Audit",
      programs: [{ title: "Audit berbasis risiko" }],
    }, { "Idempotency-Key": randomUUID() }));
    assert.equal(tna.status, 201);
    const unlock = await request("/api/pricing/unlock", json({
      ...base, name: "Pemohon Uji", title: "Kepala Audit",
    }, { "Idempotency-Key": randomUUID() }));
    assert.equal(unlock.status, 200);
    assert.equal(await prisma.publicLeadSubmission.count(), 3);
    const protectedContact = await prisma.contact.findUniqueOrThrow({ where: { id: canonicalContact.id } });
    assert.equal(protectedContact.name, canonicalContact.name);
    assert.equal(protectedContact.whatsapp, canonicalContact.whatsapp);
    assert.deepEqual(protectedContact.consentFlagsJson, canonicalContact.consentFlagsJson);
    const allIntake = await prisma.publicLeadSubmission.findMany({ include: { consent: true } });
    assert.ok(allIntake.every(row => row.consent.policyVersion && row.consent.consentedAt && row.email === canonicalContact.email));
    assert.equal((await request("/admin/prospek", { headers: { Cookie: cookie } })).status, 200);
    const prospect = `/api/admin/prospek/${allIntake[0].id}`;
    assert.equal((await request(prospect, json({ action: "stage", stage: "CONTACTED" }, { Cookie: cookie }))).status, 200);

    const worker = () => request("/api/internal/notifications/process", {
      method: "POST", headers: { Authorization: `Bearer ${workerToken}` },
    });
    const stalled = await worker();
    assert.equal(stalled.status, 200);
    assert.equal((await stalled.json()).retried, 3);
    await prisma.leadNotificationOutbox.updateMany({ data: { nextAttemptAt: new Date() } });
    pauseRelay = false;
    const workers = await Promise.all([worker(), worker()]);
    assert.ok(workers.every(response => response.status === 200));
    const workerRuns = await Promise.all(workers.map(response => response.json()));
    assert.equal(workerRuns.reduce((count, result) => count + result.sent, 0), 3);
    assert.deepEqual([...attempts.values()], [2, 2, 2]);
    assert.equal((await request(prospect, json({ action: "withdraw" }, { Cookie: cookie }))).status, 200);
    assert.ok((await prisma.consentRecord.findUnique({ where: { id: allIntake[0].consentRecordId } }))?.revokedAt);

    const program = await prisma.program.findFirstOrThrow({ where: { status: "PUBLISHED", deletedAt: null } });
    const form = new FormData();
    const attachment = "topik,peserta\n" + "Audit,15\n".repeat(1_250_000);
    form.set("file", new File([attachment], "fixture.csv", { type: "text/csv" }));
    form.set("category", "TOOL_TEMPLATE");
    form.set("title", "Fixture penerimaan");
    form.set("visibility", "INTERNAL_ONLY");
    const collection = `/api/admin/training-kits/${program.id}/assets`;
    const uploaded = await request(collection, { method: "POST", headers: { Cookie: cookie, Origin: canonical }, body: form });
    assert.equal(uploaded.status, 201);
    const { asset } = await uploaded.json();
    assert.equal((await request(asset.fileUrl)).status, 404);
    const downloaded = await request(asset.fileUrl, { headers: { Cookie: cookie } });
    assert.equal(downloaded.status, 200);
    assert.match(downloaded.headers.get("content-disposition") ?? "", /attachment/);
    const savedAttachment = await downloaded.text();
    assert.equal(savedAttachment.length, attachment.length);
    assert.equal(createHmac("sha256", "fixture").update(savedAttachment).digest("hex"),
      createHmac("sha256", "fixture").update(attachment).digest("hex"));
    assert.equal((await request(`${collection}/${asset.id}`, json({ visibility: "PUBLIC_PREVIEW" }, { Cookie: cookie }, "PATCH"))).status, 200);
    assert.equal((await request(asset.fileUrl)).status, 200);
    assert.equal((await request(`${collection}/${asset.id}`, { method: "DELETE", headers: { Cookie: cookie, Origin: canonical } })).status, 200);
    assert.equal((await request(asset.fileUrl)).status, 404);

    const logout = await request("/api/auth/logout", { method: "POST", headers: { Cookie: cookie, Origin: canonical } });
    assert.equal(logout.status, 200);
    assert.equal(await prisma.adminSession.count({ where: { userId: admin.id } }), 0);
    console.log("PASS — PostgreSQL, readiness, MFA, form idempotency, consent, CRM, relay retry, and training attachments.");
  } finally {
    globalThis.fetch = originalFetch;
    if (server.listening) await new Promise<void>((resolve) => server.close(() => resolve()));
    await nextApp.close();
    await prisma.$disconnect();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
