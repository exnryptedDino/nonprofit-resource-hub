import "server-only";
import type {
  GrantApplication,
  GrantApplicationStatus,
  GrantCategory,
  GrantGeographicScope,
  GrantOpportunity,
  GrantOrganizationType,
  GrantStatus,
  Prisma,
} from "@prisma/client";
import {
  GRANT_CATEGORIES,
  GRANT_SCOPES,
} from "@/lib/funding/constants";
import type {
  GrantApplicationInput,
  GrantInput,
} from "@/lib/funding/schemas";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { US_STATES } from "@/lib/states";
import { requireCapability, type Actor } from "@/server/authorization";
import { writeAudit } from "@/server/audit";
import { NotFoundError, ValidationError } from "@/server/errors";

export type EffectiveGrantStatus = GrantStatus;

export const grantCardSelect = {
  id: true,
  title: true,
  slug: true,
  fundingOrganization: true,
  category: true,
  description: true,
  geographicScope: true,
  geographicEligibility: true,
  amountMin: true,
  amountMax: true,
  amountNotes: true,
  opensAt: true,
  deadline: true,
  deadlineNotes: true,
  recurrence: true,
  verified: true,
  lastVerifiedAt: true,
  status: true,
  needsReview: true,
  states: { select: { stateCode: true } },
  audiences: { select: { orgType: true } },
} satisfies Prisma.GrantOpportunitySelect;

