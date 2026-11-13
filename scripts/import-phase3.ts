import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import {
  PHASE3_CATEGORIES,
  PHASE3_GUIDES,
  sourceLine,
} from "../prisma/content";
import type { CategorySlug } from "../prisma/content";
import { slugify } from "../src/lib/slug";

const prisma = new PrismaClient();

const PUBLISHED_AT = new Date("2026-11-12T00:00:00.000Z");
const REVIEWED_AT = new Date("2026-11-12T00:00:00.000Z");

const EXPECTED_COUNTS: Record<CategorySlug, number> = {
  "starting-a-nonprofit": 12,
  "governance-and-leadership": 8,
  "finance-and-accounting": 8,
  "daily-operations": 6,
  "grants-and-funding": 6,
  "technology-and-security": 6,
  "growth-and-fundraising": 4,
};

const REQUIRED_SECTIONS = [
  "## Introduction",
  "## Important considerations",
  "## Common mistakes",
  "## Practical example",
  "## Related resources",
];

function educationalFooter(): string {
  return [
    "---",
    "",
    "*Educational note: This guide is for general education and is not a substitute for legal, tax, financial, or accounting advice. Federal requirements differ from state and local requirements, and rules change. Verify decisions against the official sources below and consult a qualified professional.*",
    "",
    "*Last reviewed: November 12, 2026.*",
  ].join("\n");
}

function validateGuides(): void {
  if (PHASE3_GUIDES.length !== 50) {
    throw new Error(`Expected 50 guides, found ${PHASE3_GUIDES.length}.`);
  }

  const slugs = new Set<string>();
  const counts = new Map<CategorySlug, number>();

  for (const guide of PHASE3_GUIDES) {
    if (slugs.has(guide.slug)) {
      throw new Error(`Duplicate guide slug: ${guide.slug}`);
    }
    slugs.add(guide.slug);
    counts.set(guide.category, (counts.get(guide.category) ?? 0) + 1);

    if (guide.seoTitle.length > 70) {
      throw new Error(`${guide.slug}: SEO title is longer than 70 characters.`);
    }
    if (guide.seoDescription.length > 180) {
      throw new Error(`${guide.slug}: SEO description is longer than 180 characters.`);
    }
    if (guide.summary.length < 10 || guide.summary.length > 400) {
      throw new Error(`${guide.slug}: summary must be 10–400 characters.`);
    }
    if (guide.sources.length < 2) {
      throw new Error(`${guide.slug}: add at least two official sources.`);
    }
    if (guide.body.trim().split(/\s+/).length < 450) {
      throw new Error(`${guide.slug}: guide is too short to meet the depth requirement.`);
    }
    for (const section of REQUIRED_SECTIONS) {
      if (!guide.body.includes(section)) {
        throw new Error(`${guide.slug}: missing required section ${section}.`);
      }
    }
  }

  for (const category of PHASE3_CATEGORIES) {
    const found = counts.get(category.slug) ?? 0;
    const expected = EXPECTED_COUNTS[category.slug];
    if (found !== expected) {
      throw new Error(
        `${category.name}: expected ${expected} guides, found ${found}.`,
      );
    }
  }
}

async function resolveActor() {
  const configuredEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();

  if (configuredEmail) {
    const configured = await prisma.user.findUnique({
      where: { email: configuredEmail },
    });
    if (configured?.role === "SUPER_ADMIN" && configured.status === "ACTIVE") {
      return configured;
    }
  }

  const fallback = await prisma.user.findFirst({
    where: { role: "SUPER_ADMIN", status: "ACTIVE" },
    orderBy: { createdAt: "asc" },
  });

  if (!fallback) {
    throw new Error(
      "No active SUPER_ADMIN found. Run npm run db:seed before importing content.",
    );
  }

  return fallback;
}

