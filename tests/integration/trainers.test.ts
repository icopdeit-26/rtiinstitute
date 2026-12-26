import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";

const pending: Promise<unknown>[] = [];
vi.mock("next/server", async (original) => ({
  ...await original<typeof import("next/server")>(),
  after: (task: () => Promise<unknown>) => { pending.push(task()); },
}));
const staff = { userId: randomUUID(), email: "staf@example.invalid", name: "Staf Uji", roleCode: "TRAINING_OPS", totpVerified: true };
// Pengaturan situs dibaca lewat cache Next.js yang hanya ada saat server berjalan.
vi.mock("@/lib/cms/settings", () => ({ getSiteSettings: async () => ({ pdp: { policyVersion: "uji" }, contact: { email: "tim@example.invalid" } }) }));
vi.mock("@/lib/auth/session", () => ({ requireAdminPermission: async () => staff }));

import { POST as manage } from "@/app/api/admin/trainer/[id]/route";
import { GET as downloadCv } from "@/app/api/admin/trainer/[id]/cv/route";
import { POST as register } from "@/app/api/requests/trainer/route";
import { prisma } from "@/lib/db/prisma";
import { getTrainerDirectory } from "@/lib/trainers/directory";

const origin = "http://localhost:3000";
const marker = `uji-${randomUUID().slice(0, 8)}`;
const profile = {
  name: `Contoh ${marker}`, headline: "Praktisi audit intern bank, 18 tahun", academyCodes: ["IAC", "GRC"],
  experience: ["Memimpin audit kredit komersial", "Menyusun program audit berbasis risiko"], credentials: ["Sertifikasi contoh"],
  email: `${marker}@example.invalid`, whatsapp: "081200000000", city: "Bandung", deliveryModes: ["INHOUSE"], linkedinUrl: "",
};

// Jejak audit tidak boleh diubah, jadi akun uji ini dibiarkan nonaktif setelah selesai.
beforeAll(async () => {
  const role = await prisma.role.findUniqueOrThrow({ where: { code: "TRAINING_OPS" } });
  await prisma.user.create({ data: { id: staff.userId, email: `${marker}@staf.invalid`, name: staff.name, passwordHash: "-", roleId: role.id, isActive: false } });
});
beforeEach(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.stubEnv("AUTH_RATE_LIMIT_SECRET", "ab".repeat(32));
  await prisma.authRateLimit.deleteMany();
});
afterAll(async () => {
  const rows = await prisma.associateTrainer.findMany({ where: { OR: [{ email: `${marker}@example.invalid` }, { reviewedById: staff.userId }] }, select: { id: true, consentRecordId: true } });
  await prisma.associateTrainer.deleteMany({ where: { id: { in: rows.map(({ id }) => id) } } });
  await prisma.consentRecord.deleteMany({ where: { id: { in: rows.map(({ consentRecordId }) => consentRecordId) } } });
  await prisma.$disconnect();
});

function submit(change: object = {}, cv?: File, key: string = randomUUID()) {
  const body = new FormData();
  body.set("data", JSON.stringify({ ...profile, statementConsent: true, dataConsent: true, ...change }));
  if (cv) body.set("cv", cv);
  return register(new Request(`${origin}/api/requests/trainer`, { method: "POST", headers: { Origin: origin, "Idempotency-Key": key }, body }));
}
const find = (registrationNumber: string) => prisma.associateTrainer.findUniqueOrThrow({ where: { registrationNumber }, include: { cv: true, consent: true } });
async function act(id: string, action: string, extra: object = {}) {
  const { revision } = await prisma.associateTrainer.findUniqueOrThrow({ where: { id } });
  const response = await manage(new Request(`${origin}/api/admin/trainer/${id}`, {
    method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify({ action, revision, ...extra }),
  }), { params: Promise.resolve({ id }) });
  await Promise.all(pending.splice(0));
  return { status: response.status, body: await response.json() as { error?: string } };
}
const auditLabel = { notes: "Bidang sesuai kebutuhan" };

