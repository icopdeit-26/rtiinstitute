import { randomUUID } from "node:crypto";
import { PrismaClient, type PublicLeadKind } from "@prisma/client";
import { afterAll, afterEach, expect, it, vi } from "vitest";
import nodemailer from "nodemailer";
import { processLeadNotifications } from "@/lib/leads/notifications";

const prisma = new PrismaClient();
const leads: string[] = [];
const consents: string[] = [];
const whatsapp = { endpoint: "https://graph.example.invalid/messages", token: "x", template: "rti_formulir_baru", language: "id", to: "6287883336017" };

async function submission(kind: PublicLeadKind) {
  const id = randomUUID();
  const lead = await prisma.lead.create({ data: { code: `LD-${id}`, source: "FORM", segment: "uji", needSummary: "uji", score: 1, stage: "NEW" } });
  const consent = await prisma.consentRecord.create({ data: { sessionId: id, categoriesJson: {}, policyVersion: "uji" } });
  await prisma.publicLeadSubmission.create({ data: {
    leadId: lead.id, consentRecordId: consent.id, kind, idempotencyKey: id, payloadDigest: id, referenceCode: `${kind}-${id}`,
    name: "Penguji", email: "uji@example.invalid", title: "", organization: "Lembaga Sintetis", whatsapp: "",
  } });
  await prisma.leadNotificationOutbox.create({ data: { leadId: lead.id, nextAttemptAt: new Date(0) } });
  leads.push(lead.id);
  consents.push(consent.id);
  return lead.id;
}
const status = async (leadId: string) => (await prisma.leadNotificationOutbox.findUniqueOrThrow({ where: { leadId } })).status;

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

function stubMail(sendMail: (message: unknown) => Promise<unknown>) {
  for (const [name, value] of Object.entries({
    SMTP_HOST: "smtp.hostinger.com", SMTP_PORT: "465", SMTP_SECURE: "true",
    SMTP_USER: "tim@example.com", SMTP_PASSWORD: "uji", SMTP_FROM: "tim@example.com",
  })) vi.stubEnv(name, value);
  const spy = vi.fn(sendMail);
  vi.spyOn(nodemailer, "createTransport").mockReturnValue({ sendMail: spy, close: () => {} } as unknown as ReturnType<typeof nodemailer.createTransport>);
  return spy;
}
afterAll(async () => {
  await prisma.lead.deleteMany({ where: { id: { in: leads } } });
  await prisma.consentRecord.deleteMany({ where: { id: { in: consents } } });
  await prisma.$disconnect();
});

it("notifies WhatsApp once per TNA or RFQ and leaves other enquiries for the relay", async () => {
  const [tna, rfq, topic] = await Promise.all([submission("TNA"), submission("RFQ"), submission("TOPIC")]);
  const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  await processLeadNotifications({ whatsapp });
  await processLeadNotifications({ whatsapp });
  expect(await Promise.all([tna, rfq, topic].map(status))).toEqual(["SENT", "SENT", "PENDING"]);
  const sent = JSON.stringify(fetchMock.mock.calls);
  expect(sent.split("TNA-").length - 1).toBe(1);
  expect(sent).not.toContain("uji@example.invalid");
  expect(sent).not.toContain("Lembaga Sintetis");
});

it("emails the team while WhatsApp is not configured, without personal data", async () => {
  const enquiries = await Promise.all([submission("TNA"), submission("RFQ"), submission("TOPIC")]);
  const priceUnlock = await submission("PRICE_UNLOCK");
  const sendMail = stubMail(async () => ({}));
  await processLeadNotifications({ email: { to: "tim@example.com" } });
  await processLeadNotifications({ email: { to: "tim@example.com" } });
  expect(await Promise.all([...enquiries, priceUnlock].map(status))).toEqual(["SENT", "SENT", "SENT", "PENDING"]);
  const sent = JSON.stringify(sendMail.mock.calls);
  for (const id of enquiries) expect(sent.split(`/admin/prospek/${id}`).length - 1).toBe(1);
  expect(sent).not.toContain("uji@example.invalid");
  expect(sent).not.toContain("Lembaga Sintetis");
});

it("falls back to email when WhatsApp rejects the message and retries while email is down", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: { code: 190 } }, { status: 401 })));
  const rejected = await submission("RFQ");
  const sendMail = stubMail(async () => ({}));
  await processLeadNotifications({ whatsapp, email: { to: "tim@example.com" } });
  expect(await status(rejected)).toBe("SENT");
  expect(JSON.stringify(sendMail.mock.calls)).toContain(rejected);

  stubMail(async () => { throw new Error("offline"); });
  const waiting = await submission("TNA");
  await processLeadNotifications({ email: { to: "tim@example.com" } });
  expect(await status(waiting)).toBe("PENDING");
});
