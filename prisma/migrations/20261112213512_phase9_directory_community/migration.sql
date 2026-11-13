-- CreateTable
CREATE TABLE "OrganizationPublicProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "mission" TEXT NOT NULL DEFAULT '',
    "website" TEXT,
    "city" TEXT,
    "state" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'OTHER',
    "serviceTypes" TEXT NOT NULL DEFAULT '',
    "size" TEXT,
    "showTaxStatus" BOOLEAN NOT NULL DEFAULT false,
    "taxStatus" TEXT,
    "publicEmail" TEXT,
    "publicPhone" TEXT,
    "facebookUrl" TEXT,
    "instagramUrl" TEXT,
    "linkedinUrl" TEXT,
    "xUrl" TEXT,
    "youtubeUrl" TEXT,
    "logoMediaId" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "OrganizationPublicProfile_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "OrganizationPublicProfile_logoMediaId_fkey" FOREIGN KEY ("logoMediaId") REFERENCES "MediaAsset" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CommunityDiscussion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'GENERAL',
    "resourceUrl" TEXT,
    "pinned" BOOLEAN NOT NULL DEFAULT false,
    "authorId" TEXT NOT NULL,
    "removedAt" DATETIME,
    "removedById" TEXT,
    "removalReason" TEXT,
    "lastActivityAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CommunityDiscussion_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "CommunityDiscussion_removedById_fkey" FOREIGN KEY ("removedById") REFERENCES "user" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CommunityReply" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "discussionId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "removedAt" DATETIME,
    "removedById" TEXT,
    "removalReason" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CommunityReply_discussionId_fkey" FOREIGN KEY ("discussionId") REFERENCES "CommunityDiscussion" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CommunityReply_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "CommunityReply_removedById_fkey" FOREIGN KEY ("removedById") REFERENCES "user" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CommunityDiscussionReaction" (
    "userId" TEXT NOT NULL,
    "discussionId" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'LIKE',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("userId", "discussionId"),
    CONSTRAINT "CommunityDiscussionReaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CommunityDiscussionReaction_discussionId_fkey" FOREIGN KEY ("discussionId") REFERENCES "CommunityDiscussion" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CommunityReplyReaction" (
    "userId" TEXT NOT NULL,
    "replyId" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'LIKE',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("userId", "replyId"),
    CONSTRAINT "CommunityReplyReaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CommunityReplyReaction_replyId_fkey" FOREIGN KEY ("replyId") REFERENCES "CommunityReply" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CommunityDiscussionFollow" (
    "userId" TEXT NOT NULL,
    "discussionId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("userId", "discussionId"),
    CONSTRAINT "CommunityDiscussionFollow_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CommunityDiscussionFollow_discussionId_fkey" FOREIGN KEY ("discussionId") REFERENCES "CommunityDiscussion" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CommunityCategoryFollow" (
    "userId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("userId", "category"),
    CONSTRAINT "CommunityCategoryFollow_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CommunityDiscussionSave" (
    "userId" TEXT NOT NULL,
    "discussionId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("userId", "discussionId"),
    CONSTRAINT "CommunityDiscussionSave_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CommunityDiscussionSave_discussionId_fkey" FOREIGN KEY ("discussionId") REFERENCES "CommunityDiscussion" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CommunityReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reporterId" TEXT NOT NULL,
    "discussionId" TEXT,
    "replyId" TEXT,
    "category" TEXT NOT NULL DEFAULT 'OTHER',
    "details" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "reviewedById" TEXT,
    "reviewedAt" DATETIME,
    "resolutionNote" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CommunityReport_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CommunityReport_discussionId_fkey" FOREIGN KEY ("discussionId") REFERENCES "CommunityDiscussion" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CommunityReport_replyId_fkey" FOREIGN KEY ("replyId") REFERENCES "CommunityReply" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CommunityReport_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "user" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_user" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'CONTRIBUTOR',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "accountType" TEXT NOT NULL DEFAULT 'PUBLIC',
    "memberRole" TEXT NOT NULL DEFAULT 'INDIVIDUAL',
    "communityDisplayName" TEXT,
    "communityBio" TEXT,
    "communityProfileVisible" BOOLEAN NOT NULL DEFAULT false
);
INSERT INTO "new_user" ("accountType", "createdAt", "email", "emailVerified", "id", "image", "memberRole", "name", "role", "status", "updatedAt") SELECT "accountType", "createdAt", "email", "emailVerified", "id", "image", "memberRole", "name", "role", "status", "updatedAt" FROM "user";
DROP TABLE "user";
ALTER TABLE "new_user" RENAME TO "user";
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "OrganizationPublicProfile_organizationId_key" ON "OrganizationPublicProfile"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "OrganizationPublicProfile_slug_key" ON "OrganizationPublicProfile"("slug");

-- CreateIndex
CREATE INDEX "OrganizationPublicProfile_published_state_category_idx" ON "OrganizationPublicProfile"("published", "state", "category");

-- CreateIndex
CREATE INDEX "OrganizationPublicProfile_published_name_idx" ON "OrganizationPublicProfile"("published", "name");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityDiscussion_slug_key" ON "CommunityDiscussion"("slug");

-- CreateIndex
CREATE INDEX "CommunityDiscussion_category_removedAt_lastActivityAt_idx" ON "CommunityDiscussion"("category", "removedAt", "lastActivityAt");

-- CreateIndex
CREATE INDEX "CommunityDiscussion_authorId_idx" ON "CommunityDiscussion"("authorId");

-- CreateIndex
CREATE INDEX "CommunityDiscussion_pinned_lastActivityAt_idx" ON "CommunityDiscussion"("pinned", "lastActivityAt");

-- CreateIndex
CREATE INDEX "CommunityReply_discussionId_removedAt_createdAt_idx" ON "CommunityReply"("discussionId", "removedAt", "createdAt");

-- CreateIndex
CREATE INDEX "CommunityReply_authorId_idx" ON "CommunityReply"("authorId");

-- CreateIndex
CREATE INDEX "CommunityDiscussionReaction_discussionId_type_idx" ON "CommunityDiscussionReaction"("discussionId", "type");

-- CreateIndex
CREATE INDEX "CommunityReplyReaction_replyId_type_idx" ON "CommunityReplyReaction"("replyId", "type");

-- CreateIndex
CREATE INDEX "CommunityDiscussionFollow_discussionId_idx" ON "CommunityDiscussionFollow"("discussionId");

-- CreateIndex
CREATE INDEX "CommunityCategoryFollow_category_idx" ON "CommunityCategoryFollow"("category");

-- CreateIndex
CREATE INDEX "CommunityDiscussionSave_discussionId_idx" ON "CommunityDiscussionSave"("discussionId");

-- CreateIndex
CREATE INDEX "CommunityDiscussionSave_userId_createdAt_idx" ON "CommunityDiscussionSave"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "CommunityReport_status_createdAt_idx" ON "CommunityReport"("status", "createdAt");

-- CreateIndex
CREATE INDEX "CommunityReport_reporterId_idx" ON "CommunityReport"("reporterId");

-- CreateIndex
CREATE INDEX "CommunityReport_discussionId_idx" ON "CommunityReport"("discussionId");

-- CreateIndex
CREATE INDEX "CommunityReport_replyId_idx" ON "CommunityReport"("replyId");
