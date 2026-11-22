import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { CatalogWorkbookError, importCatalogWorkbook, MAX_CATALOG_WORKBOOK_BYTES } from "./catalog-excel-importer";

const flags = process.argv.slice(2);
const filePath = flags.find(argument => !argument.startsWith("--")) || "04_Master_Program_Pricing_Calendar_2027.xlsx";
const dryRun = !flags.includes("--apply") || flags.includes("--dry-run");

if (!fs.existsSync(filePath)) {
  console.error(`[Excel Importer] File tidak ditemukan: ${filePath}`);
  process.exit(1);
}
const stats = fs.statSync(filePath);
if (!stats.isFile() || stats.size > MAX_CATALOG_WORKBOOK_BYTES) {
  console.error("Workbook harus berupa file dengan ukuran maksimal 15 MB.");
  process.exit(1);
}

const prisma = new PrismaClient();
const buf = fs.readFileSync(filePath);

importCatalogWorkbook(prisma, buf, path.basename(filePath), { dryRun })
  .then((report) => {
    console.log(JSON.stringify(report, null, 2));
    if (report.errors.length) process.exitCode = 1;
  })
  .catch((err) => {
    console.error(err instanceof CatalogWorkbookError ? err.message : "Impor katalog gagal.");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
