BEGIN;

SELECT "id" FROM "FeatureFlagsRevision" WHERE "id" = 'global' FOR UPDATE;

-- Доступ к доскам теперь определяет раздел задач. Его состояние сохраняется.
WITH removed AS (
    DELETE FROM "FeatureFlag" WHERE "key" = 'boards'
    RETURNING "id"
)
UPDATE "FeatureFlagsRevision" SET "version" = "version" + 1
WHERE "id" = 'global' AND EXISTS (SELECT 1 FROM removed);

COMMIT;
