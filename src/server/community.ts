import "server-only";
import { can, isAdminRole } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import {
  COMMUNITY_LIMITS,
  COMMUNITY_CATEGORY_LABELS,
  COMMUNITY_REPORT_LABELS,
} from "@/lib/community/constants";
import {
  normalizeCommunityText,
  spamReason,
} from "@/lib/community/text";
import type {
  communityDiscussionSchema,
  communityModerationSchema,
  communityReplySchema,
  communityReportSchema,
} from "@/lib/community/schemas";
import type {
  CommunityCategory,
  CommunityReactionType,
  CommunityReportCategory,
  CommunityReportStatus,
  UserStatus,
} from "@prisma/client";
import type { z } from "zod";
import { requireActiveAccount } from "@/server/account";
import { writeAudit } from "@/server/audit";
import { sendTransactionalEmail } from "@/server/email";
import { ForbiddenError, NotFoundError, ValidationError } from "@/server/errors";

const authorSelect = {
  id: true,
  communityDisplayName: true,
  communityProfileVisible: true,
} as const;

const publicDiscussionSelect = {
  id: true,
  slug: true,
  title: true,
  body: true,
  category: true,
  resourceUrl: true,
  pinned: true,
  createdAt: true,
  lastActivityAt: true,
  author: { select: authorSelect },
} as const;

const publicReplySelect = {
  id: true,
  body: true,
  createdAt: true,
  updatedAt: true,
  author: { select: authorSelect },
} as const;

const CATEGORY_VALUES = new Set(Object.keys(COMMUNITY_CATEGORY_LABELS));

function categoryValue(value: string | undefined): CommunityCategory | null {
  if (!value || !CATEGORY_VALUES.has(value)) return null;
  return value as CommunityCategory;
}

async function validDiscussionSlug(title: string): Promise<string> {
  const base = slugify(title).slice(0, 80) || "discussion";
  let candidate = base;
  let suffix = 2;
  for (;;) {
    const existing = await prisma.communityDiscussion.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
    candidate = `${base}-${suffix++}`;
  }
}

async function requireVisibleDiscussion(idOrSlug: string, by: "id" | "slug") {
  const discussion = await prisma.communityDiscussion.findFirst({
    where: {
      ...(by === "id" ? { id: idOrSlug } : { slug: idOrSlug }),
      removedAt: null,
    },
    select: { id: true, slug: true, title: true, authorId: true },
  });
  if (!discussion) throw new NotFoundError("Discussion not found.");
  return discussion;
}

async function rateLimitPosts(accountId: string) {
  const since = new Date(Date.now() - 10 * 60 * 1000);
  const [discussions, replies] = await Promise.all([
    prisma.communityDiscussion.count({
      where: { authorId: accountId, createdAt: { gte: since } },
    }),
    prisma.communityReply.count({
      where: { authorId: accountId, createdAt: { gte: since } },
    }),
  ]);
  if (discussions + replies >= COMMUNITY_LIMITS.postsPerTenMinutes) {
    throw new ValidationError(
      "You are posting too quickly. Wait a few minutes before posting again.",
    );
  }
}

async function findDuplicateDiscussion(accountId: string, body: string) {
  return prisma.communityDiscussion.findFirst({
    where: {
      authorId: accountId,
      body,
      createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    },
    select: { slug: true },
  });
}

async function attachReplyCounts<T extends { id: string }>(
  discussions: T[],
): Promise<(T & { replyCount: number })[]> {
  if (discussions.length === 0) return [];
  const counts = await prisma.communityReply.groupBy({
    by: ["discussionId"],
    where: {
      discussionId: { in: discussions.map((discussion) => discussion.id) },
      removedAt: null,
    },
    _count: { _all: true },
  });
  const byDiscussion = new Map(
    counts.map((count) => [count.discussionId, count._count._all]),
  );
  return discussions.map((discussion) => ({
    ...discussion,
    replyCount: byDiscussion.get(discussion.id) ?? 0,
  }));
}

