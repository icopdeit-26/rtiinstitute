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
import masterData from "../prisma/data/master-catalog-2027.json";
import { INSIGHT_ARTICLES_2027 } from "../src/data/insights-2027";
import { verifyAdminRoles } from "./verify-production-roles";

const run = promisify(execFile);

async function main() {
  const database = URL.parse(process.env.DATABASE_URL ?? "");
  assert.ok(
    process.env.RTI_VERIFY_TEST_DB === "1" && database &&
    ["127.0.0.1", "localhost", "[::1]"].includes(database.hostname) &&
    !database.searchParams.has("host") && database.pathname === "/rti_verify",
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
    RTI_PUBLIC_FORM_RETENTION_DAYS: "30",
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
    const publishedProgramCodes = await prisma.program.findMany({ where: { deletedAt: null, status: "PUBLISHED" }, select: { code: true } });
    assert.deepEqual(publishedProgramCodes.map((row) => row.code).sort(), masterData.programs.map((row) => row.code).sort(), "Published catalogue must match the authoritative seed catalogue");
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
    assert.equal((await request("/api/admin/settings", {
      method: "PUT", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: "{}",
    })).status, 403, "Admin write requires origin evidence");
    assert.equal((await request("/api/admin/settings", json({
      key: "pricing", value: { baselineClassPrice: 987654321.23, discountApprovalThresholdPercent: 48 },
    }, { Cookie: cookie }, "PUT"))).status, 200);
    const auditTriggers = await prisma.$queryRaw<{ name: string; enabled: boolean }[]>`
      SELECT tgname::text AS name, tgenabled != 'D' AS enabled
      FROM pg_trigger
      WHERE tgrelid = 'public."AuditLog"'::regclass AND tgname IN ('audit_log_no_modify', 'audit_log_no_truncate')
      ORDER BY tgname
    `;
    assert.deepEqual(auditTriggers, [
      { name: "audit_log_no_modify", enabled: true }, { name: "audit_log_no_truncate", enabled: true },
    ]);

    const published = { status: "PUBLISHED", deletedAt: null } as const;
    const select = { slug: true };
    const [academy, program, flagship, pathway, topicPage, segment] = await Promise.all([
      prisma.academy.findFirstOrThrow({ where: published, select }), prisma.program.findFirstOrThrow({ where: published }),
      prisma.flagship.findFirstOrThrow({ where: published, select: { id: true, slug: true } }),
      prisma.pathway.findFirstOrThrow({ where: published, select }),
      prisma.hotTopic.findFirstOrThrow({ where: published, select }), prisma.segment.findFirstOrThrow({ where: published, select }),
    ]);
    const article = INSIGHT_ARTICLES_2027.find((item) => item.status === "PUBLISHED");
    assert.ok(article);
    const publicPages = [
      "/", "/program", "/tna", "/privasi", "/hrd-planner", "/insight", "/dokumen", "/flagship", "/harga",
      "/in-house-training-perbankan", "/kalender", "/kontak", "/pathway", "/regulasi", "/request-tema",
      "/solusi-hrd-bank", "/tentang", "/terms", "/trainer", "/training-perbankan",
      "/pelatihan/icofr", "/layanan/annual-learning-partnership", "/layanan/consulting-advisory",
      `/academy/${academy.slug}`, `/program/${program.slug}`, `/flagship/${flagship.slug}`, `/pathway/${pathway.slug}`,
      `/topik/${topicPage.slug}`, `/solusi/${segment.slug}`, `/insight/${article.slug}`,
    ];
    for (const route of publicPages) {
      const page = await request(route);
      assert.equal(page.status, 200, route);
      assert.match(page.headers.get("content-security-policy") ?? "", /nonce-/i);
      assert.match(page.headers.get("cache-control") ?? "", /no-store/i);
      const html = await page.text();
      assert.match(html, /<h1\b/i, route);
      assert.ok(!/baselineClassPrice|discountApprovalThresholdPercent|chatbotHandoffThresholdIdr|987654321\.23/.test(html), `Internal CMS values on ${route}`);
      if (route === "/") assert.ok(html.includes(`content="${canonical}"`) || html.includes(`href="${canonical}/"`), "Build memakai domain staging yang diharapkan");
    }
    const missing = await request("/tidak-ada-untuk-uji-penerimaan");
    assert.equal(missing.status, 404);
    const robots = await request("/robots.txt");
    assert.equal(robots.status, 200);
    assert.match(await robots.text(), /^Disallow: \/\s*$/m);
    assert.equal((await request("/sitemap.xml")).status, 200);
    const llms = await request("/llms.txt");
    assert.equal(llms.status, 200);
    assert.match(llms.headers.get("x-robots-tag") ?? "", /noindex/);
    assert.match(await llms.text(), /^# .+\n\n> /);
    // Diuji lewat HTTP, bukan dengan mengimpor next.config: Hostinger mengganti berkas itu saat build.
    for (const [accept, type] of [
      ["text/markdown", "text/markdown"],
      ["text/markdown, text/plain;q=0.5", "text/markdown"],
      ["text/markdown, text/html, */*", "text/markdown"],
      ["text/html, text/markdown;q=0.5", "text/html"],
      ["text/html,application/xhtml+xml,*/*;q=0.8", "text/html"],
      ["*/*", "text/html"],
    ]) {
      const home = await request("/", { headers: { Accept: accept } });
      assert.equal(home.headers.get("content-type")?.split(";", 1)[0], type, `Accept: ${accept}`);
    }
    const serverCard = await (await request("/.well-known/mcp/server-card.json")).json();
    assert.equal(serverCard.remotes[0].url, `${canonical}/api/mcp`);
    const mcpSearch = await request("/api/mcp", json({
      jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_program", arguments: { code: program.slug } },
    }));
    assert.equal(mcpSearch.status, 200);
    assert.equal((await mcpSearch.json()).result.structuredContent.url, `${canonical}/program/${program.slug}`);
    const tracked = "/?utm_source=uji";
    assert.ok(!(await request(tracked)).headers.getSetCookie().some(value => value.startsWith("rti_utm=")));
    const consentData = { essential: true, analytics: true, marketing: false };
    const consentOn = await request("/api/consent", json({ categories: consentData }));
    assert.equal(consentOn.status, 200);
    const preferences = await consentOn.json();
    assert.equal(Date.parse(preferences.expiresAt) - Date.parse(preferences.consentedAt), 30 * 86_400_000);
    const policyCookies = consentOn.headers.getSetCookie().map(value => value.split(";", 1)[0]).join("; ");
    const attributed = await request(tracked, { headers: { Cookie: policyCookies } });
    assert.ok(attributed.headers.getSetCookie().some(value => value.startsWith("rti_utm=") && !/max-age=0/i.test(value)));
    const consentOff = await request("/api/consent", json({
      categories: { ...consentData, analytics: false },
    }, { Cookie: policyCookies }));
    assert.equal(consentOff.status, 200);
    assert.ok(consentOff.headers.getSetCookie().some(value => /^rti_utm=.*max-age=0/i.test(value)));
    assert.equal(await prisma.consentRecord.count({ where: { revokedAt: { not: null }, sessionId: { startsWith: "sid_" } } }), 1);
    const expiredPreferences = await request(tracked, { headers: { Cookie: policyCookies } });
    assert.ok(!expiredPreferences.headers.getSetCookie().some(value => value.startsWith("rti_utm=")), "Revoked analytics preferences cannot set attribution");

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
      programs: Array.from({ length: 25 }, (_, index) => ({ title: `Program ${index} ${"é".repeat(185)}`, targetRole: "a".repeat(110) })),
      gaps: Array.from({ length: 20 }, () => ({
        competency: "é".repeat(150), targetRole: "é".repeat(115), evidence: "é".repeat(250), currentLevel: 1, targetLevel: 4,
      })),
    }, { "Idempotency-Key": randomUUID() }));
    assert.equal(tna.status, 201);
    const rfq = await request("/api/requests/tna", json({
      ...base, picName: "Pemohon Uji", picTitle: "Kepala Audit", directorate: "Direktorat Audit",
      submissionType: "RFQ", programs: [{ title: "Audit berbasis risiko", batches: 1, participants: 24 }],
    }, { "Idempotency-Key": randomUUID() }));
    assert.equal(rfq.status, 201);
    const priceDocument = "/downloads/07_Investment_Pricing_Matrix_2027.pdf";
    const estimate = (priceCookie?: string) => request("/api/pricing/calculate", json({
      items: [{ refType: "flagship", refId: flagship.id }],
    }, priceCookie ? { Cookie: priceCookie } : {}));
    const priceRequestKey = randomUUID();
    const requestPriceAccess = () => request("/api/pricing/unlock", json({
      ...base, name: "Pemohon Uji", title: "Kepala Audit",
    }, { "Idempotency-Key": priceRequestKey }));
    const setPriceMode = (visibilityMode: "RANGE" | "GATED") => request("/api/admin/settings", json({
      key: "pricing", value: { visibilityMode },
    }, { Cookie: cookie }, "PUT"));
    assert.equal((await setPriceMode("RANGE")).status, 200);
    const range = await estimate();
    assert.equal(range.status, 200);
    const rangeQuote = await range.json();
    assert.equal(rangeQuote.estimate.total.kind, "range");
    assert.equal(rangeQuote.grandTotal, undefined);
    assert.equal((await request(priceDocument)).status, 403);
    assert.equal((await requestPriceAccess()).status, 403);
    assert.equal((await setPriceMode("GATED")).status, 200);
    const unlock = await requestPriceAccess();
    assert.equal(unlock.status, 200);
    const priceCookie = responseCookie(unlock);
    const gated = await estimate(priceCookie);
    assert.equal(gated.status, 200);
    assert.equal((await gated.json()).estimate.total.kind, "exact");
    const catalog = await request("/api/catalog/programs?sort=price_asc&pageSize=6", { headers: { Cookie: priceCookie } });
    assert.equal(catalog.status, 200);
    const catalogItems: { inhousePrice: { kind: string; amount: number } }[] = (await catalog.json()).items;
    assert.equal(catalogItems.length, 6);
    assert.ok(catalogItems.every((item) => item.inhousePrice.kind === "exact"));
    const amounts = catalogItems.map((item) => item.inhousePrice.amount);
    assert.deepEqual(amounts, [...amounts].sort((left, right) => left - right));
    const priceDownload = await request(priceDocument, { headers: { Cookie: priceCookie } });
    assert.equal(priceDownload.status, 200);
    assert.match(priceDownload.headers.get("content-disposition") ?? "", /attachment/);
    await priceDownload.arrayBuffer();
    assert.equal(await prisma.publicLeadSubmission.count(), 4);
    const protectedContact = await prisma.contact.findUniqueOrThrow({ where: { id: canonicalContact.id } });
    assert.equal(protectedContact.name, canonicalContact.name);
    assert.equal(protectedContact.whatsapp, canonicalContact.whatsapp);
    assert.deepEqual(protectedContact.consentFlagsJson, canonicalContact.consentFlagsJson);
    const allIntake = await prisma.publicLeadSubmission.findMany({ include: { consent: true } });
    assert.ok(allIntake.every(row => row.consent.policyVersion && row.consent.consentedAt && row.email === canonicalContact.email));
    assert.deepEqual(allIntake.map((row) => row.kind).sort(), ["PRICE_UNLOCK", "RFQ", "TNA", "TOPIC"]);
    assert.equal((await request("/admin/prospek", { headers: { Cookie: cookie } })).status, 200);
    const topicIntake = allIntake.find((row) => row.kind === "TOPIC");
    assert.ok(topicIntake);
    const prospect = `/api/admin/prospek/${topicIntake.id}`;
    assert.equal((await request(prospect, json({ action: "stage", stage: "CONTACTED" }, { Cookie: cookie }))).status, 200);

    const worker = () => request("/api/internal/notifications/process", {
      method: "POST", headers: { Authorization: `Bearer ${workerToken}` },
    });
    const stalled = await worker();
    assert.equal(stalled.status, 200);
    assert.equal((await stalled.json()).retried, 4);
    await prisma.leadNotificationOutbox.updateMany({ data: { nextAttemptAt: new Date() } });
    pauseRelay = false;
    const workers = await Promise.all([worker(), worker()]);
    assert.ok(workers.every(response => response.status === 200));
    const workerRuns = await Promise.all(workers.map(response => response.json()));
    assert.equal(workerRuns.reduce((count, result) => count + result.sent, 0), 4);
    assert.deepEqual([...attempts.values()], [2, 2, 2, 2]);
    assert.equal((await request(prospect, json({ action: "withdraw" }, { Cookie: cookie }))).status, 200);
    assert.ok((await prisma.consentRecord.findUnique({ where: { id: topicIntake.consentRecordId } }))?.revokedAt);
    const priceIntake = allIntake.find((row) => row.kind === "PRICE_UNLOCK");
    assert.ok(priceIntake);
    assert.equal((await request(`/api/admin/prospek/${priceIntake.id}`, json({ action: "withdraw" }, { Cookie: cookie }))).status, 200);
    const revoked = await estimate(priceCookie);
    assert.equal(revoked.status, 200);
    assert.equal((await revoked.json()).estimate.total.kind, "locked");
    assert.equal((await request(priceDocument, { headers: { Cookie: priceCookie } })).status, 403);
    assert.equal((await requestPriceAccess()).status, 409);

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

    await verifyAdminRoles({ prisma, request, canonical });
    const logout = await request("/api/auth/logout", { method: "POST", headers: { Cookie: cookie, Origin: canonical } });
    assert.equal(logout.status, 200);
    assert.equal(await prisma.adminSession.count({ where: { userId: admin.id } }), 0);
    // Growth release: run only against the disposable acceptance database.
    assert.equal((await request("/trust-center")).status, 200);
    const checklist = await request("/api/resources/annual-training-checklist");
    assert.equal(checklist.status, 200);
    assert.match(checklist.headers.get("content-type") ?? "", /text\/csv/);
    assert.match(await checklist.text(), /Kategori.*Regulator.*Topik/);
    const inquiry = { name: "Pemohon Uji", organization: "Bank Fixture", email: "fixture@example.invalid", topic: "Pelatihan manajemen risiko", pdpConsent: true };
    assert.equal((await request("/api/requests/inquiry", json({ ...inquiry, pdpConsent: false }))).status, 400);
    const inquiryKey = randomUUID();
    const submitInquiry = () => request("/api/requests/inquiry", json(inquiry, { "Idempotency-Key": inquiryKey }));
    const firstInquiry = await submitInquiry();
    assert.equal(firstInquiry.status, 201);
    const firstInquiryData = await firstInquiry.json();
    const replayInquiry = await submitInquiry();
    assert.equal(replayInquiry.status, 201);
    assert.equal((await replayInquiry.json()).referenceCode, firstInquiryData.referenceCode);
    const savedInquiry = await prisma.publicLeadSubmission.findUniqueOrThrow({ where: { referenceCode: firstInquiryData.referenceCode }, include: { lead: true, consent: true } });
    assert.equal(savedInquiry.lead.stage, "NEW");
    assert.equal(savedInquiry.email, inquiry.email);
    assert.ok(savedInquiry.consent.policyVersion);
    // WhatsApp-only contact, need type, and rejection of unusable contacts or bot submissions.
    const whatsappInquiry = { name: "Pemohon WA", organization: "Bank Fixture", contact: "0812-0000-0000", need: "INHOUSE", message: "Kelas 25 orang", source: "landing_icofr", pdpConsent: true };
    const whatsappResponse = await request("/api/requests/inquiry", json(whatsappInquiry, { "Idempotency-Key": randomUUID() }));
    assert.equal(whatsappResponse.status, 201);
    const savedWhatsapp = await prisma.publicLeadSubmission.findUniqueOrThrow({ where: { referenceCode: (await whatsappResponse.json()).referenceCode } });
    assert.equal(savedWhatsapp.whatsapp, "+6281200000000");
    assert.equal(savedWhatsapp.email, "");
    assert.equal((await request("/api/requests/inquiry", json({ ...whatsappInquiry, contact: "bukan kontak" }))).status, 400);
    assert.equal((await request("/api/requests/inquiry", json({ ...whatsappInquiry, website: "https://spam.example" }))).status, 400);
    assert.equal((await request("/api/requests/inquiry", json({ ...inquiry, topic: "Topik berbeda" }, { "Idempotency-Key": inquiryKey }))).status, 409);
    console.log(`PASS — ${publicPages.length} public pages, PostgreSQL readiness, MFA, RBAC, form idempotency, consent, CRM, relay retry, and training attachments.`);
  } finally {
    globalThis.fetch = originalFetch;
    if (server.listening) await new Promise<void>((resolve) => server.close(() => resolve()));
    await nextApp.close();
    await prisma.$disconnect();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
