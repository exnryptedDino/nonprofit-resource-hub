import "server-only";
import type { ContentStatus, Prisma } from "@prisma/client";
import type { z } from "zod";
import type { glossaryInputSchema } from "@/lib/cms-schemas";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import type { Actor } from "@/server/authorization";
import { requireCapability } from "@/server/authorization";
import { writeAudit } from "@/server/audit";
import { NotFoundError } from "@/server/errors";

async function uniqueSlug(desired: string, excludeId?: string) {
  const base = slugify(desired);
  let candidate = base;
  let suffix = 2;
  for (;;) {
    const found = await prisma.glossaryTerm.findFirst({
      where: { slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    if (!found) return candidate;
    candidate = `${base.slice(0, 95)}-${suffix++}`;
  }
}

export async function listGlossaryTerms(
  actor: Actor,
  options?: {
    q?: string;
    status?: ContentStatus;
  },
) {
  await requireCapability(actor, "glossary.manage");
  const search = options?.q?.trim();
  const where: Prisma.GlossaryTermWhereInput = {
    ...(options?.status ? { status: options.status } : {}),
    ...(search
      ? {
          OR: [
            { term: { contains: search } },
            { definition: { contains: search } },
          ],
        }
      : {}),
  };
  return prisma.glossaryTerm.findMany({
    where,
    orderBy: { term: "asc" },
    take: 200,
    include: { createdBy: { select: { name: true } } },
  });
}

export async function getGlossaryTerm(id: string) {
  const term = await prisma.glossaryTerm.findUnique({ where: { id } });
  if (!term) throw new NotFoundError("Glossary term not found.");
  return term;
}

export async function createGlossaryTerm(
  actor: Actor,
  input: z.infer<typeof glossaryInputSchema>,
) {
  await requireCapability(actor, "glossary.manage");
  const term = await prisma.glossaryTerm.create({
    data: {
      term: input.term.trim(),
      slug: await uniqueSlug(input.slug || input.term),
      definition: input.definition.trim(),
      category: input.category?.trim() || null,
      sourceUrl: input.sourceUrl?.trim() || null,
      status: input.status,
      publishedAt: input.status === "PUBLISHED" ? new Date() : null,
      createdById: actor.id,
    },
  });
  await writeAudit({
    actor,
    action: "glossary.create",
    entityType: "GlossaryTerm",
    entityId: term.id,
    summary: `Created glossary term “${term.term}” (${term.status}).`,
  });
  return term;
}

export async function updateGlossaryTerm(
  actor: Actor,
  id: string,
  input: z.infer<typeof glossaryInputSchema>,
) {
  await requireCapability(actor, "glossary.manage");
  const existing = await getGlossaryTerm(id);
  const term = await prisma.glossaryTerm.update({
    where: { id },
    data: {
      term: input.term.trim(),
      slug:
        input.slug && input.slug !== existing.slug
          ? await uniqueSlug(input.slug, id)
          : existing.slug,
      definition: input.definition.trim(),
      category: input.category?.trim() || null,
      sourceUrl: input.sourceUrl?.trim() || null,
      status: input.status,
      publishedAt:
        input.status === "PUBLISHED"
          ? (existing.publishedAt ?? new Date())
          : null,
    },
  });
  await writeAudit({
    actor,
    action: "glossary.update",
    entityType: "GlossaryTerm",
    entityId: id,
    summary: `Updated glossary term “${term.term}”.`,
  });
}

export async function deleteGlossaryTerm(actor: Actor, id: string) {
  await requireCapability(actor, "glossary.manage");
  const term = await getGlossaryTerm(id);
  await prisma.glossaryTerm.delete({ where: { id } });
  await writeAudit({
    actor,
    action: "glossary.delete",
    entityType: "GlossaryTerm",
    entityId: id,
    summary: `Deleted glossary term “${term.term}”.`,
  });
}
