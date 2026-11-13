import "server-only";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ACCOUNT_ROADMAP_STEPS, accountRoadmapProgress } from "@/lib/account/roadmap";
import type {
  accountProfileSchema,
  reminderSchema,
  taskSchema,
} from "@/lib/account/schemas";
import type { accountReportSchema } from "@/lib/account/schemas";
import type { accountCommunityProfileSchema } from "@/lib/account/schemas";
import { getTool } from "@/lib/tools/catalog";
import { writeAudit } from "@/server/audit";
import { ForbiddenError, NotFoundError, ValidationError } from "@/server/errors";
import { listFavoriteDocuments } from "@/server/documents";
import { enforceAccountWriteLimit } from "@/server/rate-limit";

export async function requireActiveAccount(accountId: string) {
  const account = await prisma.user.findUnique({
    where: { id: accountId },
    select: {
      id: true,
      name: true,
      email: true,
      accountType: true,
      memberRole: true,
      status: true,
      role: true,
      communityDisplayName: true,
      communityBio: true,
      communityProfileVisible: true,
    },
  });
  if (!account || account.status !== "ACTIVE") {
    throw new ForbiddenError("Your session is no longer active.");
  }
  return account;
}

export async function updateAccountProfile(
  accountId: string,
  input: z.infer<typeof accountProfileSchema>,
  community?: z.infer<typeof accountCommunityProfileSchema>,
) {
  const account = await requireActiveAccount(accountId);
  await prisma.user.update({
    where: { id: accountId },
    data: {
      name: input.name.trim(),
      memberRole: input.memberRole,
      ...(community
        ? {
            communityDisplayName: community.communityDisplayName,
            communityBio: community.communityBio,
            communityProfileVisible: community.communityProfileVisible,
          }
        : {}),
    },
  });
  await writeAudit({
    actor: account,
    action: "account.profile.update",
    entityType: "User",
    entityId: accountId,
    summary: "Updated profile and community privacy settings.",
  });
}

export async function listAccountSessions(accountId: string) {
  await requireActiveAccount(accountId);
  return prisma.session.findMany({
    where: { userId: accountId },
    orderBy: { updatedAt: "desc" },
    take: 50,
    select: {
      id: true,
      createdAt: true,
      updatedAt: true,
      expiresAt: true,
      ipAddress: true,
      userAgent: true,
    },
  });
}

export async function revokeOtherAccountSessions(
  accountId: string,
  currentSessionId: string | null,
) {
  const account = await requireActiveAccount(accountId);
  const result = await prisma.session.deleteMany({
    where: {
      userId: accountId,
      ...(currentSessionId ? { id: { not: currentSessionId } } : {}),
    },
  });
  await writeAudit({
    actor: account,
    action: "account.sessions.revoke",
    entityType: "User",
    entityId: accountId,
    summary: `Revoked ${result.count} other session(s).`,
  });
  return result.count;
}

