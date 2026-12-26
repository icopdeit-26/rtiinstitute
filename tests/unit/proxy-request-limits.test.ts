import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { proxy } from "@/proxy";

vi.mock("@/lib/analytics/server-consent", () => ({ sanitizeAttribution: () => undefined }));

const origin = "https://rti.example.invalid";
const megabyte = 1024 * 1024;

function send(path: string, bytes: number, cookie?: string) {
  return proxy(new NextRequest(origin + path, {
    method: "POST",
    headers: {
      Origin: origin,
      "X-Real-IP": "192.0.2.1",
      "Content-Length": String(bytes),
      ...(cookie ? { Cookie: `rti_admin_session=${cookie}` } : {}),
    },
  }));
}

describe("proxy request size limits", () => {
  beforeEach(() => vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin));
  afterEach(() => vi.unstubAllEnvs());

  it("caps ordinary routes at 1 MB", async () => {
    expect((await send("/api/auth/login", 2 * megabyte)).status).toBe(413);
    expect((await send("/api/requests/tna", 64 * 1024)).status).toBe(200);
    expect((await send("/api/admin/programs", 512 * 1024, "a".repeat(64))).status).not.toBe(413);
  });

  it("lets the public trainer form carry a small CV, and nothing larger", async () => {
    expect((await send("/api/requests/trainer", 3 * megabyte)).status).toBe(200);
    expect((await send("/api/requests/trainer", 5 * megabyte)).status).toBe(413);
  });

  it("allows large uploads only on upload routes that carry a session cookie", async () => {
    const upload = "/api/admin/training-kits/3f0c/assets";
    expect((await send(upload, 25 * megabyte)).status).toBe(413);
    expect((await send(upload, 25 * megabyte, "a".repeat(64))).status).not.toBe(413);
    expect((await send("/api/admin/import/excel", 15 * megabyte, "a".repeat(64))).status).not.toBe(413);
    expect((await send(upload, 27 * megabyte, "a".repeat(64))).status).toBe(413);
  });
});
