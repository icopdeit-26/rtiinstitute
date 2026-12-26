import { describe, expect, it } from "vitest";
import { NEXT_ACADEMY_PROGRAM, NextAcademySchema } from "@/lib/leads/next-academy";
import { buildLeadFormView } from "@/lib/leads/lead-detail";

describe("NeXT Academy pre-registration", () => {
  const valid = { name: "Peserta Contoh", email: "peserta@example.com", whatsapp: "081234567890", profile: "Mahasiswa", city: "Yogyakarta", adult: true, pdpConsent: true };

  it("accepts a participant profile and both contact channels", () => {
    expect(NextAcademySchema.safeParse(valid).success).toBe(true);
    expect(NextAcademySchema.safeParse({ ...valid, whatsapp: "", organization: "" }).success).toBe(true);
  });

  it("requires consent, a valid email, a supported profile and city", () => {
    for (const override of [{ pdpConsent: false }, { adult: false }, { email: "invalid" }, { profile: "invalid" }, { city: "" }, { whatsapp: "invalid" }, { name: "x" }, { message: "x".repeat(501) }]) {
      expect(NextAcademySchema.safeParse({ ...valid, ...override }).success).toBe(false);
    }
  });

  it("maps participant information into existing administrator details", () => {
    const view = buildLeadFormView({ participantProfile: "Mahasiswa", city: "Yogyakarta" }, [{ title: NEXT_ACADEMY_PROGRAM.title, code: NEXT_ACADEMY_PROGRAM.code, participants: 1 }]);
    expect(view.groups.flatMap((group) => group.fields)).toContainEqual({ label: "Profil peserta", value: "Mahasiswa" });
    expect(view.groups.flatMap((group) => group.fields)).toContainEqual({ label: "Domisili", value: "Yogyakarta" });
    expect(view.programs[0].code).toBe(NEXT_ACADEMY_PROGRAM.code);
  });
});
