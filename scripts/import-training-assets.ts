import { open, realpath } from "node:fs/promises";
import path from "node:path";
import { prisma } from "../src/lib/db/prisma";
import {
  inspectTrainingFile, MAX_TRAINING_ASSET_BYTES, trainingDownloadUrl,
} from "../src/lib/catalog/training-asset-storage";

const publicPrefix = "/uploads/training-kits/";
const staffPrefix = "/api/admin/training-kits/files/";
const repo = path.resolve(process.env.RTI_LEGACY_ASSET_ROOT || process.cwd());

async function loadLegacyFile(url: string) {
  const wasPublic = url.startsWith(publicPrefix);
  const parts = url.slice((wasPublic ? publicPrefix : staffPrefix).length).split("/");
  if (parts.length !== (wasPublic ? 2 : 1) ||
      parts.some(part => !/^[a-zA-Z0-9._-]+$/.test(part) || part === "." || part === "..")) {
    throw new Error("Invalid legacy filepath");
  }
  const source = await realpath(path.join(repo, wasPublic ? "public/uploads/training-kits" : "storage/training-kits"));
  const file = await realpath(path.join(source, ...parts));
  const relative = path.relative(source, file);
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) throw new Error("Invalid legacy filepath");
  const stream = await open(file, "r");
  try {
    const stats = await stream.stat();
    if (!stats.isFile() || stats.size > MAX_TRAINING_ASSET_BYTES) throw new Error("Invalid legacy file size");
    const bytes = new Uint8Array(await stream.readFile());
    const name = parts.at(-1)!;
    const type = inspectTrainingFile(name, bytes);
    if (!type) throw new Error("Invalid legacy file format");
    return { bytes, name, type, wasPublic };
  } finally {
    await stream.close();
  }
}

async function main() {
  const execute = process.argv.includes("--execute");
  const assets = await prisma.programTrainingAsset.findMany({
    where: {
      deletedAt: null,
      OR: [{ fileUrl: { startsWith: publicPrefix } }, { fileUrl: { startsWith: staffPrefix } }],
    },
    select: { id: true, fileUrl: true, fileName: true },
  });
  let ready = 0;
  let failed = 0;
  for (const asset of assets) {
    try {
      const source = await loadLegacyFile(asset.fileUrl!);
      if (execute) {
        await prisma.$transaction(async tx => {
          const updated = await tx.programTrainingAsset.updateMany({
            where: { id: asset.id, fileUrl: asset.fileUrl, deletedAt: null },
            data: {
              fileUrl: trainingDownloadUrl(asset.id),
              fileName: asset.fileName || source.name,
              mimeType: source.type,
              fileSizeBytes: source.bytes.byteLength,
              // Previously public links must be reviewed explicitly before republishing.
              visibility: source.wasPublic ? "INTERNAL_ONLY" : undefined,
            },
          });
          if (updated.count === 0) return;
          await tx.trainingAssetBinary.create({ data: { assetId: asset.id, content: source.bytes } });
          await tx.auditLog.create({
            data: { action: "TRAINING_ASSET_MIGRATED", entityType: "PROGRAM_TRAINING_ASSET", entityId: asset.id },
          });
        });
      }
      ready++;
    } catch {
      failed++;
      console.error("Aset lama perlu ditinjau", asset.id);
    }
  }
  console.log(JSON.stringify({ execute, assets: assets.length, ready, failed }));
  if (failed) process.exitCode = 1;
}

main().catch(() => { console.error("Migrasi aset gagal."); process.exitCode = 1; }).finally(() => prisma.$disconnect());
