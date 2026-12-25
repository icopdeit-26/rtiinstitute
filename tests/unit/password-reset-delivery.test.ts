import { createHash } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/auth/password-reset/request/route";

const mocks = vi.hoisted(() => ({
  after: vi.fn(),
  findFirst: vi.fn(),
  create: vi.fn(),
  deleteMany: vi.fn(),
  send: vi.fn(),
}));

vi.mock("next/server", async (original) => ({ ...await original<typeof import("next/server")>(), after: mocks.after }));
vi.mock("@/lib/auth/rate-limit", () => ({ checkRateLimit: vi.fn() }));
vi.mock("@/lib/auth/password-reset-email", () => ({ assertSmtpConfigured: vi.fn(), sendAdminPasswordResetEmail: mocks.send }));
vi.mock("@/lib/db/prisma", () => {
  const adminPasswordReset = { create: mocks.create, deleteMany: mocks.deleteMany };
  return { prisma: {
    user: { findFirst: mocks.findFirst },
    adminPasswordReset,
    $transaction: (run: (tx: object) => unknown) => run({ adminPasswordReset }),
  } };
});

const origin = "https://rti.example.invalid";
const account = { id: "user-1", email: "staf@example.invalid" };

function submit() {
  return POST(new Request(`${origin}/api/auth/password-reset/request`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin, "X-Real-IP": "192.0.2.1", Host: "evil.example.invalid" },
    body: JSON.stringify({ email: account.email }),
  }));
}

describe("password reset delivery", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin);
    vi.stubEnv("RTI_INGRESS_MODE", "managed");
    mocks.deleteMany.mockResolvedValue({ count: 0 });
  });
  afterEach(() => vi.unstubAllEnvs());

  it("answers identically for unknown and known mailboxes before any delivery work", async () => {
    mocks.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce(account);
    const [unknown, known] = [await submit(), await submit()];
    expect([known.status, await known.text()]).toEqual([unknown.status, await unknown.text()]);
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.send).not.toHaveBeenCalled();
    expect(mocks.after).toHaveBeenCalledOnce();
  });

  it("sends the token only in the fragment of the canonical origin and stores its hash", async () => {
    mocks.findFirst.mockResolvedValue(account);
    await submit();
    await mocks.after.mock.calls[0][0]();
    const [recipient, link] = mocks.send.mock.calls[0];
    const url = new URL(link);
    expect(recipient).toBe(account.email);
    expect([url.origin, url.search]).toEqual([origin, ""]);
    const token = new URLSearchParams(url.hash.slice(1)).get("token") ?? "";
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect(mocks.create.mock.calls[0][0].data.tokenHash).toBe(createHash("sha256").update(token).digest("hex"));
  });

  it("revokes the token when delivery fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocks.findFirst.mockResolvedValue(account);
    mocks.send.mockRejectedValue(new Error("smtp"));
    await submit();
    await mocks.after.mock.calls[0][0]();
    const { tokenHash } = mocks.create.mock.calls[0][0].data;
    expect(mocks.deleteMany).toHaveBeenLastCalledWith({ where: { tokenHash } });
  });
});