it("menyimpan pendaftaran satu kali dan hanya menerima CV PDF", async () => {
  expect((await submit({}, new File(["<html>"], "cv.pdf"))).status).toBe(415);
  expect((await submit({ academyCodes: ["ZZZ"] })).status).toBe(400);

  const key = randomUUID();
  const cv = () => new File(["%PDF-1.7 contoh"], "../CV <uji>.pdf", { type: "application/pdf" });
  const created = await submit({}, cv(), key);
  expect(created.status).toBe(201);
  const { registrationNumber } = await created.json();
  expect(await (await submit({}, cv(), key)).json()).toEqual({ ok: true, registrationNumber });
  expect((await submit({ city: "Medan" }, cv(), key)).status).toBe(409);

  const row = await find(registrationNumber);
  expect(row).toMatchObject({ status: "SUBMITTED", publicationConsentAt: null, publishedAt: null, academyCodes: ["IAC", "GRC"] });
  expect(row.cv?.fileName).toBe(".._CV _uji_.pdf");
  expect(row.consent.categoriesJson).toMatchObject({ purpose: "ASSOCIATE_TRAINER", publication: false });
  const audits = await prisma.auditLog.findMany({ where: { entityId: row.id } });
  expect(JSON.stringify(audits)).not.toContain(marker);

  const file = await downloadCv(new Request(origin), { params: Promise.resolve({ id: row.id }) });
  expect(file.headers.get("content-disposition")).toContain("attachment");
});

it("menerima pendaftaran dari server trainer.rtiinstitute.id hanya dengan token yang benar", async () => {
  const token = "p".repeat(40);
  const forward = (headers: Record<string, string>) => {
    const body = new FormData();
    body.set("data", JSON.stringify({ ...profile, statementConsent: true, dataConsent: true }));
    return register(new Request(`${origin}/api/requests/trainer`, { method: "POST", headers: { "Idempotency-Key": randomUUID(), ...headers }, body }));
  };
  const valid = { Authorization: `Bearer ${token}`, "X-RTI-Visitor-IP": "203.0.113.7" };

  // Tanpa token yang terpasang di server, jalur ini tertutup walau pengirim membawa token.
  expect((await forward(valid)).status).toBe(401);
  vi.stubEnv("RTI_TRAINER_INTAKE_TOKEN", token);
  expect((await forward({ ...valid, Authorization: `Bearer ${"x".repeat(40)}` })).status).toBe(401);
  expect((await forward({ ...valid, "X-RTI-Visitor-IP": "bukan-ip" })).status).toBe(400);
  expect((await forward({ Origin: "https://trainer.rtiinstitute.id" })).status).toBe(403);

  const created = await forward(valid);
  expect(created.status).toBe(201);
  expect(await find((await created.json()).registrationNumber)).toMatchObject({ status: "SUBMITTED", publicationConsentAt: null });

  // Batas percobaan dihitung per pengunjung, bukan per server trainer.
  for (let count = 0; count < 9; count++) await forward(valid);
  expect((await forward(valid)).status).toBe(429);
  expect((await forward({ ...valid, "X-RTI-Visitor-IP": "203.0.113.8" })).status).toBe(201);
});

