import "server-only";
import type {
  ContentStatus,
  ContentType,
  Prisma,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  assignableStatuses,
  can,
} from "@/lib/permissions";
import type { ContentInput } from "@/lib/cms-schemas";
import { slugify } from "@/lib/slug";
import type { Actor } from "@/server/authorization";
import {
  canAccessContent,
  requireCapability,
} from "@/server/authorization";
import { writeAudit } from "@/server/audit";
import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/server/errors";

const CONTENT_INCLUDE = {
  author: { select: { id: true, name: true, email: true } },
  category: { select: { id: true, name: true, slug: true } },
  featuredImage: { select: { id: true, filename: true, altText: true } },
  tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
} satisfies Prisma.ContentInclude;

export type ContentWithRelations = Prisma.ContentGetPayload<{
  include: typeof CONTENT_INCLUDE;
}>;

export type ListContentParams = {
  type?: ContentType;
  q?: string;
  status?: ContentStatus | "SCHEDULED";
  categoryId?: string;
  page?: number;
  pageSize?: number;
};

function visibilityWhere(actor: Actor): Prisma.ContentWhereInput {
  return can(actor.role, "content.edit.any") ? {} : { authorId: actor.id };
}

function emptyToNull(value: string | undefined | null): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function assertCanRead(actor: Actor, content: { authorId: string }): void {
  if (!canAccessContent(actor, content)) {
    throw new NotFoundError();
  }
}

function assertStatusAllowed(actor: Actor, status: ContentStatus): void {
  if (!assignableStatuses(actor.role).includes(status)) {
    throw new ForbiddenError(
      "Your role cannot move content to that status.",
    );
  }
}

function assertPublishable(input: ContentInput): void {
  if (input.status !== "PUBLISHED") return;
  if (input.publishedAt && input.publishedAt.getTime() > Date.now() + 60_000) {
    throw new ValidationError(
      "A publication date in the future requires Approved status with a schedule date.",
    );
  }
  if (input.summary.trim().length < 10) {
    throw new ValidationError(
      "Add a short description of at least 10 characters before publishing.",
    );
  }
  if (input.body.trim().length < 20) {
    throw new ValidationError(
      "Add article content before publishing this item.",
    );
  }
}

function workflowDates(
  input: ContentInput,
  existingPublishedAt: Date | null = null,
): { status: ContentStatus; publishedAt: Date | null; scheduledFor: Date | null } {
  let status: ContentStatus = input.status;
  let publishedAt: Date | null = null;
  let scheduledFor = input.scheduledFor ?? null;

  if (status === "PUBLISHED") {
    publishedAt = input.publishedAt ?? existingPublishedAt ?? new Date();
    scheduledFor = null;
  } else if (status === "APPROVED" && scheduledFor) {
    if (scheduledFor.getTime() <= Date.now()) {
      status = "PUBLISHED";
      publishedAt = scheduledFor;
      scheduledFor = null;
    } else {
      publishedAt = existingPublishedAt;
    }
  } else if (existingPublishedAt && status !== "ARCHIVED") {
    // Leaving published state (back to draft/review) unpublishes the item.
    publishedAt = null;
  } else if (status === "ARCHIVED") {
    publishedAt = existingPublishedAt;
  }

  return { status, publishedAt, scheduledFor };
}

async function uniqueContentSlug(
  desired: string,
  excludeId?: string,
): Promise<string> {
  const base = slugify(desired).slice(0, 100);
  let candidate = base;
  let suffix = 2;
  for (;;) {
    const existing = await prisma.content.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
    if (!existing) return candidate;
    candidate = `${base.slice(0, 95)}-${suffix++}`;
  }
}

function revisionData(
  content: {
    id: string;
    title: string;
    summary: string;
    body: string;
    seoTitle: string | null;
    seoDescription: string | null;
    sources: string | null;
    status: ContentStatus;
  },
  actorId: string,
  version: number,
  note?: string,
): Prisma.RevisionUncheckedCreateInput {
  return {
    contentId: content.id,
    version,
    title: content.title,
    summary: content.summary,
    body: content.body,
    seoTitle: content.seoTitle,
    seoDescription: content.seoDescription,
    sources: content.sources,
    status: content.status,
    note: note ?? null,
    editorId: actorId,
  };
}