export async function listCommunityCategories() {
  const counts = await prisma.communityDiscussion.groupBy({
    by: ["category"],
    where: { removedAt: null },
    _count: { _all: true },
    _max: { lastActivityAt: true },
  });
  const byCategory = new Map(
    counts.map((count) => [count.category, count]),
  );
  return Object.entries(COMMUNITY_CATEGORY_LABELS).map(([value, label]) => ({
    value: value as CommunityCategory,
    label,
    discussionCount: byCategory.get(value as CommunityCategory)?._count._all ?? 0,
    lastActivityAt:
      byCategory.get(value as CommunityCategory)?._max.lastActivityAt ?? null,
  }));
}

export async function listDiscussions(input: {
  category?: string;
  q?: string;
  sort?: string;
  page?: string;
}) {
  const category = categoryValue(input.category);
  const search = input.q?.trim().slice(0, 100) ?? "";
  const sort = input.sort === "latest" ? "latest" : "active";
  const requestedPage = Number(input.page ?? "1");
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0
      ? Math.min(requestedPage, 1000)
      : 1;
  const take = 20;
  const where = {
    removedAt: null,
    ...(category ? { category } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search } },
            { body: { contains: search } },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.communityDiscussion.findMany({
      where,
      orderBy:
        sort === "latest"
          ? [{ pinned: "desc" }, { createdAt: "desc" }]
          : [{ pinned: "desc" }, { lastActivityAt: "desc" }],
      skip: (page - 1) * take,
      take,
      select: publicDiscussionSelect,
    }),
    prisma.communityDiscussion.count({ where }),
  ]);
  const items = await attachReplyCounts(rows);
  return {
    items,
    total,
    page,
    pages: Math.ceil(total / take),
    category,
    search,
    sort,
  };
}

const REPLY_PAGE_SIZE = 50;

export async function getDiscussionForViewer(
  slug: string,
  viewerId?: string | null,
  options: { replyPage?: number } = {},
) {
  const requestedPage = options.replyPage ?? 1;
  const replyPage =
    Number.isInteger(requestedPage) && requestedPage > 0
      ? Math.min(requestedPage, 1000)
      : 1;
  const discussion = await prisma.communityDiscussion.findFirst({
    where: { slug, removedAt: null },
    select: {
      ...publicDiscussionSelect,
      _count: { select: { saves: true } },
      replies: {
        where: { removedAt: null },
        orderBy: { createdAt: "asc" },
        skip: (replyPage - 1) * REPLY_PAGE_SIZE,
        take: REPLY_PAGE_SIZE,
        select: publicReplySelect,
      },
    },
  });
  if (!discussion) throw new NotFoundError("Discussion not found.");
  const replyTotal = await prisma.communityReply.count({
    where: { discussionId: discussion.id, removedAt: null },
  });
  const replyPages = Math.max(1, Math.ceil(replyTotal / REPLY_PAGE_SIZE));

  const discussionReactionRows = await prisma.communityDiscussionReaction.groupBy({
    by: ["type"],
    where: { discussionId: discussion.id },
    _count: { _all: true },
  });
  const discussionReactions: Record<CommunityReactionType, number> = {
    LIKE: 0,
    HELPFUL: 0,
    CELEBRATE: 0,
  };
  for (const row of discussionReactionRows) {
    discussionReactions[row.type] = row._count._all;
  }

  const replyIds = discussion.replies.map((reply) => reply.id);
  const [replyReactionRows, viewerReaction, viewerReplyReactions, follow, save, categoryFollow] =
    await Promise.all([
      replyIds.length
        ? prisma.communityReplyReaction.groupBy({
            by: ["replyId", "type"],
            where: { replyId: { in: replyIds } },
            _count: { _all: true },
          })
        : Promise.resolve([]),
      viewerId
        ? prisma.communityDiscussionReaction.findUnique({
            where: {
              userId_discussionId: { userId: viewerId, discussionId: discussion.id },
            },
            select: { type: true },
          })
        : Promise.resolve(null),
      viewerId && replyIds.length
        ? prisma.communityReplyReaction.findMany({
            where: { userId: viewerId, replyId: { in: replyIds } },
            select: { replyId: true, type: true },
          })
        : Promise.resolve([]),
      viewerId
        ? prisma.communityDiscussionFollow.findUnique({
            where: {
              userId_discussionId: { userId: viewerId, discussionId: discussion.id },
            },
            select: { userId: true },
          })
        : Promise.resolve(null),
      viewerId
        ? prisma.communityDiscussionSave.findUnique({
            where: {
              userId_discussionId: { userId: viewerId, discussionId: discussion.id },
            },
            select: { userId: true },
          })
        : Promise.resolve(null),
      viewerId
        ? prisma.communityCategoryFollow.findUnique({
            where: {
              userId_category: {
                userId: viewerId,
                category: discussion.category,
              },
            },
            select: { userId: true },
          })
        : Promise.resolve(null),
    ]);

  const replyReactions = new Map<string, Record<CommunityReactionType, number>>();
  for (const reply of discussion.replies) {
    replyReactions.set(reply.id, { LIKE: 0, HELPFUL: 0, CELEBRATE: 0 });
  }
  for (const row of replyReactionRows) {
    const counts = replyReactions.get(row.replyId);
    if (counts) counts[row.type] = row._count._all;
  }
  const viewerReplyMap = new Map(
    viewerReplyReactions.map((reaction) => [reaction.replyId, reaction.type]),
  );

  return {
    discussion,
    replies: discussion.replies.map((reply) => ({
      ...reply,
      reactions: replyReactions.get(reply.id) ?? {
        LIKE: 0,
        HELPFUL: 0,
        CELEBRATE: 0,
      },
      viewerReaction: viewerReplyMap.get(reply.id) ?? null,
    })),
    replyTotal,
    replyPage,
    replyPages,
    reactions: discussionReactions,
    viewer: {
      reaction: viewerReaction?.type ?? null,
      following: Boolean(follow),
      saved: Boolean(save),
      followingCategory: Boolean(categoryFollow),
    },
  };
}

