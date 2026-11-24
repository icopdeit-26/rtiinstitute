import { isManagedIngressMode, validateIngressEnvironment } from "../auth/ingress";
import { decodeAuthSecret } from "../auth/secrets";

export function getDatabaseUrl(environment = process.env): URL {
  const url = URL.parse(environment.DATABASE_URL ?? "");
  if (!url || !["postgresql:", "postgres:"].includes(url.protocol) || !url.hostname || url.pathname.length < 2) {
    throw new Error("DATABASE_URL harus menunjuk ke database PostgreSQL.");
  }
  return url;
}

export function isLocalDatabase(url: URL): boolean {
  return !url.searchParams.has("host") && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
}

export function getMinimumPublishedPrograms(environment = process.env): number {
  const value = environment.RTI_MIN_PUBLISHED_PROGRAMS ?? "306";
  const count = Number(value);
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(count)) {
    throw new Error("RTI_MIN_PUBLISHED_PROGRAMS harus berupa bilangan bulat positif.");
  }
  return count;
}

export function getPublicFormRetentionDays(environment = process.env): number | null {
  const days = Number(environment.RTI_PUBLIC_FORM_RETENTION_DAYS);
  return Number.isInteger(days) && days >= 1 && days <= 3650 ? days : null;
}

export function assertProductionEnvironment(environment = process.env): void {
  if (environment.NODE_TLS_REJECT_UNAUTHORIZED === "0") {
    throw new Error("Verifikasi sertifikat TLS Node.js harus aktif pada produksi.");
  }
  const managed = isManagedIngressMode(environment);
  const [major, minor, patch] = process.versions.node.split(".").map(Number);
  const supported = managed
    ? (major === 24 || major === 26)
    : (major === 24 && (minor > 22 || (minor === 22 && patch >= 3)))
      || (major === 26 && (minor > 13 || (minor === 13 && patch >= 1)));
  if (!supported) {
    throw new Error(
      managed
        ? "Gunakan Node.js seri 24 LTS atau seri 26 pada mode managed hosting."
        : "Gunakan Node.js 24.22.3+ pada seri 24 atau 26.13.1+ pada seri 26.",
    );
  }

  const database = getDatabaseUrl(environment);
  const sslModes = database.searchParams.getAll("sslmode");
  const sslAccept = database.searchParams.getAll("sslaccept");
  if (sslModes.length > 1 || sslAccept.length > 1) {
    throw new Error("DATABASE_URL memerlukan parameter sslmode dan sslaccept yang unik.");
  }
  if (!isLocalDatabase(database) && (
    sslModes[0] !== "require" || sslAccept[0] !== "strict"
  )) {
    throw new Error("DATABASE_URL jarak jauh memerlukan sslmode=require dan sslaccept=strict.");
  }

  const origin = URL.parse(environment.NEXT_PUBLIC_SITE_URL ?? "");
  if (origin?.protocol !== "https:" || origin.username || origin.password || origin.pathname !== "/" || origin.search || origin.hash) {
    throw new Error("NEXT_PUBLIC_SITE_URL harus berupa origin HTTPS resmi.");
  }

  validateIngressEnvironment(environment);
  const requiredKeyNames = [
    "TOTP_ENCRYPTION_KEY",
    "PRICE_ACCESS_SECRET",
    "AUTH_RATE_LIMIT_SECRET",
    ...(!managed || environment.RTI_INGRESS_SHARED_SECRET?.trim() ? ["RTI_INGRESS_SHARED_SECRET"] : []),
  ];
  const keys = new Set(requiredKeyNames.map((name) => {
    const key = decodeAuthSecret(environment[name]);
    if (!key) throw new Error(`${name} memerlukan rahasia 32 byte.`);
    return key.toString("hex");
  }));
  if (keys.size !== requiredKeyNames.length) throw new Error("Konfigurasikan kunci autentikasi dan ingress secara terpisah.");

  const rawRelay = environment.RTI_NOTIFICATION_WEBHOOK_URL?.trim() ?? "";
  const webhookSecret = environment.RTI_NOTIFICATION_WEBHOOK_SECRET?.trim() ?? "";
  const workerToken = environment.RTI_NOTIFICATION_WORKER_TOKEN?.trim() ?? "";
  const validateNotifications = !managed || Boolean(rawRelay || webhookSecret || workerToken);
  if (validateNotifications) {
    const relay = URL.parse(rawRelay);
    if (relay?.protocol !== "https:" || relay.username || relay.password || relay.hash) {
      throw new Error("RTI_NOTIFICATION_WEBHOOK_URL harus berupa URL HTTPS relay.");
    }
    if (webhookSecret.length < 32 || workerToken.length < 32 || workerToken === webhookSecret) {
      throw new Error("Konfigurasikan rahasia webhook dan token worker yang berbeda dengan minimal 32 karakter.");
    }
    for (const value of [webhookSecret, workerToken]) {
      const decoded = decodeAuthSecret(value);
      if (decoded && keys.has(decoded.toString("hex"))) throw new Error("Gunakan rahasia notifikasi terpisah dari kunci autentikasi.");
    }
  }

  getMinimumPublishedPrograms(environment);
}
