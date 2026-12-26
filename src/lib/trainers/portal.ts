import { createHash, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { RequestSecurityError } from "@/lib/auth/request-security";

const digest = (value: string) => createHash("sha256").update(value).digest();

/**
 * Server trainer.rtiinstitute.id meneruskan pendaftaran dengan token antarserver. Subdomain itu tetap di luar
 * batas kepercayaan browser, jadi tanpa token permintaan melewati pemeriksaan asal seperti biasa.
 * Mengembalikan alamat pengunjung yang dicatat server trainer, atau null bila bukan dari sana.
 */
export function trainerPortalVisitor(headers: Headers, environment = process.env): string | null {
  const authorization = headers.get("authorization");
  if (authorization === null) return null;
  const expected = environment.RTI_TRAINER_INTAKE_TOKEN?.trim() ?? "";
  const supplied = /^Bearer (\S{32,256})$/.exec(authorization)?.[1] ?? "";
  if (!/^\S{32,256}$/.test(expected) || !supplied || !timingSafeEqual(digest(supplied), digest(expected))) {
    throw new RequestSecurityError(401, "Token antarserver tidak valid.");
  }
  const visitor = headers.get("x-rti-visitor-ip")?.trim() ?? "";
  if (!isIP(visitor)) throw new RequestSecurityError(400, "Alamat pengunjung tidak valid.");
  return visitor;
}
