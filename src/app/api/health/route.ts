import { getMinimumPublishedPrograms } from "@/lib/config/runtime-environment";
import { prisma } from "@/lib/db/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  let ready = false;
  try {
    ready = await prisma.$transaction(async (database) => {
      const [published, administrator] = await Promise.all([
        database.program.count({ where: { status: "PUBLISHED", deletedAt: null } }),
        database.user.findFirst({
          where: {
            role: { code: "SUPER_ADMIN" },
            isActive: true,
            deletedAt: null,
            totpEnabled: true,
            totpSecretEncrypted: { not: null },
          },
          select: { id: true },
        }),
      ]);
      return published >= getMinimumPublishedPrograms() && administrator !== null;
    }, { maxWait: 1000, timeout: 3000 });
  } catch {
    // Health responses must never include driver errors or environment details.
  }
  return Response.json({ ok: ready }, {
    status: ready ? 200 : 503,
    headers: { "Cache-Control": "private, no-store" },
  });
}
