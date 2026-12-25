import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/auth/password-reset/request/route";
import { RequestSecurityError } from "@/lib/auth/request-security";

const mocks = vi.hoisted(() => ({
  checkRateLimit: vi.fn(),
  findFirst: vi.fn(),
  assertSmtpConfigured: vi.fn(),
  sendAdminPasswordResetEmail: vi.fn(),
}));

vi.mock("@/lib/auth/rate-limit", () => ({ checkRateLimit: mocks.checkRateLimit }));
vi.mock("@/lib/db/prisma", () => ({ prisma: { user: { findFirst: mocks.findFirst } } }));
vi.mock("@/lib/auth/password-reset-email", () => ({
  assertSmtpConfigured: mocks.assertSmtpConfigured,
  sendAdminPasswordResetEmail: mocks.sendAdminPasswordResetEmail,
}));

const origin = "https://rti.example.invalid";
const secret = "b7".repeat(32);

function request(email: string, ip: string) {
  return new Request(origin + "/api/auth/password-reset/request", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: origin,
      "X-RTI-Ingress-Key": secret,
      "X-RTI-Client-IP": ip,
    },
    body: JSON.stringify({ email }),
  });
}

describe("Password recovery rate-limit isolation", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin);
    vi.stubEnv("RTI_INGRESS_MODE", "");
    vi.stubEnv("RTI_TRUST_IP_HEADER", "x-rti-client-ip");
    vi.stubEnv("RTI_INGRESS_SHARED_SECRET", secret);
    mocks.findFirst.mockResolvedValue(null);
    mocks.checkRateLimit.mockResolvedValue(undefined);
  });

  afterEach(() => { vi.unstubAllEnvs(); });

  it("uses the same normalized mailbox budget for different verified clients", async () => {
    for (const [email, ip] of [
      ["Member@Example.com", "192.0.2.1"],
      ["member@example.com", "192.0.2.2"],
    ]) {
      expect((await POST(request(email, ip))).status).toBe(200);
    }

    const mailboxCalls = mocks.checkRateLimit.mock.calls.filter(
      ([namespace]) => namespace === "admin-password-reset-account",
    );
    expect(mailboxCalls).toEqual([
      ["admin-password-reset-account", ["member@example.com"], { limit: 8, windowSeconds: 3600 }],
      ["admin-password-reset-account", ["member@example.com"], { limit: 8, windowSeconds: 3600 }],
    ]);
    expect(mocks.sendAdminPasswordResetEmail).not.toHaveBeenCalled();
  });

  it("rejects a depleted mailbox budget before account lookup or email delivery", async () => {
    mocks.checkRateLimit.mockImplementation(async (namespace: string) => {
      if (namespace === "admin-password-reset-account") {
        throw new RequestSecurityError(429, "Terlalu banyak percobaan.", 60);
      }
    });
    const response = await POST(request("member@example.com", "192.0.2.3"));
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("60");
    expect(mocks.findFirst).not.toHaveBeenCalled();
    expect(mocks.sendAdminPasswordResetEmail).not.toHaveBeenCalled();
  });
});
