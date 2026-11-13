import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { Actor } from "@/server/authorization";
import { NotFoundError } from "@/server/errors";

export type DocumentFormat = "pdf" | "docx" | "xlsx" | "other";

export const DOCUMENT_FORMAT_MIME: Record<Exclude<DocumentFormat, "other">, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

export function documentFormat(mimeType: string): DocumentFormat {
  if (mimeType === DOCUMENT_FORMAT_MIME.pdf) return "pdf";
  if (mimeType === DOCUMENT_FORMAT_MIME.docx) return "docx";
  if (mimeType === DOCUMENT_FORMAT_MIME.xlsx) return "xlsx";
  return "other";
}

export function formatLabel(format: DocumentFormat): string {
  if (format === "pdf") return "PDF";
  if (format === "docx") return "DOCX";
  if (format === "xlsx") return "XLSX";
  return "File";
}

const documentInclude = {
  category: true,
  file: {
    select: {
      id: true,
      filename: true,
      mimeType: true,
      sizeBytes: true,
    },
  },
} satisfies Prisma.DownloadAssetInclude;

export type PublicDocument = Prisma.DownloadAssetGetPayload<{
  include: typeof documentInclude;
}>;

type LibraryFilters = {
  q?: string;
  category?: string;
  format?: string;
};

function publishedWhere(): Prisma.DownloadAssetWhereInput {
  return {
    kind: "TEMPLATE",
    status: "PUBLISHED",
    publishedAt: { lte: new Date() },
    categoryId: { not: null },
  };
}

export async function listLibraryDocuments(filters: LibraryFilters = {}): Promise<{
  items: PublicDocument[];
  categories: Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    count: number;
  }>;
}> {
  const search = filters.q?.trim().slice(0, 100) ?? "";
  const format =
    filters.format === "pdf" || filters.format === "docx" || filters.format === "xlsx"
      ? filters.format
      : null;
  const categorySlug = filters.category?.trim().slice(0, 80) ?? "";

  const where: Prisma.DownloadAssetWhereInput = {
    ...publishedWhere(),
    ...(search
      ? {
          OR: [
            { title: { contains: search } },
            { description: { contains: search } },
            { previewText: { contains: search } },
            { category: { name: { contains: search } } },
          ],
        }
      : {}),
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(format ? { file: { mimeType: DOCUMENT_FORMAT_MIME[format] } } : {}),
  };

  const [items, categories, grouped] = await Promise.all([
    prisma.downloadAsset.findMany({
      where,
      orderBy: [
        { category: { sortOrder: "asc" } },
        { title: "asc" },
      ],
      include: documentInclude,
    }),
    prisma.documentCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, slug: true, description: true },
    }),
    prisma.downloadAsset.groupBy({
      by: ["categoryId"],
      where: publishedWhere(),
      _count: { _all: true },
    }),
  ]);

  const counts = new Map(
    grouped
      .filter((entry): entry is typeof entry & { categoryId: string } => Boolean(entry.categoryId))
      .map((entry) => [entry.categoryId, entry._count._all]),
  );

  return {
    items,
    categories: categories.map((category) => ({
      ...category,
      count: counts.get(category.id) ?? 0,
    })),
  };
}

export async function getLibraryDocumentBySlug(
  slug: string,
): Promise<PublicDocument | null> {
  return prisma.downloadAsset.findFirst({
    where: { ...publishedWhere(), slug },
    include: documentInclude,
  });
}

export async function getPublishedDocumentFile(id: string) {
  const download = await prisma.downloadAsset.findFirst({
    where: { ...publishedWhere(), id },
    include: { file: true },
  });
  if (!download) throw new NotFoundError("That document is not available.");
  return download;
}

export async function getFavoriteDocumentIds(userId: string): Promise<Set<string>> {
  const rows = await prisma.downloadFavorite.findMany({
    where: { userId },
    select: { downloadId: true },
  });
  return new Set(rows.map((row) => row.downloadId));
}

export async function listFavoriteDocuments(userId: string): Promise<PublicDocument[]> {
  const favorites = await prisma.downloadFavorite.findMany({
    where: {
      userId,
      download: { ...publishedWhere() },
    },
    orderBy: { createdAt: "desc" },
    include: { download: { include: documentInclude } },
  });
  return favorites.map((favorite) => favorite.download);
}

export async function toggleDocumentFavorite(
  actor: Actor,
  downloadId: string,
): Promise<{ saved: boolean }> {
  const download = await prisma.downloadAsset.findFirst({
    where: { ...publishedWhere(), id: downloadId },
    select: { id: true },
  });
  if (!download) throw new NotFoundError("That document is not available.");

  const existing = await prisma.downloadFavorite.findUnique({
    where: { userId_downloadId: { userId: actor.id, downloadId } },
  });
  if (existing) {
    await prisma.downloadFavorite.delete({
      where: { userId_downloadId: { userId: actor.id, downloadId } },
    });
    return { saved: false };
  }

  await prisma.downloadFavorite.create({
    data: { userId: actor.id, downloadId },
  });
  return { saved: true };
}

export async function getRelatedDocuments(
  categoryId: string | null,
  excludeId: string,
  limit = 3,
): Promise<PublicDocument[]> {
  if (!categoryId) return [];
  return prisma.downloadAsset.findMany({
    where: {
      ...publishedWhere(),
      categoryId,
      id: { not: excludeId },
    },
    orderBy: { title: "asc" },
    take: limit,
    include: documentInclude,
  });
}
