import "server-only";
import type { z } from "zod";
import {
  categoryInputSchema,
  tagInputSchema,
} from "@/lib/cms-schemas";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import type { Actor } from "@/server/authorization";
import { requireCapability } from "@/server/authorization";
import { writeAudit } from "@/server/audit";
import { ValidationError } from "@/server/errors";

async function uniqueCategorySlug(desired: string, excludeId?: string) {
  const base = slugify(desired);
  let candidate = base;
  let suffix = 2;
  for (;;) {
    const found = await prisma.category.findFirst({
      where: { slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    if (!found) return candidate;
    candidate = `${base.slice(0, 95)}-${suffix++}`;
  }
}

async function uniqueTagSlug(desired: string, excludeId?: string) {
  const base = slugify(desired);
  let candidate = base;
  let suffix = 2;
  for (;;) {
    const found = await prisma.tag.findFirst({
      where: { slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    if (!found) return candidate;
    candidate = `${base.slice(0, 95)}-${suffix++}`;
  }
}

export async function listCategories() {
  return prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { content: true } } },
  });
}

export async function listTags() {
  return prisma.tag.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { content: true } } },
  });
}

export async function createCategory(
  actor: Actor,
  input: z.infer<typeof categoryInputSchema>,
) {
  await requireCapability(actor, "taxonomy.manage");
  const category = await prisma.category.create({
    data: {
      name: input.name.trim(),
      slug: await uniqueCategorySlug(input.slug || input.name),
      description: input.description?.trim() || null,
      sortOrder: input.sortOrder,
    },
  });
  await writeAudit({
    actor,
    action: "category.create",
    entityType: "Category",
    entityId: category.id,
    summary: `Created category “${category.name}”.`,
  });
  return category;
}

export async function updateCategory(
  actor: Actor,
  id: string,
  input: z.infer<typeof categoryInputSchema>,
) {
  await requireCapability(actor, "taxonomy.manage");
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) throw new ValidationError("Category not found.");
  const category = await prisma.category.update({
    where: { id },
    data: {
      name: input.name.trim(),
      slug:
        input.slug && input.slug !== existing.slug
          ? await uniqueCategorySlug(input.slug, id)
          : existing.slug,
      description: input.description?.trim() || null,
      sortOrder: input.sortOrder,
    },
  });
  await writeAudit({
    actor,
    action: "category.update",
    entityType: "Category",
    entityId: id,
    summary: `Updated category “${category.name}”.`,
  });
}

export async function deleteCategory(actor: Actor, id: string) {
  await requireCapability(actor, "taxonomy.manage");
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { content: true } } },
  });
  if (!category) throw new ValidationError("Category not found.");
  if (category._count.content > 0) {
    throw new ValidationError(
      `“${category.name}” is used by ${category._count.content} content item(s). Reassign them first.`,
    );
  }
  await prisma.category.delete({ where: { id } });
  await writeAudit({
    actor,
    action: "category.delete",
    entityType: "Category",
    entityId: id,
    summary: `Deleted category “${category.name}”.`,
  });
}

export async function createTag(
  actor: Actor,
  input: z.infer<typeof tagInputSchema>,
) {
  await requireCapability(actor, "taxonomy.manage");
  const tag = await prisma.tag.create({
    data: {
      name: input.name.trim(),
      slug: await uniqueTagSlug(input.slug || input.name),
    },
  });
  await writeAudit({
    actor,
    action: "tag.create",
    entityType: "Tag",
    entityId: tag.id,
    summary: `Created tag “${tag.name}”.`,
  });
  return tag;
}

export async function updateTag(
  actor: Actor,
  id: string,
  input: z.infer<typeof tagInputSchema>,
) {
  await requireCapability(actor, "taxonomy.manage");
  const existing = await prisma.tag.findUnique({ where: { id } });
  if (!existing) throw new ValidationError("Tag not found.");
  const tag = await prisma.tag.update({
    where: { id },
    data: {
      name: input.name.trim(),
      slug:
        input.slug && input.slug !== existing.slug
          ? await uniqueTagSlug(input.slug, id)
          : existing.slug,
    },
  });
  await writeAudit({
    actor,
    action: "tag.update",
    entityType: "Tag",
    entityId: id,
    summary: `Updated tag “${tag.name}”.`,
  });
}

export async function deleteTag(actor: Actor, id: string) {
  await requireCapability(actor, "taxonomy.manage");
  const tag = await prisma.tag.findUnique({
    where: { id },
    include: { _count: { select: { content: true } } },
  });
  if (!tag) throw new ValidationError("Tag not found.");
  if (tag._count.content > 0) {
    throw new ValidationError(
      `“${tag.name}” is used by ${tag._count.content} content item(s). Remove it from those items first.`,
    );
  }
  await prisma.tag.delete({ where: { id } });
  await writeAudit({
    actor,
    action: "tag.delete",
    entityType: "Tag",
    entityId: id,
    summary: `Deleted tag “${tag.name}”.`,
  });
}