async function main() {
  validateGuides();
  const actor = await resolveActor();

  const categoryIds = new Map<CategorySlug, string>();
  for (const category of PHASE3_CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        sortOrder: category.sortOrder,
      },
      create: category,
    });
    categoryIds.set(category.slug, record.id);
  }

  const tagIds = new Map<string, string>();
  const allTagNames = [...new Set(PHASE3_GUIDES.flatMap((guide) => guide.tags))];
  for (const name of allTagNames) {
    const slug = slugify(name);
    const tag = await prisma.tag.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
    tagIds.set(name, tag.id);
  }

  let created = 0;
  let updated = 0;
  let unchanged = 0;
  const categoryTitles = new Map<CategorySlug, string[]>();

  for (const guide of PHASE3_GUIDES) {
    const categoryId = categoryIds.get(guide.category);
    if (!categoryId) {
      throw new Error(`Missing category record for ${guide.category}.`);
    }

    const body = `${guide.body.trimEnd()}\n\n${educationalFooter()}\n`;
    const sources = guide.sources.map(sourceLine).join("\n");
    const guideTagIds = guide.tags.map((name) => {
      const id = tagIds.get(name);
      if (!id) throw new Error(`Missing tag record for ${name}.`);
      return id;
    });

    const existing = await prisma.content.findUnique({
      where: { slug: guide.slug },
      include: { tags: { select: { tagId: true } } },
    });

    const sameContent =
      existing &&
      existing.type === "GUIDE" &&
      existing.title === guide.title &&
      existing.summary === guide.summary &&
      existing.body === body &&
      existing.categoryId === categoryId &&
      existing.seoTitle === guide.seoTitle &&
      existing.seoDescription === guide.seoDescription &&
      existing.sources === sources &&
      existing.status === "PUBLISHED" &&
      existing.deletedAt === null &&
      existing.lastReviewedAt?.getTime() === REVIEWED_AT.getTime();

    const existingTagIds = existing?.tags.map((entry) => entry.tagId).sort() ?? [];
    const sameTags =
      existingTagIds.join("|") === [...guideTagIds].sort().join("|");

    if (sameContent && sameTags) {
      unchanged += 1;
    } else if (existing) {
      await prisma.$transaction(async (tx) => {
        const record = await tx.content.update({
          where: { id: existing.id },
          data: {
            type: "GUIDE",
            title: guide.title,
            summary: guide.summary,
            body,
            status: "PUBLISHED",
            categoryId,
            seoTitle: guide.seoTitle,
            seoDescription: guide.seoDescription,
            sources,
            publishedAt:
              existing.publishedAt && existing.publishedAt.getTime() <= Date.now()
                ? existing.publishedAt
                : PUBLISHED_AT,
            scheduledFor: null,
            lastReviewedAt: REVIEWED_AT,
            deletedAt: null,
            tags: {
              deleteMany: {},
              create: guideTagIds.map((tagId) => ({ tag: { connect: { id: tagId } } })),
            },
          },
        });

        const version =
          ((
            await tx.revision.aggregate({
              where: { contentId: existing.id },
              _max: { version: true },
            })
          )._max.version ?? 0) + 1;

        await tx.revision.create({
          data: {
            contentId: record.id,
            version,
            title: record.title,
            summary: record.summary,
            body: record.body,
            seoTitle: record.seoTitle,
            seoDescription: record.seoDescription,
            sources: record.sources,
            status: record.status,
            note: "Phase 3 import refresh",
            editorId: actor.id,
          },
        });

        await tx.auditLog.create({
          data: {
            actorId: actor.id,
            actorName: actor.name,
            actorEmail: actor.email,
            action: "content.import",
            entityType: "Content",
            entityId: record.id,
            summary: `Refreshed Phase 3 guide “${record.title}”.`,
          },
        });
      });
      updated += 1;
    } else {
      await prisma.$transaction(async (tx) => {
        const record = await tx.content.create({
          data: {
            type: "GUIDE",
            title: guide.title,
            slug: guide.slug,
            summary: guide.summary,
            body,
            status: "PUBLISHED",
            authorId: actor.id,
            categoryId,
            seoTitle: guide.seoTitle,
            seoDescription: guide.seoDescription,
            sources,
            publishedAt: PUBLISHED_AT,
            lastReviewedAt: REVIEWED_AT,
            tags: {
              create: guideTagIds.map((tagId) => ({ tag: { connect: { id: tagId } } })),
            },
          },
        });

        await tx.revision.create({
          data: {
            contentId: record.id,
            version: 1,
            title: record.title,
            summary: record.summary,
            body: record.body,
            seoTitle: record.seoTitle,
            seoDescription: record.seoDescription,
            sources: record.sources,
            status: record.status,
            note: "Initial Phase 3 import",
            editorId: actor.id,
          },
        });

        await tx.auditLog.create({
          data: {
            actorId: actor.id,
            actorName: actor.name,
            actorEmail: actor.email,
            action: "content.import",
            entityType: "Content",
            entityId: record.id,
            summary: `Published Phase 3 guide “${record.title}”.`,
          },
        });
      });
      created += 1;
    }

    const titles = categoryTitles.get(guide.category) ?? [];
    titles.push(guide.title);
    categoryTitles.set(guide.category, titles);
  }

  console.log("Phase 3 import complete.");
  console.log(`Created: ${created}; updated: ${updated}; unchanged: ${unchanged}.`);

  for (const category of PHASE3_CATEGORIES) {
    const titles = categoryTitles.get(category.slug) ?? [];
    console.log(`\n${category.name} (${titles.length})`);
    for (const title of titles) console.log(`- ${title}`);
  }
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.stack ?? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