export async function createDiscussion(
  accountId: string,
  input: z.infer<typeof communityDiscussionSchema>,
) {
  const account = await requireActiveAccount(accountId);
  await rateLimitPosts(accountId);
  if (
    input.category === "ANNOUNCEMENTS" &&
    !can(account.role, "community.moderate")
  ) {
    throw new ForbiddenError("Only community moderators can post announcements.");
  }
  const title = normalizeCommunityText(input.title);
  const body = normalizeCommunityText(input.body);
  const reason = spamReason(`${title}\n${body}`);
  if (reason) throw new ValidationError(reason);
  if (await findDuplicateDiscussion(accountId, body)) {
    throw new ValidationError("You already posted this discussion recently.");
  }

  const slug = await validDiscussionSlug(title);
  const discussion = await prisma.communityDiscussion.create({
    data: {
      slug,
      title,
      body,
      category: input.category as CommunityCategory,
      resourceUrl: input.resourceUrl,
      authorId: accountId,
    },
  });
  await writeAudit({
    actor: account,
    action: "community.discussion.create",
    entityType: "CommunityDiscussion",
    entityId: discussion.id,
    summary: `Created “${title}” in ${COMMUNITY_CATEGORY_LABELS[discussion.category]}.`,
  });
  return discussion;
}

export async function updateDiscussion(
  accountId: string,
  id: string,
  input: z.infer<typeof communityDiscussionSchema>,
) {
  const account = await requireActiveAccount(accountId);
  const discussion = await prisma.communityDiscussion.findUnique({
    where: { id },
    select: { authorId: true, removedAt: true, category: true },
  });
  if (!discussion) throw new NotFoundError("Discussion not found.");
  if (discussion.removedAt) throw new ValidationError("That discussion was removed.");
  if (discussion.authorId !== accountId) {
    throw new ForbiddenError("You can only edit your own discussions.");
  }
  if (
    input.category === "ANNOUNCEMENTS" &&
    !can(account.role, "community.moderate")
  ) {
    throw new ForbiddenError("Only community moderators can post announcements.");
  }
  const title = normalizeCommunityText(input.title);
  const body = normalizeCommunityText(input.body);
  const reason = spamReason(`${title}\n${body}`);
  if (reason) throw new ValidationError(reason);

  const updated = await prisma.communityDiscussion.update({
    where: { id },
    data: {
      title,
      body,
      category: input.category as CommunityCategory,
      resourceUrl: input.resourceUrl,
    },
  });
  await writeAudit({
    actor: account,
    action: "community.discussion.update",
    entityType: "CommunityDiscussion",
    entityId: id,
    summary: `Edited their discussion “${updated.title}”.`,
  });
  return updated;
}

