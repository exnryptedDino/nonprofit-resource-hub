-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Revision" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contentId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "sources" TEXT,
    "status" TEXT NOT NULL,
    "note" TEXT,
    "editorId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Revision_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "Content" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Revision_editorId_fkey" FOREIGN KEY ("editorId") REFERENCES "user" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Revision" ("body", "contentId", "createdAt", "editorId", "id", "note", "seoDescription", "seoTitle", "sources", "status", "summary", "title", "version") SELECT "body", "contentId", "createdAt", "editorId", "id", "note", "seoDescription", "seoTitle", "sources", "status", "summary", "title", "version" FROM "Revision";
DROP TABLE "Revision";
ALTER TABLE "new_Revision" RENAME TO "Revision";
CREATE INDEX "Revision_contentId_idx" ON "Revision"("contentId");
CREATE UNIQUE INDEX "Revision_contentId_version_key" ON "Revision"("contentId", "version");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