async function nextRevisionVersion(
  tx: Prisma.TransactionClient,
  contentId: string,
): Promise<number> {
  const aggregate = await tx.revision.aggregate({
    where: { contentId },
    _max: { version: true },
  });
  return (aggregate._max.version ?? 0) + 1;
}

async function tagConnect(tagIds: string[]): Promise<Prisma.ContentTagCreateWithoutContentInput[]> {
  if (tagIds.length === 0) return [];
  const existing = await prisma.tag.findMany({
    where: { id: { in: tagIds } },
    select: { id: true },
  });
  return existing.map((tag) => ({ tag: { connect: { id: tag.id } } }));
}

export async function listContent(
  actor: Actor,
  params: ListContentParams = {},
): Promise<{
  items: ContentWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  await requireCapability(actor, "content.read");
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(5, params.pageSize ?? 20));
  const search = params.q?.trim();

  const where: Prisma.ContentWhereInput = {
    deletedAt: null,
    ...visibilityWhere(actor),
    ...(params.type ? { type: params.type } : {}),
    ...(params.categoryId ? { categoryId: params.categoryId } : {}),
    ...(params.status === "SCHEDULED"
      ? { status: "APPROVED", scheduledFor: { gt: new Date() } }
      : params.status
        ? { status: params.status }
        : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search } },
            { summary: { contains: search } },
            { slug: { contains: search } },
          ],
        }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.content.findMany({
      where,
      include: CONTENT_INCLUDE,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.content.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getContent(
  actor: Actor,
  id: string,
): Promise<ContentWithRelations> {
  await requireCapability(actor, "content.read");
  const content = await prisma.content.findUnique({
    where: { id },
    include: CONTENT_INCLUDE,
  });
  if (!content || content.deletedAt) throw new NotFoundError();
  assertCanRead(actor, content);
  return content;
}

export async function createContent(
  actor: Actor,
  input: ContentInput,
): Promise<{ id: string }> {
  await requireCapability(actor, "content.create");
  assertStatusAllowed(actor, input.status);
  assertPublishable(input);

  const slug = await uniqueContentSlug(input.slug || input.title);
  const dates = workflowDates(input);
  const tags = await tagConnect(input.tags);

  const content = await prisma.$transaction(async (tx) => {
    const created = await tx.content.create({
      data: {
        type: input.type,
        title: input.title.trim(),
        slug,
        summary: input.summary.trim(),
        body: input.body,
        status: dates.status,
        authorId: actor.id,
        categoryId: input.categoryId,
        featuredImageId: input.featuredImageId,
        seoTitle: emptyToNull(input.seoTitle),
        seoDescription: emptyToNull(input.seoDescription),
        stateCode:
          input.type === "STATE_RESOURCE" ? input.stateCode : null,
        sources: emptyToNull(input.sources),
        scheduledFor: dates.scheduledFor,
        publishedAt: dates.publishedAt,
        lastReviewedAt: input.lastReviewedAt,
        tags: { create: tags },
      },
    });
    await tx.revision.create({
      data: revisionData(created, actor.id, 1),
    });
    return created;
  });

  await writeAudit({
    actor,
    action: "content.create",
    entityType: "Content",
    entityId: content.id,
    summary: `Created ${input.type.toLowerCase()} “${content.title}” (${dates.status}).`,
  });

  return { id: content.id };
}

export async function updateContent(
  actor: Actor,
  id: string,
  input: ContentInput,
): Promise<void> {
  await requireCapability(actor, "content.read");
  const existing = await prisma.content.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) throw new NotFoundError();
  assertCanRead(actor, existing);
  if (input.status !== existing.status) {
    assertStatusAllowed(actor, input.status);
  }
  assertPublishable(input);

  const canEditAny = can(actor.role, "content.edit.any");
  if (!canEditAny) {
    await requireCapability(actor, "content.edit.own");
    if (!["DRAFT", "IN_REVIEW"].includes(existing.status)) {
      throw new ForbiddenError(
        "You can only edit your own drafts or items in review.",
      );
    }
    if (!["DRAFT", "IN_REVIEW"].includes(input.status)) {
      throw new ForbiddenError(
        "Submit the item for review instead of changing its published status.",
      );
    }
  }

  const slug =
    input.slug && input.slug !== existing.slug
      ? await uniqueContentSlug(input.slug, id)
      : existing.slug;
  const dates = workflowDates(input, existing.publishedAt);
  const tags = await tagConnect(input.tags);

  await prisma.$transaction(async (tx) => {
    const updated = await tx.content.update({
      where: { id },
      data: {
        type: input.type,
        title: input.title.trim(),
        slug,
        summary: input.summary.trim(),
        body: input.body,
        status: dates.status,
        categoryId: input.categoryId,
        featuredImageId: input.featuredImageId,
        seoTitle: emptyToNull(input.seoTitle),
        seoDescription: emptyToNull(input.seoDescription),
        stateCode:
          input.type === "STATE_RESOURCE" ? input.stateCode : null,
        sources: emptyToNull(input.sources),
        scheduledFor: dates.scheduledFor,
        publishedAt: dates.publishedAt,
        lastReviewedAt: input.lastReviewedAt,
        tags: { deleteMany: {}, create: tags },
      },
    });
    const version = await nextRevisionVersion(tx, id);
    await tx.revision.create({
      data: revisionData(updated, actor.id, version),
    });
  });

  await writeAudit({
    actor,
    action: "content.update",
    entityType: "Content",
    entityId: id,
    summary: `Updated “${input.title}” (${dates.status}).`,
  });
}

export async function deleteContent(actor: Actor, id: string): Promise<void> {
  await requireCapability(actor, "content.delete");
  const existing = await prisma.content.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) throw new NotFoundError();
  assertCanRead(actor, existing);

  await prisma.content.update({
    where: { id },
    data: { deletedAt: new Date(), status: "ARCHIVED", scheduledFor: null },
  });
  await writeAudit({
    actor,
    action: "content.delete",
    entityType: "Content",
    entityId: id,
    summary: `Deleted “${existing.title}”.`,
  });
}