export async function getMyTasks(accountId: string) {
  await requireActiveAccount(accountId);
  const memberships = await prisma.organizationMember.findMany({
    where: { userId: accountId },
    select: { organizationId: true },
  });
  return prisma.task.findMany({
    where: {
      OR: [
        {
          organizationId: null,
          OR: [{ assigneeId: accountId }, { createdById: accountId }],
        },
        {
          organizationId: { in: memberships.map((row) => row.organizationId) },
        },
      ],
    },
    orderBy: [{ completedAt: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
    take: 200,
    include: {
      organization: { select: { id: true, name: true, slug: true } },
      assignee: { select: { id: true, name: true, email: true } },
      createdBy: { select: { id: true, name: true } },
    },
  });
}

export async function createPersonalTask(
  accountId: string,
  input: z.infer<typeof taskSchema>,
) {
  const account = await requireActiveAccount(accountId);
  await enforceAccountWriteLimit(accountId, "personal-task", {
    limit: 60,
    windowSeconds: 60 * 60,
  });
  const task = await prisma.task.create({
    data: {
      title: input.title.trim(),
      notes: input.notes ?? "",
      dueDate: input.dueDate,
      assigneeId: accountId,
      createdById: accountId,
    },
  });
  await writeAudit({
    actor: account,
    action: "task.personal.create",
    entityType: "Task",
    entityId: task.id,
    summary: `Created personal task “${task.title}”.`,
  });
  return task;
}

export async function toggleTaskCompletion(
  accountId: string,
  taskId: string,
) {
  await requireActiveAccount(accountId);
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { organization: { select: { id: true } } },
  });
  if (!task) throw new NotFoundError("Task not found.");

  let allowed = task.assigneeId === accountId;
  if (task.organizationId) {
    const membership = await prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: task.organizationId,
          userId: accountId,
        },
      },
      select: { role: true },
    });
    if (!membership) throw new ForbiddenError();
    if (!["VIEWER"].includes(membership.role)) allowed = true;
  }
  if (!allowed) {
    throw new ForbiddenError("Only an assignee or an authorized organization member can update this task.");
  }

  const completedAt = task.completedAt ? null : new Date();
  return prisma.task.update({
    where: { id: taskId },
    data: { completedAt },
  });
}

export async function deleteTask(accountId: string, taskId: string) {
  await requireActiveAccount(accountId);
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new NotFoundError("Task not found.");

  let allowed = !task.organizationId && task.assigneeId === accountId;
  if (task.organizationId) {
    const membership = await prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: task.organizationId,
          userId: accountId,
        },
      },
      select: { role: true },
    });
    if (!membership) throw new ForbiddenError();
    allowed =
      ["OWNER", "ADMIN", "STAFF"].includes(membership.role) ||
      task.createdById === accountId;
  }
  if (!allowed) throw new ForbiddenError("You cannot delete this task.");

  await prisma.task.delete({ where: { id: taskId } });
}

export async function listSavedArticles(accountId: string) {
  await requireActiveAccount(accountId);
  const bookmarks = await prisma.contentBookmark.findMany({
    where: {
      userId: accountId,
      content: {
        status: "PUBLISHED",
        deletedAt: null,
        publishedAt: { lte: new Date() },
      },
    },
    orderBy: { createdAt: "desc" },
    include: {
      content: {
        select: {
          id: true,
          title: true,
          slug: true,
          summary: true,
          type: true,
          publishedAt: true,
          category: { select: { name: true, slug: true } },
        },
      },
    },
  });
  return bookmarks.map((bookmark) => bookmark.content);
}

export async function isContentBookmarked(accountId: string, contentId: string) {
  const found = await prisma.contentBookmark.findUnique({
    where: { userId_contentId: { userId: accountId, contentId } },
    select: { userId: true },
  });
  return Boolean(found);
}

export async function toggleContentBookmark(accountId: string, contentId: string) {
  await requireActiveAccount(accountId);
  const content = await prisma.content.findFirst({
    where: {
      id: contentId,
      status: "PUBLISHED",
      deletedAt: null,
      publishedAt: { lte: new Date() },
    },
    select: { id: true },
  });
  if (!content) throw new NotFoundError("That article is not available.");

  const existing = await prisma.contentBookmark.findUnique({
    where: { userId_contentId: { userId: accountId, contentId } },
  });
  if (existing) {
    await prisma.contentBookmark.delete({
      where: { userId_contentId: { userId: accountId, contentId } },
    });
    return { saved: false };
  }
  await prisma.contentBookmark.create({ data: { userId: accountId, contentId } });
  return { saved: true };
}

export async function isLearningComplete(accountId: string, contentId: string) {
  const found = await prisma.learningProgress.findUnique({
    where: { userId_contentId: { userId: accountId, contentId } },
    select: { userId: true },
  });
  return Boolean(found);
}

