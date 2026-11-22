BEGIN;

-- Version numbers are allocated per entity in a single INSERT ... SELECT MAX+1 statement.
-- This constraint is the backstop that makes two concurrent editors impossible to interleave
-- into the same versionNo; it replaces the plain index on the same columns, which a unique
-- constraint already provides.

-- Collapse any duplicate version numbers recorded before the constraint existed, keeping the
-- earliest row of each group and renumbering the rest onto free numbers for that entity.
WITH duplicates AS (
  SELECT "id", "entityType", "entityId",
         ROW_NUMBER() OVER (
           PARTITION BY "entityType", "entityId", "versionNo"
           ORDER BY "createdAt", "id"
         ) AS rank
  FROM "ContentVersion"
), renumber AS (
  SELECT d."id",
         (SELECT MAX(v."versionNo") FROM "ContentVersion" v
          WHERE v."entityType" = d."entityType" AND v."entityId" = d."entityId")
         + ROW_NUMBER() OVER (ORDER BY d."entityType", d."entityId", d."id") AS "versionNo"
  FROM duplicates d
  WHERE d.rank > 1
)
UPDATE "ContentVersion" AS target
SET "versionNo" = renumber."versionNo"
FROM renumber
WHERE target."id" = renumber."id";

-- DropIndex
DROP INDEX IF EXISTS "ContentVersion_entityType_entityId_versionNo_idx";

-- CreateIndex
CREATE UNIQUE INDEX "ContentVersion_entityType_entityId_versionNo_key"
  ON "ContentVersion"("entityType", "entityId", "versionNo");

COMMIT;
