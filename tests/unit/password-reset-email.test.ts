import nodemailer from "nodemailer";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { assertSmtpConfigured, sendAdminPasswordResetEmail } from "@/lib/auth/password-reset-email";

const sender = "reset@example.com";
const resetUrl = "https://rti.example.invalid/admin/reset-password#token=test";
const ambiguousAddresses = [
  "<a@outside.example(@company.example",
  "Victim <a@outside.example (victim@company.example",
  "a@outside.example<(@company.example",
  "a@outside.example <(victim@company.example",
  "<postmaster(victim@company.example",
  "a@outside.example(@company.example",
  "<a@outside.example> <@company.example",
];

describe("Nodemailer GHSA-ppgq-hq5v-jvjg regression", () => {
  it.each(ambiguousAddresses)("does not produce an SMTP recipient for %s", async (to) => {
    const transport = nodemailer.createTransport({ jsonTransport: true });
    try {
      // Nodemailer 11 rejects a message with no valid recipients instead of returning an empty envelope.
      await expect(transport.sendMail({ from: sender, to, subject: "Test", text: "Test" })).rejects.toMatchObject({
        code: "EENVELOPE",
        message: "Can\'t send mail - none of the recipients is a valid address",
      });
    } finally {
      transport.close();
    }
  });
});

describe("Password reset email recipient security", () => {
  beforeEach(() => {
    vi.stubEnv("SMTP_HOST", "smtp.hostinger.com");
    vi.stubEnv("SMTP_PORT", "465");
    vi.stubEnv("SMTP_SECURE", "true");
    vi.stubEnv("SMTP_USER", sender);
    vi.stubEnv("SMTP_PASSWORD", "test-only");
    vi.stubEnv("SMTP_FROM", sender);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it.each([
    ...ambiguousAddresses,
    "admin@example.com,other@example.com",
    "Admin <admin@example.com>",
    "admin@example.com\r\nBcc: other@example.com",
    "admin@example.com\n",
    " admin@example.com",
    "postmaster",
    "",
  ])("rejects malformed or non-single mailbox %j without opening a transport", async (to) => {
    const createTransport = vi.spyOn(nodemailer, "createTransport");
    await expect(sendAdminPasswordResetEmail(to, resetUrl)).rejects.toThrow("SMTP_RECIPIENT_INVALID");
    expect(createTransport).not.toHaveBeenCalled();
  });

  it("rejects malformed configured sender even if SMTP_FROM and SMTP_USER match", () => {
    vi.stubEnv("SMTP_USER", ambiguousAddresses[0]);
    vi.stubEnv("SMTP_FROM", ambiguousAddresses[0]);
    expect(() => assertSmtpConfigured()).toThrow("SMTP_CONFIGURATION_INVALID");
  });

  it.each(["admin@rtiinstitute.id", "admin+reset@example.com", "Admin@external.example"])(
    "delivers only to the validated mailbox %s using an explicit envelope",
    async (to) => {
      const jsonTransport = nodemailer.createTransport({ jsonTransport: true });
      const sendMail = vi.spyOn(jsonTransport, "sendMail");
      const close = vi.spyOn(jsonTransport, "close");
      vi.spyOn(nodemailer, "createTransport").mockReturnValue(
        jsonTransport as unknown as ReturnType<typeof nodemailer.createTransport>,
      );
      await sendAdminPasswordResetEmail(to, resetUrl);
      expect(sendMail).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
        from: { name: "RTI Institute Admin", address: sender },
        to: { name: "", address: to },
        envelope: { from: sender, to: [to] },
      }));
      await expect(sendMail.mock.results[0].value).resolves.toMatchObject({
        envelope: { from: sender, to: [to] },
      });
      expect(close).toHaveBeenCalledOnce();
      expect(String(sendMail.mock.calls[0][0].text).split("\n")).toContain(resetUrl);
    },
  );
});