export async function createReply(
  accountId: string,
  discussionId: string,
  input: z.infer<typeof communityReplySchema>,
) {
  const account = await requireActiveAccount(accountId);
  await rateLimitPosts(accountId);
  const discussion = await requireVisibleDiscussion(discussionId, "id");
  const body = normalizeCommunityText(input.body);
  const reason = spamReason(body);
  if (reason) throw new ValidationError(reason);
  const duplicate = await prisma.communityReply.findFirst({
    where: {
      authorId: accountId,
      discussionId,
      body,
      createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    },
    select: { id: true },
  });
  if (duplicate) throw new ValidationError("You already posted that reply.");

  const reply = await prisma.$transaction(async (tx) => {
    const created = await tx.communityReply.create({
      data: { discussionId, authorId: accountId, body },
    });
    await tx.communityDiscussion.update({
      where: { id: discussionId },
      data: { lastActivityAt: new Date() },
    });
    return created;
  });
  await writeAudit({
    actor: account,
    action: "community.reply.create",
    entityType: "CommunityReply",
    entityId: reply.id,
    summary: `Replied to “${discussion.title}”.`,
  });
  return reply;
}

export async function updateReply(
  accountId: string,
  replyId: string,
  input: z.infer<typeof communityReplySchema>,
) {
  const account = await requireActiveAccount(accountId);
  const reply = await prisma.communityReply.findUnique({
    where: { id: replyId },
    select: { authorId: true, removedAt: true, discussionId: true },
  });
  if (!reply) throw new NotFoundError("Reply not found.");
  if (reply.removedAt) throw new ValidationError("That reply was removed.");
  if (reply.authorId !== accountId) {
    throw new ForbiddenError("You can only edit your own replies.");
  }
  const body = normalizeCommunityText(input.body);
  const reason = spamReason(body);
  if (reason) throw new ValidationError(reason);
  const updated = await prisma.communityReply.update({
    where: { id: replyId },
    data: { body },
  });
  await writeAudit({
    actor: account,
    action: "community.reply.update",
    entityType: "CommunityReply",
    entityId: replyId,
    summary: "Edited their community reply.",
  });
  return updated;
}

export async function toggleDiscussionReaction(
  accountId: string,
  discussionId: string,
  type: CommunityReactionType,
) {
  await requireActiveAccount(accountId);
  await requireVisibleDiscussion(discussionId, "id");
  const existing = await prisma.communityDiscussionReaction.findUnique({
    where: { userId_discussionId: { userId: accountId, discussionId } },
    select: { type: true },
  });
  if (existing?.type === type) {
    await prisma.communityDiscussionReaction.delete({
      where: { userId_discussionId: { userId: accountId, discussionId } },
    });
    return { active: false, type };
  }
  await prisma.communityDiscussionReaction.upsert({
    where: { userId_discussionId: { userId: accountId, discussionId } },
    create: { userId: accountId, discussionId, type },
    update: { type },
  });
  return { active: true, type };
}

export async function toggleReplyReaction(
  accountId: string,
  replyId: string,
  type: CommunityReactionType,
) {
  await requireActiveAccount(accountId);
  const reply = await prisma.communityReply.findFirst({
    where: { id: replyId, removedAt: null, discussion: { removedAt: null } },
    select: { id: true },
  });
  if (!reply) throw new NotFoundError("Reply not found.");
  const existing = await prisma.communityReplyReaction.findUnique({
    where: { userId_replyId: { userId: accountId, replyId } },
    select: { type: true },
  });
  if (existing?.type === type) {
    await prisma.communityReplyReaction.delete({
      where: { userId_replyId: { userId: accountId, replyId } },
    });
    return { active: false, type };
  }
  await prisma.communityReplyReaction.upsert({
    where: { userId_replyId: { userId: accountId, replyId } },
    create: { userId: accountId, replyId, type },
    update: { type },
  });
  return { active: true, type };
}