export async function toggleLearningComplete(accountId: string, contentId: string) {
  await requireActiveAccount(accountId);
  const content = await prisma.content.findFirst({
    where: {
      id: contentId,
      status: "PUBLISHED",
      deletedAt: null,
      publishedAt: { lte: new Date() },
    },
    select: { id: true },
  });
  if (!content) throw new NotFoundError("That guide is not available.");

  const existing = await prisma.learningProgress.findUnique({
    where: { userId_contentId: { userId: accountId, contentId } },
  });
  if (existing) {
    await prisma.learningProgress.delete({
      where: { userId_contentId: { userId: accountId, contentId } },
    });
    return { completed: false };
  }
  await prisma.learningProgress.create({ data: { userId: accountId, contentId } });
  return { completed: true };
}

export async function listLearningProgress(accountId: string) {
  await requireActiveAccount(accountId);
  const [marks, publishedCount] = await Promise.all([
    prisma.learningProgress.findMany({
      where: {
        userId: accountId,
        content: {
          status: "PUBLISHED",
          deletedAt: null,
          publishedAt: { lte: new Date() },
        },
      },
      orderBy: { completedAt: "desc" },
      include: {
        content: {
          select: {
            id: true,
            title: true,
            slug: true,
            publishedAt: true,
            category: { select: { name: true, slug: true } },
          },
        },
      },
    }),
    prisma.content.count({
      where: {
        status: "PUBLISHED",
        deletedAt: null,
        publishedAt: { lte: new Date() },
      },
    }),
  ]);
  return {
    items: marks,
    completedCount: marks.length,
    publishedCount,
    percent:
      publishedCount === 0 ? 0 : Math.round((marks.length / publishedCount) * 100),
  };
}

export async function isCalculatorSaved(accountId: string, toolSlug: string) {
  const found = await prisma.savedCalculator.findUnique({
    where: { userId_toolSlug: { userId: accountId, toolSlug } },
    select: { userId: true },
  });
  return Boolean(found);
}

export async function toggleSavedCalculator(accountId: string, toolSlug: string) {
  await requireActiveAccount(accountId);
  const tool = getTool(toolSlug);
  if (!tool) throw new NotFoundError("Calculator not found.");

  const existing = await prisma.savedCalculator.findUnique({
    where: { userId_toolSlug: { userId: accountId, toolSlug } },
  });
  if (existing) {
    await prisma.savedCalculator.delete({
      where: { userId_toolSlug: { userId: accountId, toolSlug } },
    });
    return { saved: false };
  }
  await prisma.savedCalculator.create({ data: { userId: accountId, toolSlug } });
  return { saved: true };
}

export async function listSavedCalculators(accountId: string) {
  await requireActiveAccount(accountId);
  const rows = await prisma.savedCalculator.findMany({
    where: { userId: accountId },
    orderBy: { createdAt: "desc" },
  });
  return rows
    .map((row) => ({ ...row, tool: getTool(row.toolSlug) }))
    .filter((row): row is typeof row & { tool: NonNullable<typeof row.tool> } =>
      Boolean(row.tool),
    );
}

export async function getRoadmapForAccount(accountId: string) {
  await requireActiveAccount(accountId);
  const rows = await prisma.roadmapStep.findMany({ where: { userId: accountId } });
  const byKey = new Map(rows.map((row) => [row.stepKey, row]));
  const completedKeys = new Set(
    rows.filter((row) => row.completed).map((row) => row.stepKey),
  );
  return {
    steps: ACCOUNT_ROADMAP_STEPS.map((step) => ({
      ...step,
      completed: byKey.get(step.key)?.completed ?? false,
      notes: byKey.get(step.key)?.notes ?? "",
    })),
    progress: accountRoadmapProgress(completedKeys),
  };
}

