-- CreateTable
CREATE TABLE "DocumentCategory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "DownloadFavorite" (
    "userId" TEXT NOT NULL,
    "downloadId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("userId", "downloadId"),
    CONSTRAINT "DownloadFavorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "DownloadFavorite_downloadId_fkey" FOREIGN KEY ("downloadId") REFERENCES "DownloadAsset" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_DownloadAsset" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "version" TEXT,
    "fileId" TEXT NOT NULL,
    "categoryId" TEXT,
    "usageInstructions" TEXT NOT NULL DEFAULT '',
    "disclaimer" TEXT,
    "previewText" TEXT,
    "lastUpdatedAt" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "publishedAt" DATETIME,
    "downloadCount" INTEGER NOT NULL DEFAULT 0,
    "createdById" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DownloadAsset_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "MediaAsset" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DownloadAsset_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "DocumentCategory" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "DownloadAsset_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_DownloadAsset" ("createdAt", "createdById", "description", "downloadCount", "fileId", "id", "kind", "publishedAt", "slug", "status", "title", "updatedAt", "version") SELECT "createdAt", "createdById", "description", "downloadCount", "fileId", "id", "kind", "publishedAt", "slug", "status", "title", "updatedAt", "version" FROM "DownloadAsset";
DROP TABLE "DownloadAsset";
ALTER TABLE "new_DownloadAsset" RENAME TO "DownloadAsset";
CREATE UNIQUE INDEX "DownloadAsset_slug_key" ON "DownloadAsset"("slug");
CREATE INDEX "DownloadAsset_kind_status_idx" ON "DownloadAsset"("kind", "status");
CREATE INDEX "DownloadAsset_categoryId_status_idx" ON "DownloadAsset"("categoryId", "status");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "DocumentCategory_slug_key" ON "DocumentCategory"("slug");

-- CreateIndex
CREATE INDEX "DownloadFavorite_downloadId_idx" ON "DownloadFavorite"("downloadId");
