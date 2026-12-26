import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import type { PrismaClient, RoleCode } from "@prisma/client";
import bcrypt from "bcryptjs";
import { authenticator } from "otplib";
import { encryptTotpSecret } from "../src/lib/auth/totp";

const commonPages = ["/admin", "/admin/katalog", "/admin/perangkat-training", "/admin/segmen"];
const restrictedPages = ["/admin/harga", "/admin/prospek", "/admin/trainer", "/admin/halaman", "/admin/pengaturan", "/admin/audit"];
const extraPages: Record<RoleCode, string[]> = {
  SUPER_ADMIN: restrictedPages,
  CONTENT_EDITOR: ["/admin/harga", "/admin/halaman"],
  PRICING_MANAGER: ["/admin/harga", "/admin/audit"],
  SALES_AM: ["/admin/harga", "/admin/prospek"],
  TRAINING_OPS: ["/admin/trainer"],
  CHATBOT_MANAGER: [],
  VIEWER: ["/admin/harga", "/admin/halaman"],
};

function sessionCookie(response: Response): string {
  const cookie = response.headers.getSetCookie().find((value) => value.startsWith("__Host-rti_admin_session="));
  assert.ok(cookie, "Production authentication set the session cookie");
  return cookie.split(";", 1)[0];
}

export async function verifyAdminRoles({ prisma, request, canonical }: {
  prisma: PrismaClient;
  request: (route: string, init?: RequestInit) => Promise<Response>;
  canonical: string;
}) {
  const password = randomBytes(24).toString("hex");
  const passwordHash = await bcrypt.hash(password, 12);
  const program = await prisma.program.findFirstOrThrow({ select: { id: true, academyId: true, priceTierKey: true } });
  const prospect = await prisma.publicLeadSubmission.findFirstOrThrow({ select: { id: true } });
  const programRoute = `/api/admin/programs/${program.id}`;
  const kitRoute = `/api/admin/training-kits/${program.id}`;
  let fixtureProgramId = "";
  let publicAssetId = "";

  for (const [code, extra] of Object.entries(extraPages) as [RoleCode, string[]][]) {
    const role = await prisma.role.findUniqueOrThrow({ where: { code } });
    const email = `role-${code.toLowerCase()}-${randomUUID()}@example.invalid`;
    const secret = authenticator.generateSecret(20);
    const staff = await prisma.user.create({ data: {
      email, passwordHash, name: `Acceptance ${code}`, roleId: role.id,
      totpSecretEncrypted: encryptTotpSecret(secret),
    } });
    const post = (body: object, cookie?: string, method = "POST"): RequestInit => ({
      method,
      headers: { Origin: canonical, "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}) },
      body: JSON.stringify(body),
    });

    try {
      const login = await request("/api/auth/login", post({ email, password }));
      assert.equal(login.status, 200, `${code} password`);
      const pending = sessionCookie(login);
      assert.equal((await request(programRoute, { headers: { Cookie: pending } })).status, 401, `${code} MFA pending`);
      const protectedPath = `/admin/perangkat-training?program=${program.id}`;
      const pendingPage = await request(protectedPath, { headers: { Cookie: pending } });
      assert.equal(pendingPage.status, 307, `${code} pending session redirect`);
      assert.equal(new URL(pendingPage.headers.get("location")!, canonical).searchParams.get("next"), protectedPath);
      const verify = await request("/api/auth/verify-2fa", post({ code: authenticator.generate(secret) }, pending));
      assert.equal(verify.status, 200, `${code} MFA`);
      const cookie = sessionCookie(verify);
      const headers = { Cookie: cookie };

      const expected = new Set([...commonPages, ...extra]);
      for (const path of [...commonPages, ...restrictedPages]) {
        const response = await request(path, { headers });
        assert.equal(response.status, expected.has(path) ? 200 : 307, `${code} ${path}`);
        if (path === "/admin") {
          const html = await response.text();
          for (const menu of [...commonPages, ...restrictedPages]) {
            assert.equal(html.includes(`href="${menu}"`), expected.has(menu), `${code} menu ${menu}`);
          }
        } else {
          await response.body?.cancel();
        }
      }
      const authenticatedLogin = await request("/admin/login?next=%2Fadmin%2Fkatalog", { headers });
      assert.equal(authenticatedLogin.status, 307, `${code} existing session redirect`);
      assert.equal(new URL(authenticatedLogin.headers.get("location")!, canonical).pathname, "/admin/katalog");

      const externalDestination = await request("/admin/login?next=https%3A%2F%2Fexample.invalid", { headers });
      assert.equal(new URL(externalDestination.headers.get("location")!, canonical).href, `${canonical}/admin`);

      const canReadPricing = extra.includes("/admin/harga");
      const result = await request(programRoute, { headers });
      assert.equal(result.status, 200, `${code} program detail`);
      const { program: row } = await result.json();
      assert.equal("inhousePrice" in row.priceTier, canReadPricing, `${code} price field isolation`);
      assert.equal((await request("/api/admin/pricing", { headers })).status, canReadPricing ? 200 : 403, `${code} pricing read`);
      assert.equal((await request("/api/admin/pricing", post({}, cookie, "PUT"))).status,
        ["SUPER_ADMIN", "PRICING_MANAGER"].includes(code) ? 400 : 403, `${code} pricing write`);
      assert.equal((await request("/api/admin/pages/home", post({}, cookie, "PUT"))).status,
        ["SUPER_ADMIN", "CONTENT_EDITOR"].includes(code) ? 400 : 403, `${code} homepage write`);
      assert.equal((await request("/api/admin/segments", post({}, cookie, "PATCH"))).status,
        ["SUPER_ADMIN", "CONTENT_EDITOR"].includes(code) ? 400 : 403, `${code} segment write`);
      assert.equal((await request(kitRoute, post({ syllabus: "invalid" }, cookie, "PUT"))).status,
        ["SUPER_ADMIN", "CONTENT_EDITOR", "TRAINING_OPS"].includes(code) ? 400 : 403, `${code} training kit write`);
      assert.equal((await request(`/api/admin/prospek/${prospect.id}`, post({}, cookie))).status,
        ["SUPER_ADMIN", "SALES_AM"].includes(code) ? 400 : 403, `${code} CRM write`);
      assert.equal((await request("/api/admin/settings", { headers })).status, code === "SUPER_ADMIN" ? 200 : 403, `${code} settings`);
      assert.equal((await request("/api/admin/import/excel/template", { headers })).status,
        ["SUPER_ADMIN", "CONTENT_EDITOR"].includes(code) ? 200 : 403, `${code} Excel template`);

      if (code === "SUPER_ADMIN") {
        const created = await request("/api/admin/programs", post({
          code: `UJI-${randomUUID().slice(0, 8).toUpperCase()}`,
          academyId: program.academyId, priceTierKey: program.priceTierKey, days: 2, level: "BASIC",
          titleId: "Program akseptansi", taglineId: "Program sintetis untuk verifikasi",
          whyId: "Keperluan akseptansi", businessRelevance: "Keperluan akseptansi",
          regulatoryRelevance: "Keperluan akseptansi", target: "Tim Pengujian",
        }, cookie));
        assert.equal(created.status, 201, "Program and initial version are saved together");
        const { program: initial } = await created.json();
        fixtureProgramId = initial.id;
        const fixtureRoute = `/api/admin/programs/${fixtureProgramId}`;
        const edit = () => request(fixtureRoute, post({
          titleId: "Program akseptansi diperbarui", expectedUpdatedAt: initial.updatedAt,
        }, cookie, "PATCH"));
        assert.equal((await edit()).status, 200, "Program saves an edit and a version");
        assert.equal((await edit()).status, 409, "A stale program editor cannot overwrite a newer edit");
        const rollback = await request(fixtureRoute, post({ action: "ROLLBACK", versionNo: 1 }, cookie, "PATCH"));
        assert.equal(rollback.status, 200, "Rollback restores the original program snapshot");
        assert.equal((await rollback.json()).program.slug, initial.slug);
        const asset = await request(`/api/admin/training-kits/${fixtureProgramId}/assets`, post({
          category: "SYLLABUS", visibility: "PUBLIC_PREVIEW", title: "Pratinjau sintetis",
        }, cookie));
        assert.equal(asset.status, 201);
        publicAssetId = (await asset.json()).asset.id;
      }
      if (code === "TRAINING_OPS") {
        assert.ok(fixtureProgramId);
        const fixtureRoute = `/api/admin/training-kits/${fixtureProgramId}`;
        const { program: initial } = await (await request(fixtureRoute, { headers })).json();
        const edit = () => request(fixtureRoute, post({
          expectedUpdatedAt: initial.updatedAt,
          syllabus: [{ day: "Hari 1", sessionNo: 1, title: "Sesi akseptansi", subtopics: ["Topik satu", "Topik dua"] }],
        }, cookie, "PUT"));
        assert.equal((await edit()).status, 200, "Training Ops can save a syllabus with its version history");
        assert.equal((await edit()).status, 409, "A stale training kit editor cannot overwrite a newer syllabus");
        const published = await request(`${fixtureRoute}/assets`, post({
          category: "SYLLABUS", visibility: "PUBLIC_PREVIEW", title: "Materi sintetis", fileUrl: "https://example.invalid/training.pdf",
        }, cookie));
        assert.equal(published.status, 403, "Training Ops cannot publish public assets");
        assert.ok(publicAssetId);
        const protectedAsset = `${fixtureRoute}/assets/${publicAssetId}`;
        assert.equal((await request(protectedAsset, post({ title: "Perubahan sintetis" }, cookie, "PATCH"))).status, 403);
        assert.equal((await request(protectedAsset, { method: "DELETE", headers: { ...headers, Origin: canonical } })).status, 403);
      }

      const logout = await request("/api/auth/logout", { method: "POST", headers: { ...headers, Origin: canonical } });
      assert.equal(logout.status, 200, `${code} logout`);
      assert.equal((await request(programRoute, { headers })).status, 401, `${code} revoked session`);
    } finally {
      await prisma.adminSession.deleteMany({ where: { userId: staff.id } });
      await prisma.user.update({ where: { id: staff.id }, data: { isActive: false } });
    }
  }

  console.log("PASS — password, MFA, menus, RBAC, price isolation, and logout for all seven roles.");
}
