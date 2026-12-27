import nodemailer from "nodemailer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { sendAdminPasswordResetEmail } from "@/lib/auth/password-reset-email";

describe("SMTP transport security configuration", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it.each([[465, true], [587, false]] as const)(
    "uses explicit SMTP options and enforces transport security on port %i",
    async (port, secure) => {
      vi.stubEnv("SMTP_HOST", "smtp.hostinger.com");
      vi.stubEnv("SMTP_PORT", String(port));
      vi.stubEnv("SMTP_SECURE", String(secure));
      vi.stubEnv("SMTP_USER", "reset@example.com");
      vi.stubEnv("SMTP_PASSWORD", "test-only");
      vi.stubEnv("SMTP_FROM", "reset@example.com");

      // JSON transport keeps the test offline; no SMTP connection is opened.
      const offlineTransport = nodemailer.createTransport({ jsonTransport: true });
      const createTransport = vi.spyOn(nodemailer, "createTransport").mockReturnValue(
        offlineTransport as unknown as ReturnType<typeof nodemailer.createTransport>,
      );

      await sendAdminPasswordResetEmail(
        "admin@example.com",
        "https://example.invalid/reset#token=test",
      );

      expect(createTransport).toHaveBeenCalledTimes(1);
      const options = createTransport.mock.calls[0][0];
      expect(options).toMatchObject({
        host: "smtp.hostinger.com",
        port,
        secure,
        requireTLS: true,
        disableFileAccess: true,
        disableUrlAccess: true,
        tls: { minVersion: "TLSv1.2", rejectUnauthorized: true },
      });
      expect(options).not.toHaveProperty("url");
    },
  );
});
