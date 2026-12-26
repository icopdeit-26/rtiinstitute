import { describe, expect, it } from "vitest";
import type { AssociateTrainer } from "@prisma/client";
import { hasPermission } from "@/lib/auth/rbac";
import { splitLines, TrainerRegistrationSchema } from "@/lib/trainers/registration";
import { getRticoreConfig, rticorePayload } from "@/lib/trainers/rticore";

const form = {
  name: "Contoh Uji, S.E.", headline: "Praktisi audit intern bank, 18 tahun", academyCodes: ["IAC"],
  experience: ["Memimpin audit kredit komersial", "Menyusun program audit berbasis risiko"], credentials: ["QIA, contoh penerbit"],
  email: " Contoh@Example.invalid ", whatsapp: "0812-0000-0000", city: "Bandung", deliveryModes: ["INHOUSE"],
  statementConsent: true, dataConsent: true,
};
const error = (change: object) => TrainerRegistrationSchema.safeParse({ ...form, ...change }).error?.issues[0]?.message;

describe("pendaftaran trainer", () => {
  it("menerima isian Formulir B dan tidak menganggap izin publikasi sudah diberikan", () => {
    expect(TrainerRegistrationSchema.parse(form)).toMatchObject({ email: "contoh@example.invalid", publicationConsent: false, linkedinUrl: "", note: "" });
  });

  it("menolak isian yang kurang atau tidak sah", () => {
    expect(error({ dataConsent: false })).toContain("pemrosesan data pribadi");
    expect(error({ statementConsent: false })).toContain("kebenaran data");
    expect(error({ experience: [form.experience[0]] })).toContain("minimal 2 pengalaman");
    expect(error({ academyCodes: [] })).toContain("academy");
    expect(error({ whatsapp: "hubungi saya" })).toContain("WhatsApp");
    expect(error({ linkedinUrl: "https://linkedin.com.example.invalid/in/x" })).toContain("LinkedIn");
    expect(error({ linkedinUrl: "javascript:alert(1)" })).toContain("LinkedIn");
    expect(error({ linkedinUrl: "https://www.linkedin.com/in/nama-contoh/" })).toBeUndefined();
  });

  it("memecah daftar per baris", () => expect(splitLines(" satu \r\n\n dua ")).toEqual(["satu", "dua"]));
});

describe("sambungan RTICORE", () => {
  const token = "t".repeat(40);
  const config = (url: string, extra: object = {}) => getRticoreConfig({ NODE_ENV: "production", RTICORE_TRAINER_SYNC_URL: url, RTICORE_TRAINER_SYNC_TOKEN: token, ...extra });

  it("mati tanpa HTTPS atau token yang cukup panjang", () => {
    expect(config("https://rticore.example.invalid/api/erp/trainer-sync")?.token).toBe(token);
    for (const url of ["", "http://rticore.example.invalid/x", "http://127.0.0.1:3000/x", "https://user:pass@rticore.example.invalid/x", "https://rticore.example.invalid/x?token=1"]) {
      expect(config(url), url).toBeNull();
    }
    expect(config("https://rticore.example.invalid/x", { RTICORE_TRAINER_SYNC_TOKEN: "pendek" })).toBeNull();
  });

  it("tidak mengirim CV, catatan, atau kontak trainer yang datanya dihapus", () => {
    const trainer = {
      id: "3f0c", revision: 4, status: "APPROVED", registrationNumber: "AT-2026-0000000000", name: form.name, headline: form.headline, email: "contoh@example.invalid",
      whatsapp: form.whatsapp, city: form.city, academyCodes: ["IAC"], deliveryModes: ["INHOUSE"], note: "RAHASIA", reviewNotes: "RAHASIA", experience: ["RAHASIA"], linkedinUrl: "RAHASIA",
    } as unknown as AssociateTrainer;
    expect(JSON.stringify(rticorePayload(trainer))).not.toContain("RAHASIA");
    expect(rticorePayload(trainer)).toMatchObject({ status: "active", email: "contoh@example.invalid", revision: 4 });
    expect(rticorePayload({ ...trainer, status: "ERASED", name: "Data dihapus" })).toMatchObject({ status: "erased", email: null, whatsapp: null, city: null, headline: null });
  });
});

it("hanya Super Admin dan Training Ops yang mengelola trainer", () => {
  expect((["SUPER_ADMIN", "CONTENT_EDITOR", "PRICING_MANAGER", "SALES_AM", "TRAINING_OPS", "CHATBOT_MANAGER", "VIEWER"] as const).filter((role) => hasPermission(role, "trainers:manage")))
    .toEqual(["SUPER_ADMIN", "TRAINING_OPS"]);
});
