import type { Prisma } from "@prisma/client";

export async function recordProgramSlugChange(
  db: Pick<Prisma.TransactionClient, "slugRedirect">,
  oldSlug: string,
  newSlug: string,
): Promise<void> {
  if (oldSlug === newSlug) return;

  const oldPath = `/program/${oldSlug}`;
  const newPath = `/program/${newSlug}`;
  await db.slugRedirect.deleteMany({ where: { entityType: "PROGRAM", oldPath: newPath } });
  await db.slugRedirect.updateMany({
    where: { entityType: "PROGRAM", newPath: oldPath },
    data: { newPath },
  });
  await db.slugRedirect.upsert({
    where: { oldPath },
    update: { newPath },
    create: { entityType: "PROGRAM", oldPath, newPath, statusCode: 301 },
  });
}
