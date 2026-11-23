import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { maskEmail } from "@/lib/utils";

export interface AuditInput {
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  before?: unknown;
  after?: unknown;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function writeAuditEntry(db: Pick<Prisma.TransactionClient, "auditLog">, input: AuditInput): Promise<void> {
  await db.auditLog.create({
    data: {
      actorId: input.actorId ?? null,
      actorEmail: input.actorEmail ? maskEmail(input.actorEmail) : null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      beforeJson: input.before == null ? Prisma.JsonNull : input.before as Prisma.InputJsonValue,
      afterJson: input.after == null ? Prisma.JsonNull : input.after as Prisma.InputJsonValue,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent?.slice(0, 250) ?? null,
    },
  });
}

export async function recordAuditLog(input: AuditInput): Promise<void> {
  try {
    await writeAuditEntry(prisma, input);
  } catch (err) {
    // Never log the raw error: Prisma attaches query text and argument values.
    console.error("[AuditLog] Failed to write audit entry:", err instanceof Error ? err.name : "Unknown");
  }
}

/**
 * Allocates the next version number and writes the row in one statement, so two editors saving
 * the same entity can never be handed the same versionNo. ContentVersion carries a unique
 * constraint on (entityType, entityId, versionNo) as the backstop.
 *
 * Outside a transaction a losing writer retries. Inside a caller-supplied transaction a
 * unique violation would abort that transaction, so allocation is serialized up front with a
 * transaction-scoped advisory lock instead.
 */
export async function createContentVersion(params: {
  entityType: string;
  entityId: string;
  snapshot: unknown;
  createdById?: string | null;
  note?: string;
}, db: Pick<Prisma.TransactionClient, "contentVersion" | "$queryRaw"> = prisma): Promise<number> {
  const snapshot = JSON.stringify(params.snapshot);
  const note = params.note ?? null;
  const createdById = params.createdById ?? null;
  const inTransaction = db !== prisma;

  if (inTransaction) {
    await db.$queryRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`content-version:${params.entityType}:${params.entityId}`}, 0))::text`;
  }

  for (let attempt = 1; ; attempt++) {
    try {
      const [row] = await db.$queryRaw<{ versionNo: number }[]>`
        INSERT INTO "ContentVersion" ("id", "entityType", "entityId", "versionNo", "snapshotJson", "note", "createdById", "createdAt")
        SELECT ${randomUUID()}::uuid, ${params.entityType}, ${params.entityId}::uuid,
               COALESCE(MAX(existing."versionNo"), 0) + 1, ${snapshot}::jsonb, ${note}, ${createdById}::uuid, now()
        FROM "ContentVersion" AS existing
        WHERE existing."entityType" = ${params.entityType} AND existing."entityId" = ${params.entityId}::uuid
        RETURNING "versionNo"
      `;
      return row.versionNo;
    } catch (error) {
      // A raw statement surfaces the unique violation either as P2002 or as P2010 carrying
      // PostgreSQL SQLSTATE 23505.
      const conflict = error instanceof Prisma.PrismaClientKnownRequestError
        && (error.code === "P2002"
          || (error.code === "P2010" && (error.meta as { code?: string } | undefined)?.code === "23505"));
      if (!conflict || inTransaction || attempt >= 5) throw error;
    }
  }
}
