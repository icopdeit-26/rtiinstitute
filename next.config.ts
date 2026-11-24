import type { NextConfig } from "next";
import { PHASE_PRODUCTION_SERVER } from "next/constants";
import { assertProductionEnvironment } from "./src/lib/config/runtime-environment";

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  experimental: {
    proxyClientMaxBodySize: "26mb",
    cpus: Math.max(1, Number.parseInt(process.env.NEXT_BUILD_CPUS ?? "1", 10) || 1),
    workerThreads: false,
    webpackBuildWorker: false,
    webpackMemoryOptimizations: true,
    staticGenerationMaxConcurrency: 2,
    staticGenerationMinPagesPerWorker: 50,
  },
  outputFileTracingIncludes: {
    "/downloads/\\[filename\\]": ["./storage/catalog-price-documents/*"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    localPatterns: [{ pathname: "/brand/**", search: "" }],
    maximumRedirects: 0,
    contentDispositionType: "attachment",
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: process.env.NODE_ENV === "production"
          ? [...securityHeaders, { key: "Strict-Transport-Security", value: "max-age=31536000" }]
          : securityHeaders,
      },
      {
        source: "/api/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "Content-Security-Policy", value: "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'" },
        ],
      },
    ];
  },
};

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_SERVER) assertProductionEnvironment();
  return nextConfig;
}