export async function toggleDiscussionFollow(accountId: string, discussionId: string) {
  await requireActiveAccount(accountId);
  await requireVisibleDiscussion(discussionId, "id");
  const existing = await prisma.communityDiscussionFollow.findUnique({
    where: { userId_discussionId: { userId: accountId, discussionId } },
    select: { userId: true },
  });
  if (existing) {
    await prisma.communityDiscussionFollow.delete({
      where: { userId_discussionId: { userId: accountId, discussionId } },
    });
    return { following: false };
  }
  await prisma.communityDiscussionFollow.create({
    data: { userId: accountId, discussionId },
  });
  return { following: true };
}

export async function toggleCategoryFollow(
  accountId: string,
  category: CommunityCategory,
) {
  await requireActiveAccount(accountId);
  const existing = await prisma.communityCategoryFollow.findUnique({
    where: { userId_category: { userId: accountId, category } },
    select: { userId: true },
  });
  if (existing) {
    await prisma.communityCategoryFollow.delete({
      where: { userId_category: { userId: accountId, category } },
    });
    return { following: false };
  }
  await prisma.communityCategoryFollow.create({ data: { userId: accountId, category } });
  return { following: true };
}

export async function isFollowingCategory(
  accountId: string,
  category: CommunityCategory,
) {
  const follow = await prisma.communityCategoryFollow.findUnique({
    where: { userId_category: { userId: accountId, category } },
    select: { userId: true },
  });
  return Boolean(follow);
}

export async function toggleDiscussionSave(accountId: string, discussionId: string) {
  await requireActiveAccount(accountId);
  await requireVisibleDiscussion(discussionId, "id");
  const existing = await prisma.communityDiscussionSave.findUnique({
    where: { userId_discussionId: { userId: accountId, discussionId } },
    select: { userId: true },
  });
  if (existing) {
    await prisma.communityDiscussionSave.delete({
      where: { userId_discussionId: { userId: accountId, discussionId } },
    });
    return { saved: false };
  }
  await prisma.communityDiscussionSave.create({
    data: { userId: accountId, discussionId },
  });
  return { saved: true };
}

export async function createCommunityReport(
  accountId: string,
  target: { type: "discussion"; id: string } | { type: "reply"; id: string },
  input: z.infer<typeof communityReportSchema>,
) {
  const account = await requireActiveAccount(accountId);
  const since = new Date(Date.now() - 60 * 60 * 1000);
  const reportCount = await prisma.communityReport.count({
    where: { reporterId: accountId, createdAt: { gte: since } },
  });
  if (reportCount >= COMMUNITY_LIMITS.reportsPerHour) {
    throw new ValidationError("You have submitted too many reports. Wait before trying again.");
  }

  let discussionId: string | null = null;
  let replyId: string | null = null;
  let authorId: string;
  if (target.type === "discussion") {
    const discussion = await requireVisibleDiscussion(target.id, "id");
    discussionId = discussion.id;
    authorId = discussion.authorId;
  } else {
    const reply = await prisma.communityReply.findFirst({
      where: { id: target.id, removedAt: null, discussion: { removedAt: null } },
      select: { id: true, authorId: true, discussionId: true },
    });
    if (!reply) throw new NotFoundError("Reply not found.");
    discussionId = reply.discussionId;
    replyId = reply.id;
    authorId = reply.authorId;
  }
  if (authorId === accountId) {
    throw new ValidationError("You cannot report your own content.");
  }
  const duplicate = await prisma.communityReport.findFirst({
    where: {
      reporterId: accountId,
      discussionId,
      replyId,
      status: "OPEN",
    },
    select: { id: true },
  });
  if (duplicate) {
    throw new ValidationError("You already have an open report for this content.");
  }

  const report = await prisma.communityReport.create({
    data: {
      reporterId: accountId,
      discussionId,
      replyId,
      category: input.category as CommunityReportCategory,
      details: normalizeCommunityText(input.details),
    },
  });
  await writeAudit({
    actor: account,
    action: "community.report.create",
    entityType: "CommunityReport",
    entityId: report.id,
    summary: `Reported ${target.type === "discussion" ? "a discussion" : "a reply"} for ${COMMUNITY_REPORT_LABELS[input.category] ?? input.category}.`,
  });
  return report;
}

