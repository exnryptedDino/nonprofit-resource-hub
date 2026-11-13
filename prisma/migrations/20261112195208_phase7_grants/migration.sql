-- CreateTable
CREATE TABLE "GrantOpportunity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "fundingOrganization" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "geographicScope" TEXT NOT NULL DEFAULT 'NATIONAL',
    "geographicEligibility" TEXT NOT NULL,
    "amountMin" INTEGER,
    "amountMax" INTEGER,
    "amountNotes" TEXT,
    "opensAt" DATETIME,
    "deadline" DATETIME,
    "deadlineNotes" TEXT,
    "recurrence" TEXT NOT NULL DEFAULT 'ONE_TIME',
    "eligibilityRequirements" TEXT NOT NULL,
    "requiredDocuments" TEXT NOT NULL,
    "applicationUrl" TEXT,
    "sourceUrl" TEXT NOT NULL,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "lastVerifiedAt" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "needsReview" BOOLEAN NOT NULL DEFAULT false,
    "reviewNote" TEXT,
    "flaggedAt" DATETIME,
    "flaggedById" TEXT,
    "archivedAt" DATETIME,
    "createdById" TEXT NOT NULL,
    "updatedById" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "GrantOpportunity_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "GrantOpportunity_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "user" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GrantOpportunity_flaggedById_fkey" FOREIGN KEY ("flaggedById") REFERENCES "user" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GrantEligibleState" (
    "grantId" TEXT NOT NULL,
    "stateCode" TEXT NOT NULL,

    PRIMARY KEY ("grantId", "stateCode"),
    CONSTRAINT "GrantEligibleState_grantId_fkey" FOREIGN KEY ("grantId") REFERENCES "GrantOpportunity" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GrantEligibleOrganization" (
    "grantId" TEXT NOT NULL,
    "orgType" TEXT NOT NULL,

    PRIMARY KEY ("grantId", "orgType"),
    CONSTRAINT "GrantEligibleOrganization_grantId_fkey" FOREIGN KEY ("grantId") REFERENCES "GrantOpportunity" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GrantSave" (
    "userId" TEXT NOT NULL,
    "grantId" TEXT NOT NULL,
    "shortlisted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("userId", "grantId"),
    CONSTRAINT "GrantSave_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GrantSave_grantId_fkey" FOREIGN KEY ("grantId") REFERENCES "GrantOpportunity" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GrantApplication" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "grantId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'RESEARCHING',
    "personalDeadline" DATETIME,
    "notes" TEXT NOT NULL DEFAULT '',
    "requestedAmount" INTEGER,
    "awardedAmount" INTEGER,
    "submittedAt" DATETIME,
    "decisionAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "GrantApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GrantApplication_grantId_fkey" FOREIGN KEY ("grantId") REFERENCES "GrantOpportunity" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "GrantOpportunity_slug_key" ON "GrantOpportunity"("slug");

-- CreateIndex
CREATE INDEX "GrantOpportunity_category_status_idx" ON "GrantOpportunity"("category", "status");

-- CreateIndex
CREATE INDEX "GrantOpportunity_deadline_idx" ON "GrantOpportunity"("deadline");

-- CreateIndex
CREATE INDEX "GrantOpportunity_verified_needsReview_idx" ON "GrantOpportunity"("verified", "needsReview");

-- CreateIndex
CREATE INDEX "GrantOpportunity_geographicScope_idx" ON "GrantOpportunity"("geographicScope");

-- CreateIndex
CREATE INDEX "GrantEligibleState_stateCode_idx" ON "GrantEligibleState"("stateCode");

-- CreateIndex
CREATE INDEX "GrantEligibleOrganization_orgType_idx" ON "GrantEligibleOrganization"("orgType");

-- CreateIndex
CREATE INDEX "GrantSave_grantId_idx" ON "GrantSave"("grantId");

-- CreateIndex
CREATE INDEX "GrantSave_userId_shortlisted_idx" ON "GrantSave"("userId", "shortlisted");

-- CreateIndex
CREATE INDEX "GrantApplication_userId_status_idx" ON "GrantApplication"("userId", "status");

-- CreateIndex
CREATE INDEX "GrantApplication_personalDeadline_idx" ON "GrantApplication"("personalDeadline");

-- CreateIndex
CREATE UNIQUE INDEX "GrantApplication_userId_grantId_key" ON "GrantApplication"("userId", "grantId");
