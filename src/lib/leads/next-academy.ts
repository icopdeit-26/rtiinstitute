import { z } from "zod";
import { parseInquiryContact } from "./inquiry-needs";

export const NEXT_ACADEMY_SEGMENT = "next-academy";
export const NEXT_ACADEMY_PROGRAM = {
  code: "NEXT-BASIC-1-2027",
  title: "NeXT Academy – Basic 1: Dasar Keamanan Siber",
  registration: "Dibuka sekarang",
  period: "Februari 2027",
  location: "Yogyakarta",
  format: "Hybrid",
  duration: "40 jam · 4 akhir pekan (8 sesi)",
} as const;

export const PARTICIPANT_PROFILES = ["Mahasiswa", "Fresh graduate", "Profesional", "Umum"] as const;

export const NextAcademySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().min(3).max(254).refine((value) => Boolean(parseInquiryContact(value)?.email)),
  whatsapp: z.string().trim().max(40).refine((value) => !value || Boolean(parseInquiryContact(value)?.whatsapp)).optional(),
  organization: z.string().trim().max(160).optional(),
  profile: z.enum(PARTICIPANT_PROFILES),
  city: z.string().trim().min(2).max(100),
  message: z.string().trim().max(500).optional(),
  website: z.string().max(200).optional(),
  adult: z.literal(true),
  pdpConsent: z.literal(true),
});

