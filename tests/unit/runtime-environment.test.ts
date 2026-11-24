import { describe, expect, it } from "vitest";
import { assertProductionEnvironment } from "@/lib/config/runtime-environment";

const environment = {
  NODE_ENV: "production",
  DATABASE_URL: "postgresql://rti@db.example.invalid/rti?sslmode=require&sslaccept=strict",
  NEXT_PUBLIC_SITE_URL: "https://rti.example.invalid",
  TOTP_ENCRYPTION_KEY: "11".repeat(32),
  PRICE_ACCESS_SECRET: "22".repeat(32),
  AUTH_RATE_LIMIT_SECRET: "33".repeat(32),
  RTI_INGRESS_SHARED_SECRET: "44".repeat(32),
  RTI_TRUST_IP_HEADER: "x-rti-client-ip",
  RTI_NOTIFICATION_WEBHOOK_URL: "https://relay.example.invalid/",
  RTI_NOTIFICATION_WEBHOOK_SECRET: "s".repeat(32),
  RTI_NOTIFICATION_WORKER_TOKEN: "t".repeat(32),
} satisfies NodeJS.ProcessEnv;

describe("production transport configuration", () => {
  it("accepts a verified PostgreSQL TLS configuration", () => {
    expect(() => assertProductionEnvironment(environment)).not.toThrow();
  });

  it("rejects ambiguous PostgreSQL TLS settings", () => {
    expect(() => assertProductionEnvironment({
      ...environment,
      DATABASE_URL: `${environment.DATABASE_URL}&sslmode=disable`,
    })).toThrow(/parameter sslmode dan sslaccept yang unik/);
  });

  it("rejects a disabled Node.js certificate check", () => {
    expect(() => assertProductionEnvironment({
      ...environment,
      NODE_TLS_REJECT_UNAUTHORIZED: "0",
    })).toThrow(/Verifikasi sertifikat TLS/);
  });

  it("accepts managed hosting mode without custom nginx ingress secret or notification relay", () => {
    expect(() => assertProductionEnvironment({
      NODE_ENV: "production",
      RTI_INGRESS_MODE: "managed",
      DATABASE_URL: environment.DATABASE_URL,
      NEXT_PUBLIC_SITE_URL: environment.NEXT_PUBLIC_SITE_URL,
      TOTP_ENCRYPTION_KEY: environment.TOTP_ENCRYPTION_KEY,
      PRICE_ACCESS_SECRET: environment.PRICE_ACCESS_SECRET,
      AUTH_RATE_LIMIT_SECRET: environment.AUTH_RATE_LIMIT_SECRET,
    })).not.toThrow();
  });
});
