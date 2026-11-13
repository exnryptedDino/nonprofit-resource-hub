import "server-only";
import { randomUUID } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { validateUpload } from "@/lib/media-validation";
import type { Actor } from "@/server/authorization";
import { requireCapability } from "@/server/authorization";
import { writeAudit } from "@/server/audit";
import { NotFoundError, ValidationError } from "@/server/errors";
import {
  deleteStoredFile,
  putStoredFile,
  readStoredFile,
} from "@/server/storage";

export async function listMedia(
  actor: Actor,
  options?: {
    q?: string;
    kind?: "image" | "document";
  },
) {
  await requireCapability(actor, "media.read");
  const search = options?.q?.trim();
  const where: Prisma.MediaAssetWhereInput = {
    ...(search
      ? {
          OR: [
            { filename: { contains: search } },
            { altText: { contains: search } },
          ],
        }
      : {}),
    ...(options?.kind === "image"
      ? { mimeType: { startsWith: "image/" } }
      : options?.kind === "document"
        ? { mimeType: { not: { startsWith: "image/" } } }
        : {}),
  };

  return prisma.mediaAsset.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      uploadedBy: { select: { name: true } },
      _count: { select: { downloads: true, featuredFor: true, featuredCourses: true } },
    },
  });
}

export async function uploadMedia(
  actor: Actor,
  formData: FormData,
): Promise<{ id: string }> {
  await requireCapability(actor, "media.upload");
  return persistMediaUpload(actor, formData, false);
}

type Uploader = { id: string; name: string; email: string };

async function persistMediaUpload(
  actor: Uploader,
  formData: FormData,
  imagesOnly: boolean,
): Promise<{ id: string }> {
  const file = formData.get("file");
  if (!(file instanceof File)) {
    throw new ValidationError("Choose a file to upload.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const result = validateUpload({
    filename: file.name,
    mimeType: file.type,
    size: file.size,
    buffer,
  });
  if (!result.ok) throw new ValidationError(result.error);
  if (imagesOnly && result.format.kind !== "image") {
    throw new ValidationError("Choose a JPG, PNG, WebP, or GIF image.");
  }

  const altText = String(formData.get("altText") ?? "")
    .trim()
    .slice(0, 300);
  const storageKey = `${randomUUID()}.${result.format.extension}`;
  await putStoredFile(storageKey, buffer, result.format.mimeType);

  try {
    const asset = await prisma.mediaAsset.create({
      data: {
        filename: result.displayName,
        storageKey,
        mimeType: result.format.mimeType,
        sizeBytes: result.format.kind === "image" ? buffer.length : buffer.length,
        altText: altText || null,
        uploadedById: actor.id,
      },
    });
    await writeAudit({
      actor,
      action: "media.upload",
      entityType: "MediaAsset",
      entityId: asset.id,
      summary: `Uploaded “${asset.filename}” (${Math.round(buffer.length / 1024)} KB).`,
    });
    return { id: asset.id };
  } catch (error) {
    await deleteStoredFile(storageKey).catch(() => undefined);
    throw error;
  }
}

/**
 * Directory logos are uploaded by the organization member who manages the
 * public profile. Membership is checked by the directory service before this
 * helper is called; the file itself is still restricted to raster images.
 */
export async function uploadAccountImage(
  account: Uploader,
  formData: FormData,
): Promise<{ id: string }> {
  return persistMediaUpload(account, formData, true);
}

export async function uploadCourseImage(
  actor: Actor,
  formData: FormData,
): Promise<{ id: string }> {
  await requireCapability(actor, "courses.manage");
  return persistMediaUpload(actor, formData, true);
}

export async function deleteMedia(actor: Actor, id: string): Promise<void> {
  await requireCapability(actor, "media.delete");
  const asset = await prisma.mediaAsset.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          downloads: true,
          featuredFor: true,
          featuredCourses: true,
          directoryLogos: true,
        },
      },
    },
  });
  if (!asset) throw new NotFoundError("That file no longer exists.");
  if (
    asset._count.downloads > 0 ||
    asset._count.featuredFor > 0 ||
    asset._count.featuredCourses > 0 ||
    asset._count.directoryLogos > 0
  ) {
    throw new ValidationError(
      "This file is in use by content or a download. Remove those references before deleting it.",
    );
  }

  await deleteStoredFile(asset.storageKey);
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit({
    actor,
    action: "media.delete",
    entityType: "MediaAsset",
    entityId: id,
    summary: `Deleted “${asset.filename}”.`,
  });
}

export async function getMediaFileById(id: string) {
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) throw new NotFoundError("That file no longer exists.");
  const data = await readStoredFile(asset.storageKey);
  if (!data) throw new NotFoundError("The stored file is missing.");
  return { asset, data };
}

export async function getPublicImageById(id: string) {
  const [contentUsage, courseUsage] = await Promise.all([
    prisma.content.findFirst({
      where: {
        featuredImageId: id,
        status: "PUBLISHED",
        deletedAt: null,
        publishedAt: { lte: new Date() },
      },
      select: { id: true },
    }),
    prisma.course.findFirst({
      where: {
        featuredImageId: id,
        status: "PUBLISHED",
        publishedAt: { lte: new Date() },
      },
      select: { id: true },
    }),
  ]);
  if (!contentUsage && !courseUsage) throw new NotFoundError();
  return getMediaFileById(id);
}

export function isImage(mimeType: string): boolean {
  return mimeType.startsWith("image/");
}
