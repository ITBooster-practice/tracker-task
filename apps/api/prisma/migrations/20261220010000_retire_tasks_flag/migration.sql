BEGIN;

SELECT "id" FROM "FeatureFlagsRevision" WHERE "id" = 'global' FOR UPDATE;

-- Задачи и доски доступны участникам проекта по обычным правилам доступа.
WITH removed AS (
    DELETE FROM "FeatureFlag" WHERE "key" = 'tasks'
    RETURNING "id"
)
UPDATE "FeatureFlagsRevision" SET "version" = "version" + 1
WHERE "id" = 'global' AND EXISTS (SELECT 1 FROM removed);

COMMIT;