export const grantDetailSelect = {
  ...grantCardSelect,
  eligibilityRequirements: true,
  requiredDocuments: true,
  applicationUrl: true,
  sourceUrl: true,
  archivedAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.GrantOpportunitySelect;

type GrantCardRecord = Prisma.GrantOpportunityGetPayload<{
  select: typeof grantCardSelect;
}>;

type GrantDetailRecord = Prisma.GrantOpportunityGetPayload<{
  select: typeof grantDetailSelect;
}>;

export type GrantCard = GrantCardRecord & {
  effectiveStatus: EffectiveGrantStatus;
  saved: boolean;
  shortlisted: boolean;
  applicationStatus: GrantApplicationStatus | null;
};

export type GrantDetail = GrantDetailRecord & {
  effectiveStatus: EffectiveGrantStatus;
  saved: boolean;
  shortlisted: boolean;
  application: GrantApplication | null;
};

export type GrantSearchFilters = {
  q?: string;
  state?: string;
  coverage?: string;
  category?: string;
  orgType?: string;
  amount?: string;
  status?: string;
  deadline?: string;
  eligibility?: string;
};

export type MyGrantItem = {
  grant: GrantCard;
  shortlisted: boolean;
  saved: boolean;
  application: GrantApplication | null;
};

export type MyGrantWorkspace = {
  items: MyGrantItem[];
  savedCount: number;
  shortlistCount: number;
  applicationCount: number;
  requestedTotal: number;
  awardedTotal: number;
  nextDeadline: { label: string; date: Date; grantSlug: string } | null;
};

export type GrantAdminFilters = {
  q?: string;
  category?: string;
  status?: string;
  state?: string;
  verified?: string;
  review?: string;
};

export function startOfUtcDay(now = new Date()): Date {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
}

/**
 * Expiration is derived at read time. A stored OPEN status can never make an
 * expired opportunity render as open.
 */
export function effectiveGrantStatus(
  grant: {
    status: GrantStatus;
    opensAt: Date | null;
    deadline: Date | null;
    archivedAt?: Date | null;
  },
  now = new Date(),
): EffectiveGrantStatus {
  if (grant.status === "ARCHIVED" || grant.archivedAt) return "ARCHIVED";
  if (grant.deadline && grant.deadline < startOfUtcDay(now)) return "CLOSED";
  if (grant.status === "CLOSED") return "CLOSED";
  if (grant.opensAt && grant.opensAt > now) return "UPCOMING";
  if (grant.status === "UPCOMING") return "UPCOMING";
  return "OPEN";
}

export function isGrantExpired(
  grant: { deadline: Date | null },
  now = new Date(),
): boolean {
  return Boolean(grant.deadline && grant.deadline < startOfUtcDay(now));
}

function publicGrantWhere(): Prisma.GrantOpportunityWhereInput {
  return {
    archivedAt: null,
    status: { not: "ARCHIVED" },
    needsReview: false,
  };
}

function validState(value: string | undefined): string | null {
  return US_STATES.some((state) => state.code === value) ? value! : null;
}

function validCategory(value: string | undefined): GrantCategory | null {
  return (GRANT_CATEGORIES as readonly string[]).includes(value ?? "")
    ? (value as GrantCategory)
    : null;
}

function validScope(value: string | undefined): GrantGeographicScope | null {
  return (GRANT_SCOPES as readonly string[]).includes(value ?? "")
    ? (value as GrantGeographicScope)
    : null;
}

function validOrgType(value: string | undefined): GrantOrganizationType | null {
  return [
    "NONPROFIT_501C3",
    "NONPROFIT_OTHER",
    "FISCAL_SPONSORSHIP",
    "PUBLIC_ENTITY",
    "SCHOOL",
    "TRIBAL_ORGANIZATION",
    "FAITH_BASED",
    "SMALL_NONPROFIT",
  ].includes(value ?? "")
    ? (value as GrantOrganizationType)
    : null;
}

function amountOverlaps(
  grant: { amountMin: number | null; amountMax: number | null },
  bucket: string | undefined,
): boolean {
  if (!bucket) return true;
  const min = grant.amountMin ?? 0;
  const max = grant.amountMax ?? Number.POSITIVE_INFINITY;
  switch (bucket) {
    case "UNDER_10K":
      return min < 10_000;
    case "10K_50K":
      return min <= 50_000 && max >= 10_000;
    case "50K_100K":
      return min <= 100_000 && max >= 50_000;
    case "100K_PLUS":
      return max >= 100_000;
    default:
      return true;
  }
}

function deadlineMatches(
  grant: { deadline: Date | null; recurrence: string },
  filter: string | undefined,
  now: Date,
): boolean {
  if (!filter) return true;
  if (filter === "rolling") {
    return grant.deadline === null || grant.recurrence === "ROLLING";
  }
  if (!grant.deadline) return false;
  const today = startOfUtcDay(now);
  if (grant.deadline < today) return false;
  const days = filter === "next-30" ? 30 : filter === "next-90" ? 90 : null;
  if (!days) return true;
  const end = new Date(today);
  end.setUTCDate(end.getUTCDate() + days);
  return grant.deadline <= end;
}

function decorateStatus<T extends GrantDetailRecord | GrantCardRecord>(
  grant: T,
): T & { effectiveStatus: EffectiveGrantStatus } {
  return { ...grant, effectiveStatus: effectiveGrantStatus(grant) };
}

async function annotateViewer(
  records: GrantCardRecord[],
  userId?: string | null,
): Promise<GrantCard[]> {
  if (!userId) {
    return records.map((grant) => ({
      ...decorateStatus(grant),
      saved: false,
      shortlisted: false,
      applicationStatus: null,
    }));
  }

  const ids = records.map((grant) => grant.id);
  if (ids.length === 0) return [];
  const [saves, applications] = await Promise.all([
    prisma.grantSave.findMany({
      where: { userId, grantId: { in: ids } },
      select: { grantId: true, shortlisted: true },
    }),
    prisma.grantApplication.findMany({
      where: { userId, grantId: { in: ids } },
      select: { grantId: true, status: true },
    }),
  ]);
  const saveMap = new Map(saves.map((save) => [save.grantId, save]));
  const applicationMap = new Map(
    applications.map((application) => [application.grantId, application]),
  );

  return records.map((grant) => ({
    ...decorateStatus(grant),
    saved: saveMap.has(grant.id),
    shortlisted: saveMap.get(grant.id)?.shortlisted ?? false,
    applicationStatus: applicationMap.get(grant.id)?.status ?? null,
  }));
}

export async function searchPublicGrants(
  filters: GrantSearchFilters = {},
  userId?: string | null,
): Promise<{
  items: GrantCard[];
  total: number;
  filteredTotal: number;
}> {
  const now = new Date();
  const and: Prisma.GrantOpportunityWhereInput[] = [];
  const q = filters.q?.trim().slice(0, 120);
  if (q) {
    and.push({
      OR: [
        { title: { contains: q } },
        { fundingOrganization: { contains: q } },
        { description: { contains: q } },
      ],
    });
  }
  const state = validState(filters.state);
  if (state) {
    and.push({
      OR: [
        { geographicScope: "NATIONAL" },
        { states: { some: { stateCode: state } } },
      ],
    });
  }
  const category = validCategory(filters.category);
  if (category) and.push({ category });
  const coverage = validScope(filters.coverage);
  if (coverage) and.push({ geographicScope: coverage });
  const orgType = validOrgType(filters.orgType);
  if (orgType) and.push({ audiences: { some: { orgType } } });
  const eligibility = filters.eligibility?.trim().slice(0, 120);
  if (eligibility) {
    and.push({
      OR: [
        { eligibilityRequirements: { contains: eligibility } },
        { geographicEligibility: { contains: eligibility } },
      ],
    });
  }

  const records = await prisma.grantOpportunity.findMany({
    where: {
      ...publicGrantWhere(),
      ...(and.length > 0 ? { AND: and } : {}),
    },
    select: grantCardSelect,
    orderBy: [{ deadline: "asc" }, { title: "asc" }],
    take: 300,
  });

  const decorated = await annotateViewer(records, userId);
  const requestedStatus = ["OPEN", "UPCOMING", "CLOSED"].includes(
    filters.status ?? "",
  )
    ? filters.status
    : undefined;

  const filtered = decorated.filter((grant) => {
    if (requestedStatus && grant.effectiveStatus !== requestedStatus) return false;
    if (!amountOverlaps(grant, filters.amount)) return false;
    if (!deadlineMatches(grant, filters.deadline, now)) return false;
    return true;
  });

  const rank: Record<EffectiveGrantStatus, number> = {
    OPEN: 0,
    UPCOMING: 1,
    CLOSED: 2,
    ARCHIVED: 3,
  };
  filtered.sort((a, b) => {
    const rankDiff = rank[a.effectiveStatus] - rank[b.effectiveStatus];
    if (rankDiff !== 0) return rankDiff;
    const aDeadline = a.deadline?.getTime() ?? Number.POSITIVE_INFINITY;
    const bDeadline = b.deadline?.getTime() ?? Number.POSITIVE_INFINITY;
    if (aDeadline !== bDeadline) return aDeadline - bDeadline;
    return a.title.localeCompare(b.title);
  });

  return { items: filtered, total: decorated.length, filteredTotal: filtered.length };
}

export async function getGrantDirectorySummary(): Promise<{
  total: number;
  open: number;
  upcoming: number;
  verified: number;
}> {
  const records = await prisma.grantOpportunity.findMany({
    where: publicGrantWhere(),
    select: {
      status: true,
      opensAt: true,
      deadline: true,
      verified: true,
      archivedAt: true,
    },
    take: 5_000,
  });
  let open = 0;
  let upcoming = 0;
  let verified = 0;
  for (const record of records) {
    const effective = effectiveGrantStatus(record);
    if (effective === "OPEN") {
      open += 1;
      if (record.verified) verified += 1;
    }
    if (effective === "UPCOMING") upcoming += 1;
  }
  return { total: records.length, open, upcoming, verified };
}

export async function getPublicGrantBySlug(
  slug: string,
  userId?: string | null,
): Promise<GrantDetail | null> {
  const grant = await prisma.grantOpportunity.findFirst({
    where: { ...publicGrantWhere(), slug },
    select: grantDetailSelect,
  });
  if (!grant) return null;

  const [save, application] = userId
    ? await Promise.all([
        prisma.grantSave.findUnique({
          where: { userId_grantId: { userId, grantId: grant.id } },
        }),
        prisma.grantApplication.findUnique({
          where: { userId_grantId: { userId, grantId: grant.id } },
        }),
      ])
    : [null, null];

  return {
    ...decorateStatus(grant),
    saved: Boolean(save),
    shortlisted: save?.shortlisted ?? false,
    application: application ?? null,
  };
}

export async function getMyGrantWorkspace(
  userId: string,
): Promise<MyGrantWorkspace> {
  const [saves, applications] = await Promise.all([
    prisma.grantSave.findMany({
      where: { userId },
      include: { grant: { select: grantCardSelect } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.grantApplication.findMany({
      where: { userId },
      include: { grant: { select: grantCardSelect } },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const items = new Map<string, MyGrantItem>();
  for (const save of saves) {
    items.set(save.grantId, {
      grant: {
        ...decorateStatus(save.grant),
        saved: true,
        shortlisted: save.shortlisted,
        applicationStatus: null,
      },
      saved: true,
      shortlisted: save.shortlisted,
      application: null,
    });
  }
  for (const application of applications) {
    const existing = items.get(application.grantId);
    const card = existing?.grant ?? {
      ...decorateStatus(application.grant),
      saved: false,
      shortlisted: false,
      applicationStatus: application.status,
    };
    items.set(application.grantId, {
      grant: {
        ...card,
        saved: existing?.saved ?? false,
        shortlisted: existing?.shortlisted ?? false,
        applicationStatus: application.status,
      },
      saved: existing?.saved ?? false,
      shortlisted: existing?.shortlisted ?? false,
      application,
    });
  }

  const list = [...items.values()].sort((a, b) => {
    if (a.shortlisted !== b.shortlisted) return a.shortlisted ? -1 : 1;
    const aDate = a.application?.updatedAt ?? a.grant.deadline ?? new Date(0);
    const bDate = b.application?.updatedAt ?? b.grant.deadline ?? new Date(0);
    return bDate.getTime() - aDate.getTime();
  });

  const today = startOfUtcDay();
  const deadlines = list
    .map((item) => {
      const date = item.application?.personalDeadline ?? item.grant.deadline;
      return date && date >= today
        ? { label: item.grant.title, date, grantSlug: item.grant.slug }
        : null;
    })
    .filter(
      (deadline): deadline is { label: string; date: Date; grantSlug: string } =>
        Boolean(deadline),
    )
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  return {
    items: list,
    savedCount: list.filter((item) => item.saved).length,
    shortlistCount: list.filter((item) => item.shortlisted).length,
    applicationCount: list.filter((item) => item.application).length,
    requestedTotal: list.reduce(
      (sum, item) => sum + (item.application?.requestedAmount ?? 0),
      0,
    ),
    awardedTotal: list.reduce(
      (sum, item) => sum + (item.application?.awardedAmount ?? 0),
      0,
    ),
    nextDeadline: deadlines[0] ?? null,
  };
}

async function requirePublicGrant(grantId: string) {
  const grant = await prisma.grantOpportunity.findFirst({
    where: { ...publicGrantWhere(), id: grantId },
    select: { id: true, title: true, slug: true },
  });
  if (!grant) throw new NotFoundError("That grant is no longer available.");
  return grant;
}

export async function toggleSavedGrant(
  userId: string,
  grantId: string,
): Promise<{ saved: boolean; shortlisted: boolean }> {
  await requirePublicGrant(grantId);
  const existing = await prisma.grantSave.findUnique({
    where: { userId_grantId: { userId, grantId } },
  });
  if (existing) {
    await prisma.grantSave.delete({ where: { userId_grantId: { userId, grantId } } });
    return { saved: false, shortlisted: false };
  }
  await prisma.grantSave.create({ data: { userId, grantId } });
  return { saved: true, shortlisted: false };
}

export async function toggleGrantShortlist(
  userId: string,
  grantId: string,
): Promise<{ saved: boolean; shortlisted: boolean }> {
  await requirePublicGrant(grantId);
  const existing = await prisma.grantSave.findUnique({
    where: { userId_grantId: { userId, grantId } },
  });
  if (existing) {
    const updated = await prisma.grantSave.update({
      where: { userId_grantId: { userId, grantId } },
      data: { shortlisted: !existing.shortlisted },
    });
    return { saved: true, shortlisted: updated.shortlisted };
  }
  const created = await prisma.grantSave.create({
    data: { userId, grantId, shortlisted: true },
  });
  return { saved: true, shortlisted: created.shortlisted };
}

export async function upsertGrantApplication(
  userId: string,
  grantId: string,
  input: GrantApplicationInput,
): Promise<GrantApplication> {
  await requirePublicGrant(grantId);
  const existing = await prisma.grantApplication.findUnique({
    where: { userId_grantId: { userId, grantId } },
  });
  const now = new Date();
  const submittedStatuses: GrantApplicationStatus[] = [
    "SUBMITTED",
    "UNDER_REVIEW",
    "AWARDED",
    "DECLINED",
  ];
  const submittedAt =
    existing?.submittedAt ??
    (submittedStatuses.includes(input.status) ? now : null);
  const decisionAt =
    input.status === "AWARDED" || input.status === "DECLINED"
      ? (existing?.decisionAt ?? now)
      : null;

  const application = await prisma.grantApplication.upsert({
    where: { userId_grantId: { userId, grantId } },
    create: {
      userId,
      grantId,
      status: input.status,
      personalDeadline: input.personalDeadline,
      notes: input.notes,
      requestedAmount: input.requestedAmount,
      awardedAmount: input.awardedAmount,
      submittedAt,
      decisionAt,
    },
    update: {
      status: input.status,
      personalDeadline: input.personalDeadline,
      notes: input.notes,
      requestedAmount: input.requestedAmount,
      awardedAmount: input.awardedAmount,
      submittedAt,
      decisionAt,
    },
  });

  await prisma.grantSave.upsert({
    where: { userId_grantId: { userId, grantId } },
    create: { userId, grantId },
    update: {},
  });

  return application;
}

async function uniqueGrantSlug(title: string): Promise<string> {
  const base = slugify(title).slice(0, 80) || "grant-opportunity";
  for (let index = 1; index <= 50; index += 1) {
    const candidate = index === 1 ? base : `${base}-${index}`;
    const exists = await prisma.grantOpportunity.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!exists) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

function stateCreates(states: string[]) {
  return [...new Set(states)].map((stateCode) => ({ stateCode }));
}

function audienceCreates(orgTypes: GrantOrganizationType[]) {
  return [...new Set(orgTypes)].map((orgType) => ({ orgType }));
}

function grantWriteData(input: GrantInput) {
  return {
    title: input.title,
    fundingOrganization: input.fundingOrganization,
    category: input.category,
    description: input.description,
    geographicScope: input.geographicScope,
    geographicEligibility: input.geographicEligibility,
    amountMin: input.amountMin,
    amountMax: input.amountMax,
    amountNotes: input.amountNotes,
    opensAt: input.opensAt,
    deadline: input.deadline,
    deadlineNotes: input.deadlineNotes,
    recurrence: input.recurrence,
    eligibilityRequirements: input.eligibilityRequirements,
    requiredDocuments: input.requiredDocuments,
    applicationUrl: input.applicationUrl,
    sourceUrl: input.sourceUrl,
    verified: input.verified,
    lastVerifiedAt: input.verified ? input.lastVerifiedAt : null,
    status: input.status,
  };
}

export async function createGrant(actor: Actor, input: GrantInput) {
  await requireCapability(actor, "grants.manage");
  const slug = await uniqueGrantSlug(input.title);
  const grant = await prisma.grantOpportunity.create({
    data: {
      ...grantWriteData(input),
      slug,
      archivedAt: input.status === "ARCHIVED" ? new Date() : null,
      createdById: actor.id,
      updatedById: actor.id,
      states: { create: stateCreates(input.states) },
      audiences: { create: audienceCreates(input.eligibleOrgTypes) },
    },
  });
  await writeAudit({
    actor,
    action: "grant.create",
    entityType: "GrantOpportunity",
    entityId: grant.id,
    summary: `Created grant listing “${grant.title}”.`,
  });
  return grant;
}

export async function updateGrant(
  actor: Actor,
  grantId: string,
  input: GrantInput,
) {
  await requireCapability(actor, "grants.manage");
  const existing = await prisma.grantOpportunity.findUnique({
    where: { id: grantId },
  });
  if (!existing) throw new NotFoundError("That grant listing was not found.");

  const grant = await prisma.grantOpportunity.update({
    where: { id: grantId },
    data: {
      ...grantWriteData(input),
      archivedAt:
        input.status === "ARCHIVED"
          ? (existing.archivedAt ?? new Date())
          : null,
      updatedById: actor.id,
      states: { deleteMany: {}, create: stateCreates(input.states) },
      audiences: { deleteMany: {}, create: audienceCreates(input.eligibleOrgTypes) },
    },
  });
  await writeAudit({
    actor,
    action: "grant.update",
    entityType: "GrantOpportunity",
    entityId: grant.id,
    summary: `Updated grant listing “${grant.title}”.`,
  });
  return grant;
}

export async function getGrantForAdmin(
  actor: Actor,
  grantId: string,
): Promise<
  | (GrantOpportunity & {
      states: { stateCode: string }[];
      audiences: { orgType: GrantOrganizationType }[];
    })
  | null
> {
  await requireCapability(actor, "grants.manage");
  return prisma.grantOpportunity.findUnique({
    where: { id: grantId },
    include: {
      states: { select: { stateCode: true } },
      audiences: { select: { orgType: true } },
    },
  });
}

export async function listAdminGrants(
  actor: Actor,
  filters: GrantAdminFilters = {},
) {
  await requireCapability(actor, "grants.manage");
  const and: Prisma.GrantOpportunityWhereInput[] = [];
  const q = filters.q?.trim().slice(0, 120);
  if (q) {
    and.push({
      OR: [
        { title: { contains: q } },
        { fundingOrganization: { contains: q } },
      ],
    });
  }
  const category = validCategory(filters.category);
  if (category) and.push({ category });
  const status = ["OPEN", "UPCOMING", "CLOSED", "ARCHIVED"].includes(
    filters.status ?? "",
  )
    ? (filters.status as GrantStatus)
    : null;
  if (status) and.push({ status });
  const state = validState(filters.state);
  if (state) and.push({ states: { some: { stateCode: state } } });
  if (filters.verified === "VERIFIED") and.push({ verified: true });
  if (filters.verified === "UNVERIFIED") and.push({ verified: false });
  if (filters.review === "NEEDS_REVIEW") and.push({ needsReview: true });
  if (filters.review === "CLEAR") and.push({ needsReview: false });

  return prisma.grantOpportunity.findMany({
    where: and.length > 0 ? { AND: and } : undefined,
    include: {
      states: { select: { stateCode: true } },
      audiences: { select: { orgType: true } },
      _count: { select: { saves: true, applications: true } },
    },
    orderBy: [{ needsReview: "desc" }, { deadline: "asc" }, { title: "asc" }],
    take: 500,
  });
}

export async function getGrantAdminSummary(actor: Actor) {
  await requireCapability(actor, "grants.manage");
  const [total, open, needsReview, verified, archived] = await Promise.all([
    prisma.grantOpportunity.count(),
    prisma.grantOpportunity.count({ where: { status: "OPEN" } }),
    prisma.grantOpportunity.count({ where: { needsReview: true } }),
    prisma.grantOpportunity.count({ where: { verified: true } }),
    prisma.grantOpportunity.count({ where: { status: "ARCHIVED" } }),
  ]);
  return { total, open, needsReview, verified, archived };
}

export async function setGrantVerified(
  actor: Actor,
  grantId: string,
  verified: boolean,
) {
  await requireCapability(actor, "grants.manage");
  const existing = await prisma.grantOpportunity.findUnique({
    where: { id: grantId },
  });
  if (!existing) throw new NotFoundError("That grant listing was not found.");
  const grant = await prisma.grantOpportunity.update({
    where: { id: grantId },
    data: {
      verified,
      lastVerifiedAt: verified ? new Date() : null,
      ...(verified
        ? {
            needsReview: false,
            reviewNote: null,
            flaggedAt: null,
            flaggedById: null,
          }
        : {}),
      updatedById: actor.id,
    },
  });
  await writeAudit({
    actor,
    action: verified ? "grant.verify" : "grant.unverify",
    entityType: "GrantOpportunity",
    entityId: grant.id,
    summary: `${verified ? "Verified" : "Removed verification from"} “${grant.title}”.`,
  });
  return grant;
}

export async function setGrantArchived(
  actor: Actor,
  grantId: string,
  archived: boolean,
) {
  await requireCapability(actor, "grants.manage");
  const existing = await prisma.grantOpportunity.findUnique({
    where: { id: grantId },
  });
  if (!existing) throw new NotFoundError("That grant listing was not found.");
  const grant = await prisma.grantOpportunity.update({
    where: { id: grantId },
    data: {
      status: archived ? "ARCHIVED" : "OPEN",
      archivedAt: archived ? new Date() : null,
      updatedById: actor.id,
    },
  });
  await writeAudit({
    actor,
    action: archived ? "grant.archive" : "grant.restore",
    entityType: "GrantOpportunity",
    entityId: grant.id,
    summary: `${archived ? "Archived" : "Restored"} “${grant.title}”.`,
  });
  return grant;
}

export async function flagGrant(
  actor: Actor,
  grantId: string,
  note: string,
) {
  await requireCapability(actor, "grants.manage");
  if (note.trim().length < 5) {
    throw new ValidationError("Describe what needs to be checked.");
  }
  const grant = await prisma.grantOpportunity.update({
    where: { id: grantId },
    data: {
      needsReview: true,
      reviewNote: note.trim(),
      flaggedAt: new Date(),
      flaggedById: actor.id,
      updatedById: actor.id,
    },
  });
  await writeAudit({
    actor,
    action: "grant.flag",
    entityType: "GrantOpportunity",
    entityId: grant.id,
    summary: `Flagged “${grant.title}” for review: ${note.trim()}`,
  });
  return grant;
}

export async function clearGrantFlag(actor: Actor, grantId: string) {
  await requireCapability(actor, "grants.manage");
  const existing = await prisma.grantOpportunity.findUnique({
    where: { id: grantId },
  });
  if (!existing) throw new NotFoundError("That grant listing was not found.");
  const grant = await prisma.grantOpportunity.update({
    where: { id: grantId },
    data: {
      needsReview: false,
      reviewNote: null,
      flaggedAt: null,
      flaggedById: null,
      updatedById: actor.id,
    },
  });
  await writeAudit({
    actor,
    action: "grant.clear_flag",
    entityType: "GrantOpportunity",
    entityId: grant.id,
    summary: `Cleared the review flag on “${grant.title}”.`,
  });
  return grant;
}
