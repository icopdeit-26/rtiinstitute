import nodemailer from "nodemailer";
import { z } from "zod";

// A password reset has exactly one mailbox, not an RFC 5322 address list.
// Reject ambiguous syntax before Nodemailer can parse or normalize it.
const plainMailbox = z.string().max(254).email();

function isPlainMailbox(value: unknown): value is string {
  return typeof value === "string" && value === value.trim() &&
    plainMailbox.safeParse(value).success;
}

export function assertSmtpConfigured() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT);
  const secure = process.env.SMTP_SECURE === "true";
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM;

  if (
    host !== "smtp.hostinger.com" ||
    ![465, 587].includes(port) ||
    secure !== (port === 465) ||
    !isPlainMailbox(user) ||
    !pass ||
    !isPlainMailbox(from) ||
    from.toLowerCase() !== user.toLowerCase()
  ) {
    throw new Error("SMTP_CONFIGURATION_INVALID");
  }

  return { host, port, secure, auth: { user, pass }, from };
}

export function createSmtpTransport() {
  const { from, ...smtpConfig } = assertSmtpConfigured();
  const transporter = nodemailer.createTransport({
    ...smtpConfig,
    requireTLS: true,
    disableFileAccess: true,
    disableUrlAccess: true,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
    tls: { minVersion: "TLSv1.2", rejectUnauthorized: true },
  });
  return { transporter, from };
}

export async function sendAdminPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  if (!isPlainMailbox(to)) {
    throw new Error("SMTP_RECIPIENT_INVALID");
  }

  const { transporter, from } = createSmtpTransport();

  try {
    await transporter.sendMail({
      from: { name: "RTI Institute Admin", address: from },
      to: { name: "", address: to },
      // Keep the SMTP routing address identical to the validated mailbox.
      envelope: { from, to: [to] },
      subject: "Reset password Admin RTI Institute",
      text: [
        "Kami menerima permintaan untuk mengatur ulang kata sandi akun Admin RTI Institute.",
        "",
        "Buka tautan berikut dalam 30 menit untuk membuat kata sandi baru:",
        resetUrl,
        "",
        "Tautan hanya dapat digunakan satu kali. Jika Anda tidak meminta reset password, abaikan email ini.",
      ].join("\n"),
      html: `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#172033;line-height:1.6"><h2>Reset Password Admin RTI Institute</h2><p>Kami menerima permintaan untuk mengatur ulang kata sandi akun Admin RTI Institute.</p><p><a href="${resetUrl}" style="display:inline-block;padding:12px 20px;background:#211537;color:#fff;text-decoration:none;border-radius:8px">Atur ulang kata sandi</a></p><p>Tautan berlaku selama <strong>30 menit</strong> dan hanya dapat digunakan satu kali.</p><p>Jika Anda tidak meminta reset password, abaikan email ini.</p></body></html>`,
    });
  } finally {
    transporter.close();
  }
}
