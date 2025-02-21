-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_AnimalFeature" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "animalId" TEXT NOT NULL,
    CONSTRAINT "AnimalFeature_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_AnimalFeature" ("animalId", "createdAt", "id", "name", "updatedAt") SELECT "animalId", "createdAt", "id", "name", "updatedAt" FROM "AnimalFeature";
DROP TABLE "AnimalFeature";
ALTER TABLE "new_AnimalFeature" RENAME TO "AnimalFeature";
CREATE TABLE "new_AnimalImage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "url" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "animalId" TEXT NOT NULL,
    CONSTRAINT "AnimalImage_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_AnimalImage" ("animalId", "createdAt", "id", "updatedAt", "url") SELECT "animalId", "createdAt", "id", "updatedAt", "url" FROM "AnimalImage";
DROP TABLE "AnimalImage";
ALTER TABLE "new_AnimalImage" RENAME TO "AnimalImage";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