export async function bulkPublish(
  actor: Actor,
  ids: string[],
): Promise<{ published: number; skipped: number }> {
  await requireCapability(actor, "content.publish");
  const uniqueIds = [...new Set(ids)].slice(0, 100);
  let published = 0;
  let skipped = 0;

  for (const id of uniqueIds) {
    const content = await prisma.content.findUnique({ where: { id } });
    if (
      !content ||
      content.deletedAt ||
      !canAccessContent(actor, content) ||
      !["DRAFT", "IN_REVIEW", "APPROVED"].includes(content.status)
    ) {
      skipped += 1;
      continue;
    }

    if (content.summary.trim().length < 10 || content.body.trim().length < 20) {
      skipped += 1;
      continue;
    }

    await prisma.$transaction(async (tx) => {
      const updated = await tx.content.update({
        where: { id },
        data: {
          status: "PUBLISHED",
          publishedAt: content.publishedAt ?? new Date(),
          scheduledFor: null,
        },
      });
      const version = await nextRevisionVersion(tx, id);
      await tx.revision.create({
        data: revisionData(updated, actor.id, version, "Bulk published"),
      });
    });
    await writeAudit({
      actor,
      action: "content.publish",
      entityType: "Content",
      entityId: id,
      summary: `Bulk published “${content.title}”.`,
    });
    published += 1;
  }

  return { published, skipped };
}

export async function listRevisions(actor: Actor, contentId: string) {
  await getContent(actor, contentId);
  return prisma.revision.findMany({
    where: { contentId },
    orderBy: { version: "desc" },
    take: 100,
    include: { editor: { select: { id: true, name: true, email: true } } },
  });
}

