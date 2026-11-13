import type { MetadataRoute } from "next";
import { categories } from "@/content/categories";
import { FUNDING_GUIDES } from "@/content/funding-guides";
import { STATE_RESOURCES } from "@/content/state-resources";
import {
  GRANT_CATEGORY_PAGES,
} from "@/lib/funding/constants";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/seo";
import { TOOLS } from "@/lib/tools/catalog";

export const dynamic = "force-dynamic";

const reviewDate = new Date("2026-11-12T00:00:00.000Z");

type SitemapRoute = {
  path: string;
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
  lastModified?: Date;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: SitemapRoute[] = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/resources", priority: 0.9, changeFrequency: "weekly" },
    { path: "/resources/starting-a-nonprofit", priority: 0.9, changeFrequency: "monthly" },
    { path: "/library", priority: 0.8, changeFrequency: "weekly" },
    { path: "/funding", priority: 0.95, changeFrequency: "weekly" },
    ...GRANT_CATEGORY_PAGES.map((page) => ({
      path: `/funding/${page.slug}`,
      priority: 0.85,
      changeFrequency: "weekly" as const,
    })),
    { path: "/funding/resources", priority: 0.8, changeFrequency: "monthly" },
    { path: "/compliance", priority: 0.95, changeFrequency: "monthly" },
    { path: "/directory", priority: 0.9, changeFrequency: "weekly" },
    { path: "/community", priority: 0.85, changeFrequency: "daily" },
    { path: "/community/discussions", priority: 0.7, changeFrequency: "daily" },
    { path: "/community/guidelines", priority: 0.5, changeFrequency: "monthly" },
    { path: "/compliance/federal", priority: 0.9, changeFrequency: "monthly" },
    { path: "/state-resources", priority: 0.95, changeFrequency: "monthly" },
    { path: "/funding/education", priority: 0.8, changeFrequency: "monthly" },
    ...FUNDING_GUIDES.map((guide) => ({
      path: `/funding/education/${guide.slug}`,
      priority: 0.7,
      changeFrequency: "monthly" as const,
    })),
    { path: "/tools", priority: 0.9, changeFrequency: "weekly" },
    ...TOOLS.map((tool) => ({
      path: `/tools/${tool.slug}`,
      priority: 0.75,
      changeFrequency: "monthly" as const,
    })),
    { path: "/glossary", priority: 0.7, changeFrequency: "monthly" },
    { path: "/learning-center", priority: 0.7, changeFrequency: "monthly" },
    { path: "/about", priority: 0.6, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.5, changeFrequency: "yearly" },
    { path: "/register", priority: 0.5, changeFrequency: "yearly" },
    { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
    { path: "/cookies", priority: 0.3, changeFrequency: "yearly" },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
  ];

  const categoryRoutes: SitemapRoute[] = categories.map((category) => ({
    path: `/resources/${category.slug}`,
    priority: 0.8,
    changeFrequency: "monthly" as const,
  }));

  const stateRoutes: SitemapRoute[] = STATE_RESOURCES.map((state) => ({
    path: `/state-resources/${state.slug}`,
    priority: state.coverage === "DETAILED" ? 0.85 : 0.7,
    changeFrequency: "monthly" as const,
    lastModified: new Date(`${state.lastReviewedAt}T00:00:00.000Z`),
  }));

  const dynamicRoutes: MetadataRoute.Sitemap = [];
  try {
    const [published, downloads, libraryCategories, grants, directoryProfiles, discussions, courses] = await Promise.all([
      prisma.content.findMany({
        where: {
          status: "PUBLISHED",
          deletedAt: null,
          publishedAt: { lte: new Date() },
        },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
        take: 5000,
      }),
      prisma.downloadAsset.findMany({
        where: {
          kind: "TEMPLATE",
          status: "PUBLISHED",
          publishedAt: { lte: new Date() },
          categoryId: { not: null },
        },
        select: { slug: true, lastUpdatedAt: true, updatedAt: true },
        orderBy: { title: "asc" },
      }),
      prisma.category.findMany({
        where: {
          content: {
            some: {
              status: "PUBLISHED",
              deletedAt: null,
              publishedAt: { lte: new Date() },
            },
          },
        },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.grantOpportunity.findMany({
        where: {
          archivedAt: null,
          status: { not: "ARCHIVED" },
          needsReview: false,
        },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
        take: 5000,
      }),
      prisma.organizationPublicProfile.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
        take: 5000,
      }),
      prisma.communityDiscussion.findMany({
        where: { removedAt: null },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
        take: 5000,
      }),
      prisma.course.findMany({
        where: {
          status: "PUBLISHED",
          publishedAt: { lte: new Date() },
        },
        select: {
          slug: true,
          updatedAt: true,
          modules: {
            orderBy: { position: "asc" },
            select: {
              lessons: {
                orderBy: { position: "asc" },
                select: { slug: true, updatedAt: true },
              },
            },
          },
        },
        orderBy: { updatedAt: "desc" },
        take: 1000,
      }),
    ]);

    for (const item of published) {
      dynamicRoutes.push({
        url: absoluteUrl(`/library/${item.slug}`),
        lastModified: item.updatedAt,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }

    for (const category of libraryCategories) {
      dynamicRoutes.push({
        url: absoluteUrl(`/library/category/${category.slug}`),
        lastModified: category.updatedAt,
        changeFrequency: "monthly",
        priority: 0.75,
      });
    }

    for (const grant of grants) {
      dynamicRoutes.push({
        url: absoluteUrl(`/funding/opportunity/${grant.slug}`),
        lastModified: grant.updatedAt,
        changeFrequency: "daily",
        priority: 0.75,
      });
    }

    for (const profile of directoryProfiles) {
      dynamicRoutes.push({
        url: absoluteUrl(`/directory/${profile.slug}`),
        lastModified: profile.updatedAt,
        changeFrequency: "monthly",
        priority: 0.65,
      });
    }

    for (const discussion of discussions) {
      dynamicRoutes.push({
        url: absoluteUrl(`/community/discussions/${discussion.slug}`),
        lastModified: discussion.updatedAt,
        changeFrequency: "weekly",
        priority: 0.55,
      });
    }

    for (const course of courses) {
      dynamicRoutes.push({
        url: absoluteUrl(`/learning-center/${course.slug}`),
        lastModified: course.updatedAt,
        changeFrequency: "monthly",
        priority: 0.75,
      });
      for (const courseModule of course.modules) {
        for (const lesson of courseModule.lessons) {
          dynamicRoutes.push({
            url: absoluteUrl(`/learning-center/${course.slug}/lessons/${lesson.slug}`),
            lastModified: lesson.updatedAt,
            changeFrequency: "monthly",
            priority: 0.65,
          });
        }
      }
    }

    if (downloads.length > 0) {
      dynamicRoutes.push({
        url: absoluteUrl("/library/downloads"),
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.6,
      });
      for (const document of downloads) {
        dynamicRoutes.push({
          url: absoluteUrl(`/library/downloads/${document.slug}`),
          lastModified: document.lastUpdatedAt ?? document.updatedAt,
          changeFrequency: "monthly",
          priority: 0.55,
        });
      }
    }
  } catch (error) {
    console.error("Sitemap: could not load CMS content", error);
  }

  const seen = new Set<string>();

  const routes: MetadataRoute.Sitemap = [
    ...staticRoutes,
    ...categoryRoutes,
    ...stateRoutes,
  ]
    .filter((route) => {
      if (seen.has(route.path)) return false;
      seen.add(route.path);
      return true;
    })
    .map((route) => ({
      url: absoluteUrl(route.path),
      lastModified: route.lastModified ?? reviewDate,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    }));

  return [...routes, ...dynamicRoutes];
}