export async function getCommunityMemberProfile(userId: string) {
  const user = await prisma.user.findFirst({
    where: {
      id: userId,
      status: "ACTIVE",
      communityProfileVisible: true,
      communityDisplayName: { not: null },
    },
    select: {
      id: true,
      communityDisplayName: true,
      communityBio: true,
      createdAt: true,
      communityDiscussions: {
        where: { removedAt: null },
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          slug: true,
          title: true,
          category: true,
          createdAt: true,
          lastActivityAt: true,
        },
      },
      communityReplies: {
        where: { removedAt: null, discussion: { removedAt: null } },
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          id: true,
          body: true,
          createdAt: true,
          discussion: { select: { slug: true, title: true } },
        },
      },
    },
  });
  if (!user) throw new NotFoundError("Community profile not found.");
  return user;
}

export async function listMyCommunityActivity(accountId: string) {
  await requireActiveAccount(accountId);
  const [myDiscussions, saved, followed, categories] = await Promise.all([
    prisma.communityDiscussion.findMany({
      where: { authorId: accountId, removedAt: null },
      orderBy: { lastActivityAt: "desc" },
      take: 20,
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        createdAt: true,
        lastActivityAt: true,
      },
    }),
    prisma.communityDiscussionSave.findMany({
      where: {
        userId: accountId,
        discussion: { removedAt: null },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        discussion: {
          select: {
            id: true,
            slug: true,
            title: true,
            category: true,
            lastActivityAt: true,
          },
        },
      },
    }),
    prisma.communityDiscussionFollow.findMany({
      where: {
        userId: accountId,
        discussion: { removedAt: null },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        discussion: {
          select: {
            id: true,
            slug: true,
            title: true,
            category: true,
            lastActivityAt: true,
          },
        },
      },
    }),
    prisma.communityCategoryFollow.findMany({
      where: { userId: accountId },
      orderBy: { createdAt: "desc" },
      select: { category: true },
    }),
  ]);
  return {
    myDiscussions,
    saved: saved.map((row) => row.discussion),
    followed: followed.map((row) => row.discussion),
    categories: categories.map((row) => row.category),
  };
}

/* ------------------------------------------------------------------------- */
/* Moderation                                                                 */
/* ------------------------------------------------------------------------- */

async function requireModerator(actor: {
  id: string;
  name: string;
  email: string;
  role: string;
}) {
  if (!isAdminRole(actor.role) || !can(actor.role, "community.moderate")) {
    throw new ForbiddenError("Community moderator access is required.");
  }
}

export async function getModerationOverview(actor: {
  id: string;
  name: string;
  email: string;
  role: string;
}) {
  await requireModerator(actor);
  const [openReports, removedDiscussions, removedReplies, suspendedMembers] =
    await Promise.all([
      prisma.communityReport.count({ where: { status: "OPEN" } }),
      prisma.communityDiscussion.count({ where: { removedAt: { not: null } } }),
      prisma.communityReply.count({ where: { removedAt: { not: null } } }),
      prisma.user.count({
        where: { accountType: "PUBLIC", status: "SUSPENDED" },
      }),
    ]);
  return { openReports, removedDiscussions, removedReplies, suspendedMembers };
}

export async function listCommunityReports(
  actor: { id: string; name: string; email: string; role: string },
  status?: CommunityReportStatus,
) {
  await requireModerator(actor);
  const bounded = status ? { status } : {};
  return prisma.communityReport.findMany({
    where: bounded,
    orderBy: [{ status: "asc" }, { createdAt: "asc" }],
    take: 100,
    select: {
      id: true,
      category: true,
      details: true,
      status: true,
      createdAt: true,
      reviewedAt: true,
      resolutionNote: true,
      reporter: { select: { id: true, communityDisplayName: true } },
      reviewedBy: { select: { id: true, name: true } },
      discussion: {
        select: {
          id: true,
          slug: true,
          title: true,
          body: true,
          removedAt: true,
          removalReason: true,
          author: {
            select: {
              id: true,
              name: true,
              email: true,
              communityDisplayName: true,
              status: true,
            },
          },
        },
      },
      reply: {
        select: {
          id: true,
          body: true,
          removedAt: true,
          removalReason: true,
          discussion: { select: { id: true, slug: true, title: true } },
          author: {
            select: {
              id: true,
              name: true,
              email: true,
              communityDisplayName: true,
              status: true,
            },
          },
        },
      },
    },
  });
}

