-- AlterTable
ALTER TABLE "categories" ADD COLUMN "display_order" INTEGER NOT NULL DEFAULT 0;

UPDATE "categories" AS c
SET "display_order" = o.position
FROM (SELECT "id", (ROW_NUMBER() OVER (ORDER BY "name") - 1)::INTEGER AS position FROM "categories") AS o
WHERE c."id" = o."id";
