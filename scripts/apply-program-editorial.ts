import { applyProgramEditorial } from "../prisma/program-editorial";
import { prisma } from "../src/lib/db/prisma";

const args = process.argv.slice(2);
const list = (key: string) => args.find((arg) => arg.startsWith("--" + key + "="))
  ?.split("=")[1].split(",").map((text) => text.trim().toUpperCase()).filter(Boolean);
const execute = args.includes("--execute");
const backupConfirmed = args.includes("--backup-confirmed");
const unknown = args.filter((arg) =>
  arg !== "--execute" && arg !== "--backup-confirmed" && !/^--(code|academy)=[A-Za-z0-9,-]+$/.test(arg),
);
if (unknown.length || (execute && !backupConfirmed)) {
  console.error("Gunakan --code=KODE atau --academy=KODE. Eksekusi memerlukan --execute dan --backup-confirmed.");
  process.exit(1);
}

applyProgramEditorial(prisma, { execute, codes: list("code"), academies: list("academy") })
  .then((report) => {
    console.log(JSON.stringify(report, null, 2));
    if (!report.execute) console.log("Pratinjau saja; tidak ada data yang diubah.");
  })
  .catch((error) => {
    console.error("Revisi editorial tidak selesai:", error instanceof Error ? error.name : "Unknown");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