export async function restoreRevision(
  actor: Actor,
  contentId: string,
  revisionId: string,
): Promise<void> {
  await requireCapability(actor, "content.restore");
  const content = await getContent(actor, contentId);
  const revision = await prisma.revision.findFirst({
    where: { id: revisionId, contentId },
  });
  if (!revision) throw new NotFoundError("That revision no longer exists.");
  assertStatusAllowed(actor, revision.status);

  await prisma.$transaction(async (tx) => {
    const updated = await tx.content.update({
      where: { id: contentId },
      data: {
        title: revision.title,
        summary: revision.summary,
        body: revision.body,
        seoTitle: revision.seoTitle,
        seoDescription: revision.seoDescription,
        sources: revision.sources,
        status: revision.status,
        publishedAt:
          revision.status === "PUBLISHED"
            ? (content.publishedAt ?? new Date())
            : null,
        scheduledFor: null,
      },
    });
    const version = await nextRevisionVersion(tx, contentId);
    await tx.revision.create({
      data: revisionData(
        updated,
        actor.id,
        version,
        `Restored version ${revision.version}`,
      ),
    });
  });

  await writeAudit({
    actor,
    action: "content.restore",
    entityType: "Content",
    entityId: contentId,
    summary: `Restored “${content.title}” to version ${revision.version}.`,
  });
}

export async function archiveContent(actor: Actor, id: string): Promise<void> {
  await requireCapability(actor, "content.delete");
  const content = await getContent(actor, id);
  await prisma.content.update({
    where: { id },
    data: { status: "ARCHIVED", scheduledFor: null },
  });
  await writeAudit({
    actor,
    action: "content.archive",
    entityType: "Content",
    entityId: id,
    summary: `Archived “${content.title}”.`,
  });
}

let lastScheduleSweep = 0;

/**
 * Publishes approved items whose scheduled time has passed. Runs at most once a
 * minute per server process, called from the protected admin layout.
 */
export async function publishDueContent(): Promise<number> {
  if (Date.now() - lastScheduleSweep < 60_000) return 0;
  lastScheduleSweep = Date.now();

  const due = await prisma.content.findMany({
    where: {
      status: "APPROVED",
      scheduledFor: { lte: new Date() },
      deletedAt: null,
    },
    select: { id: true, title: true, publishedAt: true, scheduledFor: true },
  });

  for (const item of due) {
    await prisma.content.update({
      where: { id: item.id },
      data: {
        status: "PUBLISHED",
        publishedAt: item.scheduledFor ?? new Date(),
        scheduledFor: null,
      },
    });
    await writeAudit({
      action: "content.schedule.publish",
      entityType: "Content",
      entityId: item.id,
      summary: `Scheduled publication went live: “${item.title}”.`,
    });
  }

  return due.length;
}

// ---------------------------------------------------------------------------
// Public reads (no actor). Only live, published content is returned.
// ---------------------------------------------------------------------------

function publicWhere(): Prisma.ContentWhereInput {
  return {
    status: "PUBLISHED",
    deletedAt: null,
    publishedAt: { lte: new Date() },
  };
}

export async function listPublishedContent(options?: {
  type?: ContentType;
  categorySlug?: string;
  limit?: number;
}): Promise<ContentWithRelations[]> {
  return prisma.content.findMany({
    where: {
      ...publicWhere(),
      ...(options?.type ? { type: options.type } : {}),
      ...(options?.categorySlug
        ? { category: { slug: options.categorySlug } }
        : {}),
    },
    include: CONTENT_INCLUDE,
    orderBy: [{ publishedAt: "desc" }, { createdAt: "asc" }],
    take: Math.min(100, options?.limit ?? 20),
  });
}

export async function getPublishedContentBySlug(
  slug: string,
): Promise<ContentWithRelations | null> {
  return prisma.content.findFirst({
    where: { ...publicWhere(), slug },
    include: CONTENT_INCLUDE,
  });
}