it("menampilkan profil hanya setelah disetujui, diizinkan, dan sertifikasinya diperiksa", async () => {
  const { registrationNumber } = await (await submit({ name: `Publik ${marker}`, email: `publik-${marker}@example.invalid` })).json();
  const { id } = await find(registrationNumber);
  const listed = async () => (await getTrainerDirectory()).trainers.some(({ name }) => name === `Publik ${marker}`);

  expect((await act(id, "publish")).status).toBe(409);
  expect((await act(id, "approve", auditLabel)).status).toBe(200);
  expect((await act(id, "publish")).body.error).toContain("izin publikasi");
  expect((await act(id, "record-publication-consent", { reference: "ARSIP-UJI-1" })).status).toBe(200);
  expect((await act(id, "publish")).body.error).toContain("sertifikasi");
  expect((await act(id, "check-credentials")).status).toBe(200);
  expect(await listed()).toBe(false);
  expect((await act(id, "publish")).status).toBe(200);
  expect(await listed()).toBe(true);
  const card = (await getTrainerDirectory()).trainers.find(({ name }) => name === `Publik ${marker}`)!;
  expect(Object.keys(card).sort()).toEqual(["academyCodes", "credentials", "experience", "headline", "name", "slug"]);

  // Sertifikasi yang diubah harus diperiksa lagi sebelum tampil.
  const edited = { ...profile, name: `Publik ${marker}`, email: `publik-${marker}@example.invalid`, credentials: ["Sertifikasi baru"] };
  expect((await act(id, "edit", { profile: edited })).status).toBe(200);
  expect(await listed()).toBe(false);
  await act(id, "check-credentials");
  await act(id, "publish");
  expect((await act(id, "withdraw-publication-consent")).status).toBe(200);
  expect(await listed()).toBe(false);
  await expect(prisma.associateTrainer.update({ where: { id }, data: { publishedAt: new Date() } })).rejects.toThrow();

  const stale = await act(id, "deactivate", { ...auditLabel, revision: 1 });
  expect(stale.status).toBe(409);
});

it("mengirim trainer aktif ke RTICORE, mengulang yang gagal, dan mengabarkan penghapusan data", async () => {
  vi.stubEnv("RTICORE_TRAINER_SYNC_URL", "https://rticore.example.invalid/api/erp/trainer-sync");
  vi.stubEnv("RTICORE_TRAINER_SYNC_TOKEN", "t".repeat(40));
  const sent: Array<Record<string, unknown>> = [];
  let online = false;
  vi.stubGlobal("fetch", vi.fn(async (_url: URL, init: RequestInit) => {
    if (!online) throw new Error("offline");
    const body = JSON.parse(String(init.body));
    sent.push(body);
    return Response.json({ ok: true, revision: body.revision });
  }));

  const { registrationNumber } = await (await submit({ name: `Sinkron ${marker}`, email: `sinkron-${marker}@example.invalid`, publicationConsent: true })).json();
  const { id } = await find(registrationNumber);
  await act(id, "approve", auditLabel);
  expect(await find(registrationNumber)).toMatchObject({ syncedRevision: 0, syncError: "RTICORE_TIDAK_TERJANGKAU" });
  expect((await act(id, "sync")).status).toBe(502);

  online = true;
  expect((await act(id, "sync")).status).toBe(200);
  const row = await find(registrationNumber);
  expect(row).toMatchObject({ syncedRevision: row.revision, syncError: null });
  expect(sent.find(({ trainerId }) => trainerId === id)).toMatchObject({ status: "active", registrationNumber, schemaVersion: "rti-trainer/1" });
  expect(sent.every(({ trainerId, status }) => trainerId === id || status === "active")).toBe(true);

  const twin = await (await submit({ email: `sinkron-${marker}@example.invalid` })).json();
  expect((await act((await find(twin.registrationNumber)).id, "approve", auditLabel)).body.error).toContain(registrationNumber);

  expect((await act(id, "erase", { confirmation: "salah" })).status).toBe(409);
  expect((await act(id, "erase", { confirmation: registrationNumber })).status).toBe(200);
  const erased = await find(registrationNumber);
  expect(erased).toMatchObject({ status: "ERASED", email: "", whatsapp: "", experience: [], cv: null });
  expect(erased.consent.revokedAt).not.toBeNull();
  expect(sent.at(-1)).toMatchObject({ trainerId: id, status: "erased", email: null, name: "Data dihapus" });
  expect((await act(id, "approve", auditLabel)).status).toBe(409);
});
