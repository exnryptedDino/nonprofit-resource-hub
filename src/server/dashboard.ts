import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/permissions";
import type { Actor } from "@/server/authorization";
import { requireCapability } from "@/server/authorization";

export async function getDashboardData(actor: Actor) {
  await requireCapability(actor, "dashboard.view");

  const scope: Prisma.ContentWhereInput = can(actor.role, "content.edit.any")
    ? {}
    : { authorId: actor.id };

  const [
    total,
    articles,
    published,
    drafts,
    pending,
    scheduled,
    downloads,
    users,
    recentActivity,
    recentlyUpdated,
    recentRevisions,
    categories,
    tags,
  ] = await Promise.all([
    prisma.content.count({ where: { ...scope, deletedAt: null } }),
    prisma.content.count({
      where: { ...scope, type: "ARTICLE", deletedAt: null },
    }),
    prisma.content.count({
      where: { ...scope, status: "PUBLISHED", deletedAt: null },
    }),
    prisma.content.count({
      where: { ...scope, status: "DRAFT", deletedAt: null },
    }),
    prisma.content.count({
      where: { ...scope, status: "IN_REVIEW", deletedAt: null },
    }),
    prisma.content.count({
      where: {
        ...scope,
        status: "APPROVED",
        scheduledFor: { gt: new Date() },
        deletedAt: null,
      },
    }),
    prisma.downloadAsset.aggregate({ _sum: { downloadCount: true } }),
    can(actor.role, "users.manage")
      ? prisma.user.count({ where: { accountType: "STAFF" } })
      : Promise.resolve(null),
    can(actor.role, "audit.view")
      ? prisma.auditLog.findMany({
          orderBy: { createdAt: "desc" },
          take: 8,
        })
      : Promise.resolve([]),
    prisma.content.findMany({
      where: { ...scope, deletedAt: null },
      orderBy: { updatedAt: "desc" },
      take: 6,
      include: {
        author: { select: { name: true } },
        category: { select: { name: true } },
      },
    }),
    prisma.revision.findMany({
      where: { content: { ...scope, deletedAt: null } },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        editor: { select: { name: true } },
        content: { select: { id: true, title: true, type: true } },
      },
    }),
    prisma.category.count(),
    prisma.tag.count(),
  ]);

  return {
    total,
    articles,
    published,
    drafts,
    pending,
    scheduled,
    downloadCount: downloads._sum.downloadCount ?? 0,
    users,
    recentActivity,
    recentlyUpdated,
    recentRevisions,
    categories,
    tags,
  };
}