export async function saveRoadmapProgress(
  accountId: string,
  input: Record<string, { completed: boolean; notes: string }>,
) {
  await requireActiveAccount(accountId);
  const allowedKeys = new Set(ACCOUNT_ROADMAP_STEPS.map((step) => step.key));
  const clean = Object.entries(input)
    .filter(([key]) => allowedKeys.has(key))
    .map(([key, value]) => ({
      key,
      completed: Boolean(value.completed),
      notes: String(value.notes ?? "").trim().slice(0, 1000),
    }));

  await prisma.$transaction(
    clean.map((entry) =>
      prisma.roadmapStep.upsert({
        where: { userId_stepKey: { userId: accountId, stepKey: entry.key } },
        create: {
          userId: accountId,
          stepKey: entry.key,
          completed: entry.completed,
          notes: entry.notes,
        },
        update: { completed: entry.completed, notes: entry.notes },
      }),
    ),
  );

  return accountRoadmapProgress(
    new Set(clean.filter((entry) => entry.completed).map((entry) => entry.key)),
  );
}

export async function listComplianceReminders(accountId: string) {
  await requireActiveAccount(accountId);
  return prisma.complianceReminder.findMany({
    where: { userId: accountId },
    orderBy: [{ completedAt: "asc" }, { dueDate: "asc" }],
    take: 200,
  });
}

export async function createComplianceReminder(
  accountId: string,
  input: z.infer<typeof reminderSchema>,
) {
  const account = await requireActiveAccount(accountId);
  await enforceAccountWriteLimit(accountId, "compliance-reminder", {
    limit: 60,
    windowSeconds: 60 * 60,
  });
  const reminder = await prisma.complianceReminder.create({
    data: {
      userId: accountId,
      title: input.title.trim(),
      notes: input.notes ?? "",
      dueDate: new Date(`${input.dueDate}T00:00:00.000Z`),
    },
  });
  await writeAudit({
    actor: account,
    action: "reminder.create",
    entityType: "ComplianceReminder",
    entityId: reminder.id,
    summary: `Created reminder “${reminder.title}”.`,
  });
  return reminder;
}

export async function toggleComplianceReminder(accountId: string, id: string) {
  await requireActiveAccount(accountId);
  const reminder = await prisma.complianceReminder.findFirst({
    where: { id, userId: accountId },
  });
  if (!reminder) throw new NotFoundError("Reminder not found.");
  return prisma.complianceReminder.update({
    where: { id },
    data: { completedAt: reminder.completedAt ? null : new Date() },
  });
}

export async function deleteComplianceReminder(accountId: string, id: string) {
  await requireActiveAccount(accountId);
  const reminder = await prisma.complianceReminder.findFirst({
    where: { id, userId: accountId },
  });
  if (!reminder) throw new NotFoundError("Reminder not found.");
  await prisma.complianceReminder.delete({ where: { id } });
}

export async function createAccountReport(
  accountId: string,
  input: z.infer<typeof accountReportSchema>,
) {
  const account = await requireActiveAccount(accountId);
  const since = new Date(Date.now() - 60 * 60 * 1000);
  const reportCount = await prisma.accountReport.count({
    where: { reporterId: accountId, createdAt: { gte: since } },
  });
  if (reportCount >= 5) {
    throw new ValidationError(
      "You have submitted too many account reports. Wait before trying again.",
    );
  }

  let subjectUserId: string | null = null;
  if (input.subjectEmail) {
    if (input.subjectEmail === account.email.toLowerCase()) {
      throw new ValidationError("You cannot report your own account.");
    }
    const subject = await prisma.user.findUnique({
      where: { email: input.subjectEmail },
      select: { id: true },
    });
    subjectUserId = subject?.id ?? null;
  }

  const report = await prisma.accountReport.create({
    data: {
      reporterId: accountId,
      subjectUserId,
      subjectEmail: input.subjectEmail,
      category: input.category as never,
      details: input.details.trim(),
    },
  });
  await writeAudit({
    actor: account,
    action: "account.report.create",
    entityType: "AccountReport",
    entityId: report.id,
    summary: `Submitted a ${input.category.toLowerCase()} account report.`,
  });
  return report;
}

export async function listMyReports(accountId: string) {
  await requireActiveAccount(accountId);
  return prisma.accountReport.findMany({
    where: { reporterId: accountId },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      category: true,
      status: true,
      createdAt: true,
      reviewedAt: true,
      resolutionNote: true,
    },
  });
}

