import "server-only";
import { prisma } from "@/lib/prisma";
import { organizationCan } from "@/lib/organization-permissions";
import type { ComplianceDeadlineInput } from "@/lib/compliance/schemas";
import {
  monthRange,
  normalizeMonthKey,
  reminderIsDue,
  startOfUtcDay,
  upcomingDeadlines,
} from "@/lib/compliance/dates";
import { requireActiveAccount } from "@/server/account";
import { writeAudit } from "@/server/audit";
import { NotFoundError } from "@/server/errors";
import {
  requireOrganizationAccess,
} from "@/server/organizations";

function monthWindow(monthKey: string) {
  return monthRange(normalizeMonthKey(monthKey));
}

export async function getComplianceCalendar(
  accountId: string,
  organizationId: string,
  requestedMonth: string | null | undefined,
) {
  const membership = await requireOrganizationAccess(
    accountId,
    organizationId,
    "organization.compliance.view",
  );
  const now = new Date();
  const monthKey = normalizeMonthKey(requestedMonth, now);
  const { start, endExclusive } = monthWindow(monthKey);

  const deadlines = await prisma.complianceDeadline.findMany({
    where: { organizationId },
    orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
    include: {
      createdBy: { select: { id: true, name: true } },
    },
  });

  const monthDeadlines = deadlines.filter(
    (deadline) =>
      deadline.dueDate >= start && deadline.dueDate < endExclusive,
  );
  const open = deadlines.filter((deadline) => !deadline.completedAt);
  const upcoming = upcomingDeadlines(deadlines, now, 90);
  const stats = {
    open: open.length,
    overdue: open.filter(
      (deadline) => startOfUtcDay(deadline.dueDate) < startOfUtcDay(now),
    ).length,
    dueThisMonth: monthDeadlines.filter((deadline) => !deadline.completedAt)
      .length,
    remindersDue: open.filter((deadline) =>
      reminderIsDue(
        deadline.dueDate,
        deadline.reminderDaysBefore,
        deadline.completedAt,
        now,
      ),
    ).length,
    completed: deadlines.filter((deadline) => deadline.completedAt).length,
  };

  return {
    membership,
    organization: membership.organization,
    monthKey,
    monthDeadlines,
    upcoming,
    stats,
    canManage: organizationCan(
      membership.role,
      "organization.compliance.manage",
    ),
  };
}

export async function getComplianceDeadline(accountId: string, id: string) {
  const deadline = await prisma.complianceDeadline.findUnique({
    where: { id },
    include: {
      organization: { select: { id: true, name: true } },
      createdBy: { select: { id: true, name: true } },
    },
  });
  if (!deadline) throw new NotFoundError("Deadline not found.");
  const membership = await requireOrganizationAccess(
    accountId,
    deadline.organizationId,
    "organization.compliance.view",
  );
  return {
    deadline,
    organization: deadline.organization,
    canManage: organizationCan(
      membership.role,
      "organization.compliance.manage",
    ),
  };
}

export async function createComplianceDeadline(
  accountId: string,
  organizationId: string,
  input: ComplianceDeadlineInput,
) {
  const membership = await requireOrganizationAccess(
    accountId,
    organizationId,
    "organization.compliance.manage",
  );
  const account = await requireActiveAccount(accountId);
  const deadline = await prisma.complianceDeadline.create({
    data: {
      organizationId,
      title: input.title.trim(),
      notes: input.notes ?? "",
      type: input.type,
      classification: input.classification,
      dueDate: input.dueDate,
      reminderDaysBefore: input.reminderDaysBefore,
      sourceUrl: input.sourceUrl,
      createdById: accountId,
    },
  });
  await writeAudit({
    actor: account,
    action: "compliance.deadline.create",
    entityType: "ComplianceDeadline",
    entityId: deadline.id,
    summary: `Added ${input.classification === "LEGAL_REQUIREMENT" ? "legal deadline" : "compliance date"} “${deadline.title}” to “${membership.organization.name}”.`,
  });
  return deadline;
}

export async function updateComplianceDeadline(
  accountId: string,
  id: string,
  input: ComplianceDeadlineInput,
) {
  const existing = await prisma.complianceDeadline.findUnique({
    where: { id },
    include: { organization: { select: { name: true } } },
  });
  if (!existing) throw new NotFoundError("Deadline not found.");
  await requireOrganizationAccess(
    accountId,
    existing.organizationId,
    "organization.compliance.manage",
  );
  const account = await requireActiveAccount(accountId);
  const deadline = await prisma.complianceDeadline.update({
    where: { id },
    data: {
      title: input.title.trim(),
      notes: input.notes ?? "",
      type: input.type,
      classification: input.classification,
      dueDate: input.dueDate,
      reminderDaysBefore: input.reminderDaysBefore,
      sourceUrl: input.sourceUrl,
    },
  });
  await writeAudit({
    actor: account,
    action: "compliance.deadline.update",
    entityType: "ComplianceDeadline",
    entityId: deadline.id,
    summary: `Updated compliance date “${deadline.title}” for “${existing.organization.name}”.`,
  });
  return deadline;
}

export async function toggleComplianceDeadline(accountId: string, id: string) {
  const existing = await prisma.complianceDeadline.findUnique({
    where: { id },
    include: { organization: { select: { name: true } } },
  });
  if (!existing) throw new NotFoundError("Deadline not found.");
  await requireOrganizationAccess(
    accountId,
    existing.organizationId,
    "organization.compliance.manage",
  );
  const account = await requireActiveAccount(accountId);
  const completedAt = existing.completedAt ? null : new Date();
  const deadline = await prisma.complianceDeadline.update({
    where: { id },
    data: { completedAt },
  });
  await writeAudit({
    actor: account,
    action: "compliance.deadline.complete",
    entityType: "ComplianceDeadline",
    entityId: deadline.id,
    summary: `${completedAt ? "Marked complete" : "Reopened"} compliance date “${deadline.title}” for “${existing.organization.name}”.`,
  });
  return deadline;
}

export async function deleteComplianceDeadline(accountId: string, id: string) {
  const existing = await prisma.complianceDeadline.findUnique({
    where: { id },
    include: { organization: { select: { name: true } } },
  });
  if (!existing) throw new NotFoundError("Deadline not found.");
  await requireOrganizationAccess(
    accountId,
    existing.organizationId,
    "organization.compliance.manage",
  );
  const account = await requireActiveAccount(accountId);
  await prisma.complianceDeadline.delete({ where: { id } });
  await writeAudit({
    actor: account,
    action: "compliance.deadline.delete",
    entityType: "ComplianceDeadline",
    entityId: id,
    summary: `Deleted compliance date “${existing.title}” from “${existing.organization.name}”.`,
  });
}
