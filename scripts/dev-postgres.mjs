import path from "node:path";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const DATA_DIR = path.resolve(process.cwd(), ".pglite-data");
const PORT = Number(process.env.PGPORT || 5432);
const HOST = process.env.PGHOST || "127.0.0.1";

fs.mkdirSync(DATA_DIR, { recursive: true });

async function main() {
  const db = await PGlite.create({ dataDir: DATA_DIR });

  const server = new PGLiteSocketServer({
    db,
    port: PORT,
    host: HOST,
    maxConnections: 50,
  });

  await server.start();
  console.log(`[RTI Local PostgreSQL] Listening on postgresql://postgres:postgres@${HOST}:${PORT}/postgres`);
  console.log(`[RTI Local PostgreSQL] Data directory: ${DATA_DIR}`);

  const shutdown = async () => {
    console.log("\n[RTI Local PostgreSQL] Shutting down cleanly...");
    await server.stop();
    await db.close();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("[RTI Local PostgreSQL] Failed to start:", err);
  process.exit(1);
});
