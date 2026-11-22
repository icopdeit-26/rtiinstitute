import { createHash } from "node:crypto";

type AuthSecretName = "AUTH_RATE_LIMIT_SECRET" | "PRICE_ACCESS_SECRET" | "TOTP_ENCRYPTION_KEY";

export function decodeAuthSecret(value: string | undefined): Buffer | null {
  if (!value) return null;
  if (/^[a-f0-9]{64}$/i.test(value)) return Buffer.from(value, "hex");
  if (!/^[A-Za-z0-9_-]{43}$/.test(value)) return null;
  const decoded = Buffer.from(value, "base64url");
  return decoded.length === 32 && decoded.toString("base64url") === value ? decoded : null;
}

export function getAuthSecret(name: AuthSecretName): Buffer {
  const decoded = decodeAuthSecret(process.env[name]);
  if (decoded) return decoded;
  if (process.env.NODE_ENV === "production") {
    throw new Error(`${name} must be a separately generated 32-byte secret.`);
  }
  return createHash("sha256").update(`rti-local-development:${name}`).digest();
}
