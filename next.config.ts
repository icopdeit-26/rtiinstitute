import os from "node:os";

import type { NextConfig } from "next";

// Hostinger membangun pada host dengan puluhan CPU tetapi batas proses/thread (NPROC/LVE) rendah.
// Tanpa batas ini Next memakai `os.cpus().length - 1` worker (63 pada host build) dan runtime
// Rust/Tokio panik dengan "OS can't spawn worker thread: Resource temporarily unavailable".
// Batas dipasang di konfigurasi agar tetap berlaku walau build dipanggil langsung dengan
// `next build`, tanpa melalui `scripts/build.mjs`.
const buildThreadLimitDefaults: Record<string, string> = {
  NEXT_BUILD_CPUS: "1",
  TOKIO_WORKER_THREADS: "1",
  RAYON_NUM_THREADS: "1",
  UV_THREADPOOL_SIZE: "2",
};

for (const [key, value] of Object.entries(buildThreadLimitDefaults)) {
  if (!process.env[key]) {
    process.env[key] = value;
  }
}

const buildCpus = Math.max(1, Number.parseInt(process.env.NEXT_BUILD_CPUS ?? "1", 10) || 1);

// Hanya pada fase build: turunkan jumlah CPU yang dilaporkan Node sehingga setiap pustaka yang
// menghitung paralelisme sendiri (jest-worker, webpack, SWC) ikut terbatas. Runtime `next start`
// tidak disentuh.
if (process.argv.includes("build")) {
  const originalCpus = os.cpus.bind(os);
  os.cpus = function limitedCpus() {
    const cpus = originalCpus();
    return cpus.length > buildCpus ? cpus.slice(0, buildCpus) : cpus;
  };

  if (typeof os.availableParallelism === "function") {
    const originalAvailableParallelism = os.availableParallelism.bind(os);
    os.availableParallelism = function limitedAvailableParallelism() {
      return Math.min(originalAvailableParallelism(), buildCpus);
    };
  }
}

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
    cpus: buildCpus,
    workerThreads: false,
    memoryBasedWorkersCount: false,
    webpackMemoryOptimizations: true,
    staticGenerationMaxConcurrency: 1,
    staticGenerationMinPagesPerWorker: 50,
  },
  outputFileTracingIncludes: {
    "/downloads/\\[filename\\]": ["./storage/catalog-price-documents/*"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
    localPatterns: [{ pathname: "/brand/**", search: "" }],
    maximumRedirects: 0,
    contentDispositionType: "attachment",
  },
  async redirects() {
    // Alamat yang lazim diketik atau pernah direncanakan, diarahkan ke halaman yang benar-benar ada.
    return [
      ["/training", "/training-perbankan"],
      ["/training/:slug", "/pelatihan/:slug"],
      ["/pelatihan", "/training-perbankan"],
      ["/layanan", "/solusi-hrd-bank"],
      ["/solusi", "/solusi-hrd-bank"],
      ["/academy", "/training-perbankan"],
      ["/consulting", "/layanan/consulting-advisory"],
      ["/consulting/implementasi-icofr", "/layanan/pendampingan-icofr"],
      ["/topik", "/regulasi"],
      ["/insights", "/insight"],
      ["/insights/regulatory-radar", "/regulasi"],
      ["/learning-pathway", "/pathway"],
      ["/jadwal-training", "/kalender"],
      ["/favicon.ico", "/icon.png"],
    ].map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async rewrites() {
    return {
      // Beranda versi Markdown untuk agen yang memintanya. Browser, dan klien yang menyebut
      // text/html lebih dulu, tetap menerima HTML. Aturan ini sengaja tidak ditaruh di proxy:
      // rewrite di sana memakai URL absolut dan gagal bila host internal berbeda dari host publik.
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "header", key: "accept", value: "(?!.*text/html.*text/markdown).*text/markdown.*" }],
          destination: "/index.md",
        },
      ],
    };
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

export default nextConfig;
