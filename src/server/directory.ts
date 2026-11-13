import "server-only";
import type {
  OrganizationCategory,
  OrganizationSize,
  TaxExemptStatus,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { requireActiveAccount } from "@/server/account";
import { writeAudit } from "@/server/audit";
import { NotFoundError, ValidationError } from "@/server/errors";
import { organizationCan } from "@/lib/organization-permissions";
import { requireOrganizationAccess } from "@/server/organizations";
import { uploadAccountImage } from "@/server/media";
import {
  getMediaFileById,
  isImage,
} from "@/server/media";
import {
  DIRECTORY_PAGE_SIZE,
  ORGANIZATION_CATEGORY_LABELS,
  SERVICE_TYPE_LABELS,
} from "@/lib/directory/constants";
import {
  directoryProfileSchema,
  directorySearchSchema,
  type DirectoryProfileInput,
} from "@/lib/directory/schemas";

const publicProfileSelect = {
  id: true,
  name: true,
  slug: true,
  mission: true,
  website: true,
  city: true,
  state: true,
  category: true,
  serviceTypes: true,
  size: true,
  showTaxStatus: true,
  taxStatus: true,
  publicEmail: true,
  publicPhone: true,
  facebookUrl: true,
  instagramUrl: true,
  linkedinUrl: true,
  xUrl: true,
  youtubeUrl: true,
  logoMediaId: true,
  publishedAt: true,
} as const;

export type PublicDirectoryProfile = Awaited<
  ReturnType<typeof getPublishedDirectoryProfile>
>;

async function uniqueDirectorySlug(name: string): Promise<string> {
  const base = slugify(name).slice(0, 90);
  let candidate = base;
  let suffix = 2;
  for (;;) {
    const existing = await prisma.organizationPublicProfile.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
    candidate = `${base}-${suffix++}`;
  }
}

export function listServiceTypes(value: string): string[] {
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => SERVICE_TYPE_LABELS[entry as keyof typeof SERVICE_TYPE_LABELS] ?? entry);
}

export function listCategoryLabel(category: OrganizationCategory): string {
  return ORGANIZATION_CATEGORY_LABELS[category] ?? "Other";
}

export async function getPublishedDirectoryProfile(slug: string) {
  const profile = await prisma.organizationPublicProfile.findFirst({
    where: { slug, published: true },
    select: publicProfileSelect,
  });
  if (!profile) throw new NotFoundError("Directory profile not found.");
  return profile;
}

export async function getDirectoryLogoBySlug(slug: string) {
  const profile = await prisma.organizationPublicProfile.findFirst({
    where: { slug, published: true },
    select: { logoMediaId: true },
  });
  if (!profile?.logoMediaId) throw new NotFoundError("Logo not found.");
  const file = await getMediaFileById(profile.logoMediaId);
  if (!isImage(file.asset.mimeType)) throw new NotFoundError("Logo not found.");
  return file;
}

export async function searchDirectoryProfiles(raw: Record<string, unknown>) {
  const parsed = directorySearchSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      items: [],
      total: 0,
      page: 1,
      pages: 0,
      query: directorySearchSchema.parse({}),
    };
  }
  const query = parsed.data;
  const search = query.q.trim();
  const where = {
    published: true,
    ...(search
      ? {
          OR: [
            { name: { contains: search } },
            { mission: { contains: search } },
            { city: { contains: search } },
          ],
        }
      : {}),
    ...(query.state ? { state: query.state } : {}),
    ...(query.category
      ? { category: query.category as OrganizationCategory }
      : {}),
    ...(query.size ? { size: query.size as OrganizationSize } : {}),
    ...(query.serviceType ? { serviceTypes: { contains: query.serviceType } } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.organizationPublicProfile.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { name: "asc" }],
      skip: (query.page - 1) * DIRECTORY_PAGE_SIZE,
      take: DIRECTORY_PAGE_SIZE,
      select: {
        name: true,
        slug: true,
        mission: true,
        city: true,
        state: true,
        category: true,
        serviceTypes: true,
        size: true,
        logoMediaId: true,
        publishedAt: true,
      },
    }),
    prisma.organizationPublicProfile.count({ where }),
  ]);

  return {
    items,
    total,
    page: query.page,
    pages: Math.ceil(total / DIRECTORY_PAGE_SIZE),
    query,
  };
}

export async function getDirectorySummary() {
  const [total, states, categories] = await Promise.all([
    prisma.organizationPublicProfile.count({ where: { published: true } }),
    prisma.organizationPublicProfile.findMany({
      where: { published: true },
      select: { state: true },
      distinct: ["state"],
    }),
    prisma.organizationPublicProfile.findMany({
      where: { published: true },
      select: { category: true },
      distinct: ["category"],
    }),
  ]);
  return { total, stateCount: states.length, categoryCount: categories.length };
}

