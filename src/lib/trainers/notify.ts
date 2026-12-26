import { createSmtpTransport } from "@/lib/auth/password-reset-email";
import { getPublicSiteOrigin } from "@/lib/seo/publication";

/** Pemberitahuan untuk tim. Data pelamar tidak ditulis di email dan hanya dapat dibuka di panel admin. */
export async function sendTrainerRegistrationEmail(to: string, trainer: { id: string; registrationNumber: string }) {
  const { transporter, from } = createSmtpTransport();
  try {
    await transporter.sendMail({
      from: { name: "RTI Institute", address: from },
      to: { name: "", address: to },
      envelope: { from, to: [to] },
      subject: `Pendaftaran associate trainer ${trainer.registrationNumber}`,
      text: [
        "Pendaftaran associate trainer baru masuk di situs RTI Institute.",
        "",
        `Nomor pendaftaran: ${trainer.registrationNumber}`,
        `Buka detail: ${new URL(`/admin/trainer/${trainer.id}`, getPublicSiteOrigin() ?? "https://rtiinstitute.id").href}`,
      ].join("\n"),
    });
  } catch {
    console.error("Trainer registration email failed");
  } finally {
    transporter.close();
  }
}
