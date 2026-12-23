-- RTI Institute read-only training content inventory.
-- Run against the explicitly verified RTI Institute database.
-- No file bytes, URLs, credentials or participant data are returned.
BEGIN TRANSACTION READ ONLY;
SELECT p.code, p."titleId", p.status,
  COALESCE(jsonb_typeof(p."syllabusJson") = 'array' AND p."syllabusJson" <> '[]'::jsonb, false) AS custom_syllabus,
  COALESCE(jsonb_typeof(p."trainingChecklistJson") = 'object' AND p."trainingChecklistJson" <> '{}'::jsonb, false) AS custom_checklist,
  count(DISTINCT a.id) AS asset_records,
  count(DISTINCT b."assetId") AS binary_records,
  count(DISTINCT a.category) AS asset_categories,
  count(DISTINCT r."regulationId") AS regulation_links
FROM "Program" p
LEFT JOIN "ProgramTrainingAsset" a ON a."programId" = p.id AND a."deletedAt" IS NULL
LEFT JOIN "TrainingAssetBinary" b ON b."assetId" = a.id
LEFT JOIN "ProgramRegulation" r ON r."programId" = p.id
WHERE p."deletedAt" IS NULL
GROUP BY p.id ORDER BY p.code;
ROLLBACK;