export async function reviewCommunityReport(
  actor: { id: string; name: string; email: string; role: string },
  reportId: string,
  status: Extract<CommunityReportStatus, "REVIEWED" | "DISMISSED">,
  note: string,
) {
  await requireModerator(actor);
  const parsed = note.trim();
  if (parsed.length < 3) {
    throw new ValidationError("Add a short note explaining the decision.");
  }
  const report = await prisma.communityReport.findUnique({
    where: { id: reportId },
    select: { id: true, category: true },
  });
  if (!report) throw new NotFoundError("Report not found.");
  const updated = await prisma.communityReport.update({
    where: { id: reportId },
    data: {
      status,
      reviewedById: actor.id,
      reviewedAt: new Date(),
      resolutionNote: parsed.slice(0, 2000),
    },
  });
  await writeAudit({
    actor,
    action: "community.report.resolve",
    entityType: "CommunityReport",
    entityId: report.id,
    summary: `Marked a ${COMMUNITY_REPORT_LABELS[report.category] ?? report.category} report ${status.toLowerCase()}.`,
  });
  return updated;
}

export async function removeDiscussion(
  actor: { id: string; name: string; email: string; role: string },
  discussionId: string,
  input: z.infer<typeof communityModerationSchema>,
) {
  await requireModerator(actor);
  const discussion = await prisma.communityDiscussion.findUnique({
    where: { id: discussionId },
    select: { id: true, title: true, removedAt: true, authorId: true },
  });
  if (!discussion) throw new NotFoundError("Discussion not found.");
  if (discussion.removedAt) throw new ValidationError("That discussion is already removed.");
  const updated = await prisma.communityDiscussion.update({
    where: { id: discussionId },
    data: {
      removedAt: new Date(),
      removedById: actor.id,
      removalReason: input.reason,
    },
  });
  await writeAudit({
    actor,
    action: "community.discussion.remove",
    entityType: "CommunityDiscussion",
    entityId: discussion.id,
    summary: `Removed “${discussion.title}”: ${input.reason}`,
  });
  return updated;
}

export async function restoreDiscussion(
  actor: { id: string; name: string; email: string; role: string },
  discussionId: string,
) {
  await requireModerator(actor);
  const discussion = await prisma.communityDiscussion.findUnique({
    where: { id: discussionId },
    select: { id: true, title: true, removedAt: true },
  });
  if (!discussion) throw new NotFoundError("Discussion not found.");
  if (!discussion.removedAt) throw new ValidationError("That discussion is not removed.");
  const updated = await prisma.communityDiscussion.update({
    where: { id: discussionId },
    data: { removedAt: null, removedById: null, removalReason: null },
  });
  await writeAudit({
    actor,
    action: "community.discussion.restore",
    entityType: "CommunityDiscussion",
    entityId: discussion.id,
    summary: `Restored “${discussion.title}”.`,
  });
  return updated;
}

export async function removeReply(
  actor: { id: string; name: string; email: string; role: string },
  replyId: string,
  input: z.infer<typeof communityModerationSchema>,
) {
  await requireModerator(actor);
  const reply = await prisma.communityReply.findUnique({
    where: { id: replyId },
    select: {
      id: true,
      removedAt: true,
      authorId: true,
      discussion: { select: { title: true } },
    },
  });
  if (!reply) throw new NotFoundError("Reply not found.");
  if (reply.removedAt) throw new ValidationError("That reply is already removed.");
  const updated = await prisma.communityReply.update({
    where: { id: replyId },
    data: {
      removedAt: new Date(),
      removedById: actor.id,
      removalReason: input.reason,
    },
  });
  await writeAudit({
    actor,
    action: "community.reply.remove",
    entityType: "CommunityReply",
    entityId: reply.id,
    summary: `Removed a reply in “${reply.discussion.title}”: ${input.reason}`,
  });
  return updated;
}

