import { applyCatalogContent } from "../prisma/catalog-content";
import { prisma } from "../src/lib/db/prisma";

/**
 * npm run db:content                               pratinjau, tidak menulis apa pun
 * npm run db:content -- --execute                  terapkan
 * npm run db:content -- --academy=IAC,GRC          batasi pada academy yang sudah ditinjau
 * npm run db:content -- --only=regulasi            hanya regulasi (atau: silabus)
 */
const list = (name: string) =>
  process.argv.find((argument) => argument.startsWith(`--${name}=`))?.split("=")[1].split(",").map((value) => value.trim()).filter(Boolean);

const only = list("only");
const unknown = process.argv.slice(2).filter((argument) => argument !== "--execute" && !/^--(academy|only)=/.test(argument));
if (unknown.length || only?.some((part) => part !== "regulasi" && part !== "silabus")) {
  console.error("Opsi yang dikenal: --execute, --academy=KODE,KODE, --only=regulasi atau --only=silabus");
  process.exit(1);
}

applyCatalogContent(prisma, {
  execute: process.argv.includes("--execute"),
  academies: list("academy")?.map((code) => code.toUpperCase()),
  parts: only as Array<"regulasi" | "silabus"> | undefined,
})
  .then((report) => {
    console.log(JSON.stringify({ ...report, syllabi: report.syllabi.length }, null, 2));
    if (!report.execute) console.log("Pratinjau saja. Tambahkan --execute untuk menerapkan.");
  })
  .catch((error) => {
    console.error("Pembaruan konten gagal:", error instanceof Error ? error.name : "Unknown");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
