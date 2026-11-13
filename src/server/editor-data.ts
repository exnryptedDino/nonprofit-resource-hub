import "server-only";
import { prisma } from "@/lib/prisma";

export async function getEditorOptions() {
  const [categories, tags, media] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
    prisma.tag.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.mediaAsset.findMany({
      where: { mimeType: { startsWith: "image/" } },
      orderBy: { createdAt: "desc" },
      select: { id: true, filename: true, altText: true },
    }),
  ]);

  return { categories, tags, media };
}
