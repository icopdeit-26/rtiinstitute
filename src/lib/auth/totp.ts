import crypto from "node:crypto";
import { authenticator } from "otplib";
import { getAuthSecret } from "./secrets";

const STEP_SECONDS = 30;

function getCipherKey(): Buffer {
  getAuthSecret("TOTP_ENCRYPTION_KEY");
  // Keep the existing key derivation for factors enrolled with a production-grade key.
  const raw =
    process.env.TOTP_ENCRYPTION_KEY || "rti-dev-totp-key-change-in-production-32bytes";
  return crypto.createHash("sha256").update(raw).digest();
}

export function encryptTotpSecret(secret: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getCipherKey(), iv, { authTagLength: 16 });
  const encrypted = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptTotpSecret(payload: string): string {
  const [ivHex, tagHex, encHex, extra] = payload.split(":");
  if (extra !== undefined || !/^[a-f0-9]{24}$/i.test(ivHex ?? "") || !/^[a-f0-9]{32}$/i.test(tagHex ?? "") ||
      !/^(?:[a-f0-9]{2}){1,128}$/i.test(encHex ?? "")) {
    throw new Error("Invalid encrypted secret");
  }
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getCipherKey(),
    Buffer.from(ivHex, "hex"),
    { authTagLength: 16 }
  );
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encHex, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

export function generateTotpSetup(email: string) {
  const secret = authenticator.generateSecret(20);
  const otpauthUrl = authenticator.keyuri(email, "RTI Institute Admin", secret);
  return { secret, otpauthUrl };
}

export function getVerifiedTotpStep(token: string, secret: string, epoch = Date.now()): bigint | null {
  const verifier = authenticator.clone({ epoch, step: STEP_SECONDS, window: 1 });
  const delta = verifier.checkDelta(token, secret);
  return delta === null ? null : BigInt(Math.floor(epoch / (STEP_SECONDS * 1000)) + delta);
}