type MembershipSummary = Prisma.OrganizationMemberGetPayload<{
  include: {
    organization: {
      select: {
        id: true;
        name: true;
        slug: true;
        state: true;
        type: true;
        taxExemptStatus: true;
      };
    };
  };
}>;

export async function listOrganizationMemberships(
  accountId: string,
): Promise<MembershipSummary[]> {
  await requireActiveAccount(accountId);
  const memberships = await prisma.organizationMember.findMany({
    where: { userId: accountId },
    include: {
      organization: {
        select: {
          id: true,
          name: true,
          slug: true,
          state: true,
          type: true,
          taxExemptStatus: true,
        },
      },
    },
  });
  const rank: Record<string, number> = {
    OWNER: 6,
    ADMIN: 5,
    STAFF: 4,
    BOARD_MEMBER: 3,
    VOLUNTEER: 2,
    VIEWER: 1,
  };
  return memberships.sort((a, b) => rank[b.role] - rank[a.role]);
}

export async function getAccountOverview(accountId: string) {
  await requireActiveAccount(accountId);
  const now = new Date();
  const inThirtyDays = new Date(now);
  inThirtyDays.setDate(inThirtyDays.getDate() + 30);

  const [
    memberships,
    tasks,
    reminders,
    bookmarks,
    savedDocuments,
    roadmapRows,
    learningMarks,
    publishedCount,
    savedCalculators,
  ] = await Promise.all([
    listOrganizationMemberships(accountId),
    getMyTasks(accountId),
    prisma.complianceReminder.findMany({
      where: { userId: accountId },
      orderBy: [{ completedAt: "asc" }, { dueDate: "asc" }],
      take: 4,
    }),
    prisma.contentBookmark.findMany({
      where: {
        userId: accountId,
        content: {
          status: "PUBLISHED",
          deletedAt: null,
          publishedAt: { lte: now },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: {
        content: {
          select: {
            title: true,
            slug: true,
            publishedAt: true,
            category: { select: { name: true } },
          },
        },
      },
    }),
    listFavoriteDocuments(accountId),
    prisma.roadmapStep.findMany({ where: { userId: accountId } }),
    prisma.learningProgress.count({
      where: {
        userId: accountId,
        content: {
          status: "PUBLISHED",
          deletedAt: null,
          publishedAt: { lte: now },
        },
      },
    }),
    prisma.content.count({
      where: { status: "PUBLISHED", deletedAt: null, publishedAt: { lte: now } },
    }),
    prisma.savedCalculator.count({ where: { userId: accountId } }),
  ]);

  const openTasks = tasks.filter((task) => !task.completedAt);
  const upcomingReminders = reminders.filter(
    (reminder) =>
      !reminder.completedAt &&
      reminder.dueDate >= now &&
      reminder.dueDate <= inThirtyDays,
  );

  return {
    membership: memberships[0] ?? null,
    memberships,
    openTasks: openTasks.slice(0, 4),
    openTaskCount: openTasks.length,
    overdueTaskCount: openTasks.filter(
      (task) => task.dueDate && task.dueDate < now,
    ).length,
    reminders,
    upcomingReminderCount: upcomingReminders.length,
    overdueReminderCount: reminders.filter(
      (reminder) => !reminder.completedAt && reminder.dueDate < now,
    ).length,
    bookmarks,
    bookmarkCount: await prisma.contentBookmark.count({
      where: {
        userId: accountId,
        content: { status: "PUBLISHED", deletedAt: null, publishedAt: { lte: now } },
      },
    }),
    savedDocumentCount: savedDocuments.length,
    recentSavedDocuments: savedDocuments.slice(0, 3),
    roadmapProgress: accountRoadmapProgress(
      new Set(roadmapRows.filter((row) => row.completed).map((row) => row.stepKey)),
    ),
    learningProgress: {
      completed: learningMarks,
      published: publishedCount,
      percent:
        publishedCount === 0
          ? 0
          : Math.round((learningMarks / publishedCount) * 100),
    },
    savedCalculatorCount: savedCalculators,
  };
}
