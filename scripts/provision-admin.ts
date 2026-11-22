import { closeSync, fsyncSync, openSync, realpathSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Prisma, PrismaClient, RoleCode } from "@prisma/client";
import bcrypt from "bcryptjs";
import { decodeAuthSecret } from "../src/lib/auth/secrets";
import { encryptTotpSecret, generateTotpSetup } from "../src/lib/auth/totp";
import { getDatabaseUrl } from "../src/lib/config/runtime-environment";

class ProvisioningError extends Error {}

const prisma = new PrismaClient();

function privateEnrollmentPath(): string {
  const requested = process.env.RTI_ADMIN_ENROLLMENT_FILE ?? "";
  if (!path.isAbsolute(requested)) throw new ProvisioningError("Tetapkan RTI_ADMIN_ENROLLMENT_FILE ke jalur absolut baru.");
  const directory = realpathSync(path.dirname(requested));
  const output = path.join(directory, path.basename(requested));
  const relative = path.relative(realpathSync(process.cwd()), output);
  if (!relative || (!path.isAbsolute(relative) && relative !== ".." && !relative.startsWith(`..${path.sep}`))) {
    throw new ProvisioningError("Simpan berkas pendaftaran di luar direktori aplikasi.");
  }
  const stat = statSync(directory);
  if (!stat.isDirectory() || (process.platform !== "win32" && ((stat.mode & 0o077) !== 0 || stat.uid !== process.geteuid?.()))) {
    throw new ProvisioningError("Direktori pendaftaran harus privat dan dimiliki operator.");
  }
  return output;
}

async function main() {
  const args = process.argv.slice(2);
  const rotate = args.length === 1 && args[0] === "--rotate";
  if (args.length && !rotate) throw new ProvisioningError("Opsi yang didukung: --rotate.");
  getDatabaseUrl();
  if (!decodeAuthSecret(process.env.TOTP_ENCRYPTION_KEY)) {
    throw new ProvisioningError("Tetapkan TOTP_ENCRYPTION_KEY yang sama dengan runtime.");
  }

  const email = process.env.RTI_ADMIN_EMAIL?.trim().toLowerCase() ?? "";
  const name = process.env.RTI_ADMIN_NAME?.trim() ?? "";
  const password = process.env.RTI_ADMIN_PASSWORD ?? "";
  const roleCode = process.env.RTI_ADMIN_ROLE as RoleCode | undefined;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || name.length < 2 || name.length > 120) {
    throw new ProvisioningError("Isi RTI_ADMIN_EMAIL dan RTI_ADMIN_NAME dengan identitas staf yang valid.");
  }
  if (!roleCode || !Object.values(RoleCode).includes(roleCode)) throw new ProvisioningError("Pilih RTI_ADMIN_ROLE yang valid.");
  if (password.length < 16 || Buffer.byteLength(password, "utf8") > 72 || password === "ChangeMe!RTI2027") {
    throw new ProvisioningError("Gunakan kata sandi baru dengan minimal 16 karakter dan maksimal 72 byte UTF-8.");
  }

  const output = privateEnrollmentPath();
  const passwordHash = await bcrypt.hash(password, 12);
  const { secret, otpauthUrl } = generateTotpSetup(email);
  const totpSecretEncrypted = encryptTotpSecret(secret);
  let createdFile = false;
  try {
    await prisma.$transaction(async (database) => {
      const role = await database.role.findUniqueOrThrow({ where: { code: roleCode } });
      const existing = await database.user.findMany({ where: { email: { equals: email, mode: "insensitive" } } });
      if (existing.length > 1) throw new ProvisioningError("Alamat email cocok dengan beberapa akun. Selesaikan duplikasi terlebih dahulu.");
      const user = existing[0];
      if (rotate && (!user || !user.isActive || user.deletedAt || user.roleId !== role.id)) {
        throw new ProvisioningError("Rotasi memerlukan akun aktif dengan peran yang sama.");
      }
      if (!rotate && user) throw new ProvisioningError("Akun sudah ada. Gunakan --rotate setelah identitas staf diverifikasi.");
      const credentials = { passwordHash, totpSecretEncrypted, totpEnabled: false, totpLastUsedStep: null };
      const updated = user
        ? await database.user.update({ where: { id: user.id }, data: { ...credentials, email, name } })
        : await database.user.create({ data: { ...credentials, email, name, roleId: role.id } });
      if (user) await database.adminSession.deleteMany({ where: { userId: user.id } });
      await database.auditLog.create({ data: {
        action: rotate ? "ADMIN_CREDENTIALS_ROTATED" : "ADMIN_PROVISIONED",
        entityType: "User",
        entityId: updated.id,
        afterJson: { role: roleCode, provisionedBy: "operator-cli" },
      } });

      const descriptor = openSync(output, "wx", 0o600);
      createdFile = true;
      try {
        writeFileSync(descriptor, `Kunci pendaftaran: ${secret}\nURI autentikator: ${otpauthUrl}\n`, "utf8");
        fsyncSync(descriptor);
      } finally {
        closeSync(descriptor);
      }
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  } catch (error) {
    if (createdFile) unlinkSync(output);
    throw error;
  }
  console.log("Akun staf siap mendaftarkan autentikator. Gunakan berkas privat, lalu hapus berkas setelah login terverifikasi.");
}

main().catch((error: unknown) => {
  console.error(error instanceof ProvisioningError ? error.message : "Provisioning gagal. Periksa migrasi, konfigurasi, dan izin berkas.");
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
