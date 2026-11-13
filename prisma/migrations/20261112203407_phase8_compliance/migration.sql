-- CreateTable
CREATE TABLE "ComplianceDeadline" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "type" TEXT NOT NULL DEFAULT 'OTHER',
    "classification" TEXT NOT NULL DEFAULT 'ORGANIZATIONAL',
    "dueDate" DATETIME NOT NULL,
    "reminderDaysBefore" INTEGER,
    "sourceUrl" TEXT,
    "completedAt" DATETIME,
    "createdById" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ComplianceDeadline_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ComplianceDeadline_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ComplianceDeadline_organizationId_dueDate_idx" ON "ComplianceDeadline"("organizationId", "dueDate");

-- CreateIndex
CREATE INDEX "ComplianceDeadline_organizationId_completedAt_idx" ON "ComplianceDeadline"("organizationId", "completedAt");

-- CreateIndex
CREATE INDEX "ComplianceDeadline_organizationId_type_idx" ON "ComplianceDeadline"("organizationId", "type");
