import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    errorFormat: process.env.NODE_ENV === "production" ? "minimal" : "colorless",
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : [],
  });

globalForPrisma.prisma = prisma;