export async function restoreReply(
  actor: { id: string; name: string; email: string; role: string },
  replyId: string,
) {
  await requireModerator(actor);
  const reply = await prisma.communityReply.findUnique({
    where: { id: replyId },
    select: { id: true, removedAt: true, discussion: { select: { title: true } } },
  });
  if (!reply) throw new NotFoundError("Reply not found.");
  if (!reply.removedAt) throw new ValidationError("That reply is not removed.");
  const updated = await prisma.communityReply.update({
    where: { id: replyId },
    data: { removedAt: null, removedById: null, removalReason: null },
  });
  await writeAudit({
    actor,
    action: "community.reply.restore",
    entityType: "CommunityReply",
    entityId: reply.id,
    summary: `Restored a reply in “${reply.discussion.title}”.`,
  });
  return updated;
}

export async function setCommunityUserStatus(
  actor: { id: string; name: string; email: string; role: string },
  userId: string,
  status: UserStatus,
  note: string,
) {
  await requireModerator(actor);
  if (actor.id === userId) throw new ValidationError("You cannot suspend your own account.");
  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      accountType: true,
      status: true,
      organizationMembers: {
        where: { role: "OWNER" },
        select: {
          organization: {
            select: {
              name: true,
              members: {
                where: { role: "OWNER" },
                select: { id: true },
              },
            },
          },
        },
      },
    },
  });
  if (!target) throw new NotFoundError("Account not found.");
  if (target.accountType !== "PUBLIC") {
    throw new ForbiddenError(
      "Community moderation can only suspend public accounts. Staff access is managed in Staff accounts.",
    );
  }
  if (target.status === status) {
    throw new ValidationError(`That account is already ${status.toLowerCase()}.`);
  }
  if (status === "SUSPENDED") {
    const soleOwned = target.organizationMembers.find(
      (membership) => membership.organization.members.length <= 1,
    );
    if (soleOwned) {
      throw new ValidationError(
        `This account is the only owner of ${soleOwned.organization.name}. Transfer ownership before suspending it.`,
      );
    }
  }
  const reason = note.trim();
  if (reason.length < 5) {
    throw new ValidationError("Record a reason for the account decision.");
  }

  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { status } }),
    ...(status === "SUSPENDED"
      ? [prisma.session.deleteMany({ where: { userId } })]
      : []),
  ]);
  await writeAudit({
    actor,
    action: status === "SUSPENDED" ? "community.user.suspend" : "community.user.restore",
    entityType: "User",
    entityId: userId,
    summary: `${status === "SUSPENDED" ? "Suspended" : "Reactivated"} ${target.email}: ${reason}`,
  });

  try {
    await sendTransactionalEmail({
      to: target.email,
      subject:
        status === "SUSPENDED"
          ? "Your Nonprofit Resource Hub account was suspended"
          : "Your Nonprofit Resource Hub account was reactivated",
      text: [
        `Hello ${target.name || "there"},`,
        "",
        status === "SUSPENDED"
          ? "A community moderator suspended your public account. Existing sessions have been signed out. Contact support if you believe this was a mistake."
          : "A community moderator reactivated your public account. You can sign in again.",
        "",
        "Nonprofit Resource Hub",
      ].join("\n"),
    });
  } catch {
    // Moderation remains valid if email delivery is unavailable.
  }
  return { status };
}

export async function listModerationHistory(actor: {
  id: string;
  name: string;
  email: string;
  role: string;
}) {
  await requireModerator(actor);
  return prisma.auditLog.findMany({
    where: { action: { startsWith: "community." } },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      action: true,
      actorName: true,
      actorEmail: true,
      entityType: true,
      entityId: true,
      summary: true,
      createdAt: true,
    },
  });
}

export async function listSuspendedMembers(actor: {
  id: string;
  name: string;
  email: string;
  role: string;
}) {
  await requireModerator(actor);
  return prisma.user.findMany({
    where: { accountType: "PUBLIC", status: "SUSPENDED" },
    orderBy: { updatedAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      email: true,
      communityDisplayName: true,
      updatedAt: true,
    },
  });
}
