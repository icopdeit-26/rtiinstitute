import { permanentRedirect, notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";

export async function checkSlugRedirectOrNotFound(oldPath: string): Promise<never> {
  const redirectRecord = await prisma.slugRedirect.findUnique({
    where: { oldPath: oldPath.toLowerCase() },
  });

  if (redirectRecord) {
    permanentRedirect(redirectRecord.newPath);
  }

  notFound();
}