export async function listDirectoryOrganizations(accountId: string) {
  await requireActiveAccount(accountId);
  const memberships = await prisma.organizationMember.findMany({
    where: { userId: accountId },
    orderBy: { joinedAt: "asc" },
    select: {
      role: true,
      organization: {
        select: {
          id: true,
          name: true,
          state: true,
          type: true,
          publicProfile: {
            select: {
              id: true,
              slug: true,
              name: true,
              published: true,
              publishedAt: true,
              category: true,
              mission: true,
            },
          },
        },
      },
    },
  });
  return memberships.map((membership) => ({
    ...membership,
    canEdit: organizationCan(membership.role, "organization.edit"),
  }));
}

export async function getDirectoryForOrganization(
  accountId: string,
  organizationId: string,
) {
  await requireOrganizationAccess(accountId, organizationId, "organization.view");
  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: {
      id: true,
      name: true,
      state: true,
      type: true,
      publicProfile: true,
    },
  });
  if (!organization) throw new NotFoundError("Organization not found.");
  return organization;
}

export async function saveDirectoryProfile(
  accountId: string,
  organizationId: string,
  input: DirectoryProfileInput,
  logoFile?: File | null,
): Promise<{ slug: string; published: boolean }> {
  const account = await requireActiveAccount(accountId);
  await requireOrganizationAccess(accountId, organizationId, "organization.edit");
  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: {
      id: true,
      name: true,
      type: true,
      publicProfile: {
        select: {
          id: true,
          slug: true,
          published: true,
          publishedAt: true,
          logoMediaId: true,
        },
      },
    },
  });
  if (!organization) throw new NotFoundError("Organization not found.");
  if (input.published && organization.type === "OTHER") {
    throw new ValidationError(
      "Choose a real organization type in My organization before publishing a public directory profile.",
    );
  }

  let logoMediaId = organization.publicProfile?.logoMediaId ?? null;
  if (input.removeLogo) logoMediaId = null;
  if (logoFile && logoFile.size > 0) {
    const uploaded = await uploadAccountImage(account, (() => {
      const data = new FormData();
      data.set("file", logoFile);
      data.set("altText", `${input.name} logo`);
      return data;
    })());
    logoMediaId = uploaded.id;
  }

  const existing = organization.publicProfile;
  const slug = existing?.slug ?? (await uniqueDirectorySlug(input.name));
  const published = input.published;
  const publishedAt = published ? existing?.publishedAt ?? new Date() : null;
  const serviceTypes = input.serviceTypes.join(",");
  const publicTaxStatus =
    input.showTaxStatus && input.taxStatus
      ? (input.taxStatus as TaxExemptStatus)
      : null;

  const data = {
    name: input.name,
    mission: input.mission,
    website: input.website,
    city: input.city,
    state: input.state,
    category: input.category as OrganizationCategory,
    serviceTypes,
    size: input.size as OrganizationSize | null,
    showTaxStatus: input.showTaxStatus && Boolean(publicTaxStatus),
    taxStatus: publicTaxStatus,
    publicEmail: input.publicEmail,
    publicPhone: input.publicPhone,
    facebookUrl: input.facebookUrl,
    instagramUrl: input.instagramUrl,
    linkedinUrl: input.linkedinUrl,
    xUrl: input.xUrl,
    youtubeUrl: input.youtubeUrl,
    logoMediaId,
    published,
    publishedAt,
  };

  await prisma.organizationPublicProfile.upsert({
    where: { organizationId },
    create: { organizationId, slug, ...data },
    update: data,
  });

  await writeAudit({
    actor: account,
    action: published ? "directory.profile.publish" : "directory.profile.update",
    entityType: "OrganizationPublicProfile",
    entityId: organization.publicProfile?.id ?? organizationId,
    summary: `${published ? "Published" : "Saved a draft of"} the public directory profile for “${input.name}”.`,
  });

  return { slug, published };
}

export function parseDirectoryForm(formData: FormData): DirectoryProfileInput {
  const serviceTypes = formData
    .getAll("serviceTypes")
    .map((value) => String(value));
  return directoryProfileSchema.parse({
    name: String(formData.get("name") ?? ""),
    mission: String(formData.get("mission") ?? ""),
    website: String(formData.get("website") ?? ""),
    city: String(formData.get("city") ?? ""),
    state: String(formData.get("state") ?? ""),
    category: String(formData.get("category") ?? ""),
    serviceTypes,
    size: String(formData.get("size") ?? ""),
    showTaxStatus: formData.get("showTaxStatus") === "on",
    taxStatus: String(formData.get("taxStatus") ?? ""),
    publicEmail: String(formData.get("publicEmail") ?? ""),
    publicPhone: String(formData.get("publicPhone") ?? ""),
    facebookUrl: String(formData.get("facebookUrl") ?? ""),
    instagramUrl: String(formData.get("instagramUrl") ?? ""),
    linkedinUrl: String(formData.get("linkedinUrl") ?? ""),
    xUrl: String(formData.get("xUrl") ?? ""),
    youtubeUrl: String(formData.get("youtubeUrl") ?? ""),
    published: formData.get("published") === "on",
    removeLogo: formData.get("removeLogo") === "on",
  });
}
