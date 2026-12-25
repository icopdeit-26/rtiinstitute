import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getRateLimitClient, requireSameOrigin } from "@/lib/auth/request-security";

const canonical = "https://rti.example.invalid";
const ingressSecret = "a5".repeat(32);

function request(headers?: HeadersInit) {
  return new Request("http://127.0.0.1/api/auth/logout", { method: "POST", headers });
}

describe("Production request security", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", canonical);
    vi.stubEnv("RTI_TRUST_IP_HEADER", "x-rti-client-ip");
    vi.stubEnv("RTI_INGRESS_SHARED_SECRET", ingressSecret);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("accepts the configured public origin or trusted browser origin metadata", () => {
    expect(() => requireSameOrigin(request({ Origin: canonical }))).not.toThrow();
    expect(() => requireSameOrigin(request({ Referer: `${canonical}/admin` }))).not.toThrow();
    expect(() => requireSameOrigin(request({ "Sec-Fetch-Site": "same-origin" }))).not.toThrow();
  });

  it("rejects an unknown or non-matching request origin", () => {
    const unexpected: (HeadersInit | undefined)[] = [undefined, { Origin: "null" }, { "Sec-Fetch-Site": "none" }, {
      Referer: "https://other.example.invalid/admin",
    }, { Origin: canonical, "Sec-Fetch-Site": "same-site" }];
    for (const headers of unexpected) {
      expect(() => requireSameOrigin(request(headers))).toThrow(expect.objectContaining({ status: 403 }));
    }
  });

  it("uses the normalized address from authenticated ingress", () => {
    expect(getRateLimitClient(request({
      "X-RTI-Client-IP": "::ffff:192.0.2.9",
      "X-RTI-Ingress-Key": ingressSecret,
    }))).toBe("192.0.2.9");
    expect(() => getRateLimitClient(request({ "X-RTI-Client-IP": "192.0.2.9" })))
      .toThrow(expect.objectContaining({ status: 503 }));
  });

  it("supports standard reverse-proxy headers only when RTI_INGRESS_MODE=managed", () => {
    vi.stubEnv("RTI_INGRESS_MODE", "managed");
    expect(getRateLimitClient(request({ "X-Real-IP": "::ffff:198.51.100.7" }))).toBe("198.51.100.7");
    expect(getRateLimitClient(request({ "X-Forwarded-For": "203.0.113.42" }))).toBe("203.0.113.42");
    expect(getRateLimitClient(request())).toBe("127.0.0.1");
  });

  it("ignores client-supplied addresses in managed mode", () => {
    vi.stubEnv("RTI_INGRESS_MODE", "managed");
    const verified = { "X-Real-IP": "203.0.113.42" };
    for (const spoofed of ["CF-Connecting-IP", "X-RTI-Client-IP", "X-Forwarded-For"]) {
      expect(getRateLimitClient(request({ ...verified, [spoofed]: "192.0.2.200" }))).toBe("203.0.113.42");
    }
    expect(getRateLimitClient(request({ "X-Forwarded-For": "192.0.2.200, 203.0.113.42" }))).toBe("203.0.113.42");
  });
});

describe("Development request security", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "development");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("matches loopback host aliases while still rejecting cross-origin requests", () => {
    const devRequest = (headers?: HeadersInit) =>
      new Request("http://localhost:3000/api/consent", { method: "POST", headers });

    expect(() => requireSameOrigin(devRequest({
      Host: "127.0.0.1:3000",
      Origin: "http://127.0.0.1:3000",
      "Sec-Fetch-Site": "same-origin",
    }))).not.toThrow();

    expect(() => requireSameOrigin(devRequest({
      Host: "127.0.0.1:3000",
      Origin: "https://evil.example.invalid",
      "Sec-Fetch-Site": "cross-site",
    }))).toThrow(expect.objectContaining({ status: 403 }));
  });
});
