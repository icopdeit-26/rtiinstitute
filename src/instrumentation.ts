export async function register() {
  if (
    process.env.NODE_ENV === "production"
    && process.env.NEXT_RUNTIME === "nodejs"
    && process.env.NEXT_PHASE !== "phase-production-build"
  ) {
    const { assertProductionEnvironment } = await import("@/lib/config/runtime-environment");
    assertProductionEnvironment();
  }
}
