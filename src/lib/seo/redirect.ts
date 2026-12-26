import { permanentRedirect, notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";

/** Alihkan kode singkat ke slug lengkap tanpa membuang parameter kampanye seperti utm_source. */
export function redirectToSlug(path: string, query: Record<string, string | string[] | undefined>): never {
  const search = new URLSearchParams(
    Object.entries(query).flatMap(([key, value]) => [value ?? []].flat().map((item) => [key, item])),
  ).toString();
  permanentRedirect(search ? `${path}?${search}` : path);
}

export async function checkSlugRedirectOrNotFound(oldPath: string): Promise<never> {
  const redirectRecord = await prisma.slugRedirect.findUnique({
    where: { oldPath: oldPath.toLowerCase() },
  });

  if (redirectRecord) {
    permanentRedirect(redirectRecord.newPath);
  }

  notFound();
}
