import bcrypt from "bcryptjs";
import { authenticator } from "otplib";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/auth/login/route";
import { decryptTotpSecret, encryptTotpSecret } from "@/lib/auth/totp";

const fixture = vi.hoisted(() => ({
  findUnique: vi.fn(), findFirst: vi.fn(), updateMany: vi.fn(), begin: vi.fn(), audit: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: { user: { findUnique: fixture.findUnique, findFirst: fixture.findFirst, updateMany: fixture.updateMany } },
}));
vi.mock("@/lib/auth/session", () => ({ beginAdminLogin: fixture.begin }));
vi.mock("@/lib/auth/rate-limit", () => ({ checkRateLimit: vi.fn() }));
vi.mock("@/lib/audit/logger", () => ({ recordAuditLog: fixture.audit }));
vi.mock("@/lib/auth/request-security", () => ({
  getRateLimitClient: () => "test",
  readJsonBody: (request: Request) => request.json(),
  requestSecurityResponse: () => null,
  requireSameOrigin: vi.fn(),
}));

const password = "kata-sandi-uji-aman";
const passwordHash = bcrypt.hashSync(password, 4);

function account(extra: object) {
  return { id: "user-1", email: "staf@example.invalid", passwordHash, isActive: true, deletedAt: null, ...extra };
}

function login(value = password) {
  return POST(new Request("https://rti.example.invalid/api/auth/login", {
    method: "POST", body: JSON.stringify({ email: "staf@example.invalid", password: value }),
  }));
}

describe("production 2FA enrollment", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("TOTP_ENCRYPTION_KEY", "ab".repeat(32));
    fixture.begin.mockResolvedValue(true);
    fixture.updateMany.mockResolvedValue({ count: 1 });
  });
  afterEach(() => vi.unstubAllEnvs());

  it("creates and shows a factor for an account without one", async () => {
    fixture.findUnique.mockResolvedValue(account({ totpEnabled: false, totpSecretEncrypted: null }));
    const body = await (await login()).json();
    expect(body.requires2FASetup).toBe(true);
    expect(body.qrDataUrl).toMatch(/^data:image\/png;base64,/);
    const { where, data } = fixture.updateMany.mock.calls[0][0];
    expect(where).toMatchObject({ totpEnabled: false, totpSecretEncrypted: null });
    expect(decryptTotpSecret(data.totpSecretEncrypted)).toBe(body.manualSecret);
  });

  it("shows the provisioned factor until it is activated", async () => {
    const secret = authenticator.generateSecret(20);
    fixture.findUnique.mockResolvedValue(account({ totpEnabled: false, totpSecretEncrypted: encryptTotpSecret(secret) }));
    expect((await (await login()).json()).manualSecret).toBe(secret);
    expect(fixture.updateMany).not.toHaveBeenCalled();
  });

  it("never reveals an activated factor", async () => {
    fixture.findUnique.mockResolvedValue(account({
      totpEnabled: true, totpSecretEncrypted: encryptTotpSecret(authenticator.generateSecret(20)),
    }));
    expect(await (await login()).json()).toEqual({ requires2FAVerify: true });
  });

  it("does not reveal a factor when the password is wrong", async () => {
    fixture.findUnique.mockResolvedValue(account({ totpEnabled: false, totpSecretEncrypted: null }));
    const response = await login("kata-sandi-salah");
    expect(response.status).toBe(401);
    expect(await response.json()).not.toHaveProperty("manualSecret");
    expect(fixture.updateMany).not.toHaveBeenCalled();
  });
});
