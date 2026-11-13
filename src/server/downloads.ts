import "server-only";
import type { DownloadKind, Prisma } from "@prisma/client";
import { z } from "zod";
import type { downloadInputSchema } from "@/lib/cms-schemas";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import type { Actor } from "@/server/authorization";
import { requireCapability } from "@/server/authorization";
import { writeAudit } from "@/server/audit";
import { NotFoundError, ValidationError } from "@/server/errors";

async function uniqueSlug(desired: string, excludeId?: string) {
  const base = slugify(desired);
  let candidate = base;
  let suffix = 2;
  for (;;) {
    const found = await prisma.downloadAsset.findFirst({
      where: { slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    if (!found) return candidate;
    candidate = `${base.slice(0, 95)}-${suffix++}`;
  }
}

async function assertDocumentFile(fileId: string) {
  const file = await prisma.mediaAsset.findUnique({ where: { id: fileId } });
  if (!file) throw new ValidationError("Choose a file from the media library.");
  if (file.mimeType.startsWith("image/")) {
    throw new ValidationError("Downloads must be documents, not images.");
  }
  return file;
}

async function assertCategory(categoryId: string | null) {
  if (!categoryId) return null;
  const category = await prisma.documentCategory.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  if (!category) throw new ValidationError("Choose a valid document category.");
  return category.id;
}

export async function listDownloads(
  actor: Actor,
  kind: DownloadKind,
  options?: { q?: string; status?: string },
) {
  await requireCapability(actor, "downloads.manage");
  const search = options?.q?.trim();
  const parsedStatus = z
    .enum(["DRAFT", "PUBLISHED", "ARCHIVED"])
    .safeParse(options?.status);
  const where: Prisma.DownloadAssetWhereInput = {
    kind,
    ...(parsedStatus.success ? { status: parsedStatus.data } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search } },
            { description: { contains: search } },
          ],
        }
      : {}),
  };
  return prisma.downloadAsset.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    take: 200,
    include: {
      file: { select: { id: true, filename: true, mimeType: true } },
      category: { select: { id: true, name: true, slug: true } },
      createdBy: { select: { name: true } },
    },
  });
}

export async function getDownload(id: string) {
  const download = await prisma.downloadAsset.findUnique({
    where: { id },
    include: { file: true, category: true },
  });
  if (!download) throw new NotFoundError("Download not found.");
  return download;
}

export async function createDownload(
  actor: Actor,
  input: z.infer<typeof downloadInputSchema>,
) {
  await requireCapability(actor, "downloads.manage");
  await assertDocumentFile(input.fileId);
  const categoryId = await assertCategory(input.categoryId);
  if (input.kind === "TEMPLATE" && !categoryId) {
    throw new ValidationError("Choose a library category for this template.");
  }
  const download = await prisma.downloadAsset.create({
    data: {
      kind: input.kind,
      title: input.title.trim(),
      slug: await uniqueSlug(input.slug || input.title),
      description: input.description.trim(),
      version: input.version?.trim() || null,
      fileId: input.fileId,
      categoryId,
      usageInstructions: input.usageInstructions.trim(),
      disclaimer: input.disclaimer.trim() || null,
      previewText: input.previewText.trim() || null,
      lastUpdatedAt: input.lastUpdatedAt,
      status: input.status,
      publishedAt: input.status === "PUBLISHED" ? new Date() : null,
      createdById: actor.id,
    },
  });
  await writeAudit({
    actor,
    action: "download.create",
    entityType: "DownloadAsset",
    entityId: download.id,
    summary: `Created ${input.kind.toLowerCase()} “${download.title}” (${download.status}).`,
  });
  return download;
}

export async function updateDownload(
  actor: Actor,
  id: string,
  input: z.infer<typeof downloadInputSchema>,
) {
  await requireCapability(actor, "downloads.manage");
  const existing = await getDownload(id);
  await assertDocumentFile(input.fileId);
  const categoryId = await assertCategory(input.categoryId);
  if (input.kind === "TEMPLATE" && !categoryId) {
    throw new ValidationError("Choose a library category for this template.");
  }
  const download = await prisma.downloadAsset.update({
    where: { id },
    data: {
      kind: input.kind,
      title: input.title.trim(),
      slug:
        input.slug && input.slug !== existing.slug
          ? await uniqueSlug(input.slug, id)
          : existing.slug,
      description: input.description.trim(),
      version: input.version?.trim() || null,
      fileId: input.fileId,
      categoryId,
      usageInstructions: input.usageInstructions.trim(),
      disclaimer: input.disclaimer.trim() || null,
      previewText: input.previewText.trim() || null,
      lastUpdatedAt: input.lastUpdatedAt,
      status: input.status,
      publishedAt:
        input.status === "PUBLISHED"
          ? (existing.publishedAt ?? new Date())
          : null,
    },
  });
  await writeAudit({
    actor,
    action: "download.update",
    entityType: "DownloadAsset",
    entityId: id,
    summary: `Updated ${download.kind.toLowerCase()} “${download.title}”.`,
  });
}

export async function deleteDownload(actor: Actor, id: string) {
  await requireCapability(actor, "downloads.manage");
  const download = await getDownload(id);
  await prisma.downloadAsset.delete({ where: { id } });
  await writeAudit({
    actor,
    action: "download.delete",
    entityType: "DownloadAsset",
    entityId: id,
    summary: `Deleted ${download.kind.toLowerCase()} “${download.title}”.`,
  });
}

/** Public: returns the file and increments the real download counter. */
export async function recordPublicDownload(id: string) {
  const download = await prisma.downloadAsset.findFirst({
    where: { id, status: "PUBLISHED", publishedAt: { lte: new Date() } },
    include: { file: true },
  });
  if (!download) throw new NotFoundError();

  await prisma.downloadAsset.update({
    where: { id },
    data: { downloadCount: { increment: 1 } },
  });

  return download;
}
