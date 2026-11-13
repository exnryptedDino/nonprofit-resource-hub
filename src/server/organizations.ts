import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type {
  AnnualBudgetRange,
  OrganizationRole,
  OrganizationSize,
  OrganizationType,
  TaxExemptStatus,
} from "@prisma/client";
import type { z } from "zod";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { maskEin } from "@/lib/account/constants";
import {
  organizationCan,
  organizationRoleRank,
  type OrganizationCapability,
} from "@/lib/organization-permissions";
import type {
  invitationSchema,
  organizationProfileSchema,
  organizationResourceSchema,
  taskSchema,
} from "@/lib/account/schemas";
import { writeAudit } from "@/server/audit";
import { requireActiveAccount } from "@/server/account";
import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/server/errors";
import { emailDeliveryConfigured, sendTransactionalEmail } from "@/server/email";
import { enforceAccountWriteLimit } from "@/server/rate-limit";

function appUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.BETTER_AUTH_URL ??
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

async function uniqueOrganizationSlug(name: string): Promise<string> {
  const base = slugify(name);
  let candidate = base;
  let suffix = 2;
  for (;;) {
    const existing = await prisma.organization.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
    candidate = `${base.slice(0, 90)}-${suffix++}`;
  }
}

async function membershipFor(accountId: string, organizationId: string) {
  await requireActiveAccount(accountId);
  const membership = await prisma.organizationMember.findUnique({
    where: {
      organizationId_userId: { organizationId, userId: accountId },
    },
    include: {
      organization: true,
    },
  });
  if (!membership) {
    // A generic 404 avoids confirming that another tenant's organization exists.
    throw new NotFoundError("Organization not found.");
  }
  return membership;
}

async function authorizeOrganization(
  accountId: string,
  organizationId: string,
  capability: OrganizationCapability,
) {
  const membership = await membershipFor(accountId, organizationId);
  if (!organizationCan(membership.role, capability)) {
    throw new ForbiddenError("Your organization role does not allow that action.");
  }
  return membership;
}

export async function requireOrganizationAccess(
  accountId: string,
  organizationId: string,
  capability: OrganizationCapability,
) {
  return authorizeOrganization(accountId, organizationId, capability);
}

export async function listOrganizationChoices(accountId: string) {
  await requireActiveAccount(accountId);
  const memberships = await prisma.organizationMember.findMany({
    where: { userId: accountId },
    include: { organization: { select: { id: true, name: true, slug: true } } },
  });
  return memberships.sort(
    (a, b) => organizationRoleRank(b.role) - organizationRoleRank(a.role),
  );
}

export async function createOrganization(
  accountId: string,
  input: z.infer<typeof organizationProfileSchema>,
) {
  const account = await requireActiveAccount(accountId);
  await enforceAccountWriteLimit(accountId, "organization-create", {
    limit: 10,
    windowSeconds: 60 * 60,
  });
  const organization = await prisma.$transaction(async (tx) => {
    const org = await tx.organization.create({
      data: {
        name: input.name.trim(),
        slug: await uniqueOrganizationSlug(input.name),
        ein: input.ein,
        website: input.website,
        mission: input.mission ?? "",
        state: input.state,
        city: input.city,
        type: input.type as OrganizationType,
        taxExemptStatus: input.taxExemptStatus as TaxExemptStatus,
        incorporationDate: input.incorporationDate,
        size: input.size as OrganizationSize | null,
        annualBudgetRange: input.annualBudgetRange as AnnualBudgetRange | null,
        employeeCount: input.employeeCount,
        volunteerCount: input.volunteerCount,
        createdById: accountId,
      },
    });
    await tx.organizationMember.create({
      data: { organizationId: org.id, userId: accountId, role: "OWNER" },
    });
    return org;
  });

  await writeAudit({
    actor: account,
    action: "organization.create",
    entityType: "Organization",
    entityId: organization.id,
    summary: `Created organization “${organization.name}” and became its owner.`,
  });
  return organization;
}

export async function updateOrganization(
  accountId: string,
  organizationId: string,
  input: z.infer<typeof organizationProfileSchema>,
) {
  const membership = await authorizeOrganization(
    accountId,
    organizationId,
    "organization.edit",
  );
  const account = await requireActiveAccount(accountId);

  const updated = await prisma.organization.update({
    where: { id: organizationId },
    data: {
      name: input.name.trim(),
      ein: input.ein,
      website: input.website,
      mission: input.mission ?? "",
      state: input.state,
      city: input.city,
      type: input.type as OrganizationType,
      taxExemptStatus: input.taxExemptStatus as TaxExemptStatus,
      incorporationDate: input.incorporationDate,
      size: input.size as OrganizationSize | null,
      annualBudgetRange: input.annualBudgetRange as AnnualBudgetRange | null,
      employeeCount: input.employeeCount,
      volunteerCount: input.volunteerCount,
    },
  });

  await writeAudit({
    actor: account,
    action: "organization.update",
    entityType: "Organization",
    entityId: organizationId,
    summary: `Updated organization profile for “${updated.name}” as ${membership.role.toLowerCase()}.`,
  });
  return updated;
}

function profileCompleteness(org: {
  name: string;
  ein: string | null;
  website: string | null;
  mission: string;
  state: string;
  city: string | null;
  type: string;
  taxExemptStatus: string;
  incorporationDate: Date | null;
  size: string | null;
  annualBudgetRange: string | null;
  employeeCount: number | null;
  volunteerCount: number | null;
}): number {
  const checks = [
    org.name,
    org.ein,
    org.website,
    org.mission,
    org.state,
    org.city,
    org.type,
    org.taxExemptStatus !== "UNKNOWN",
    org.incorporationDate,
    org.size,
    org.annualBudgetRange,
    org.employeeCount !== null,
    org.volunteerCount !== null,
  ];
  const complete = checks.filter(Boolean).length;
  return Math.round((complete / checks.length) * 100);
}

export async function getOrganizationWorkspace(
  accountId: string,
  requestedOrganizationId?: string,
) {
  const memberships = await listOrganizationChoices(accountId);
  if (memberships.length === 0) return null;

  let membership = memberships[0];
  if (requestedOrganizationId) {
    const match = memberships.find(
      (entry) => entry.organization.id === requestedOrganizationId,
    );
    if (!match) throw new NotFoundError("Organization not found.");
    membership = match;
  }

  const organizationId = membership.organization.id;
  const [organization, members, invitations, tasks, resources] = await Promise.all([
    prisma.organization.findUniqueOrThrow({ where: { id: organizationId } }),
    prisma.organizationMember.findMany({
      where: { organizationId },
      orderBy: [{ joinedAt: "asc" }],
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            memberRole: true,
            emailVerified: true,
          },
        },
      },
    }),
    prisma.organizationInvitation.findMany({
      where: { organizationId, acceptedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        role: true,
        expiresAt: true,
        createdAt: true,
      },
    }),
    prisma.task.findMany({
      where: { organizationId },
      orderBy: [{ completedAt: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        createdBy: { select: { id: true, name: true } },
      },
    }),
    prisma.organizationResource.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: { select: { id: true, name: true } },
        download: {
          select: { id: true, title: true, slug: true, status: true },
        },
      },
    }),
  ]);

  const completedTasks = tasks.filter((task) => task.completedAt).length;
  const publicOrganization = {
    ...organization,
    ein: organizationCan(membership.role, "organization.edit")
      ? organization.ein
      : null,
    displayEin: maskEin(organization.ein),
  };

  return {
    membership,
    memberships,
    organization: publicOrganization,
    members,
    invitations: organizationCan(membership.role, "organization.members.invite")
      ? invitations
      : [],
    tasks,
    resources,
    can: {
      edit: organizationCan(membership.role, "organization.edit"),
      manageMembers: organizationCan(
        membership.role,
        "organization.members.manage",
      ),
      inviteMembers: organizationCan(
        membership.role,
        "organization.members.invite",
      ),
      manageTasks: organizationCan(membership.role, "organization.tasks.manage"),
      createTasks: organizationCan(membership.role, "organization.tasks.create"),
      shareResources: organizationCan(
        membership.role,
        "organization.resources.share",
      ),
      manageResources: organizationCan(
        membership.role,
        "organization.resources.manage",
      ),
      manageCompliance: organizationCan(
        membership.role,
        "organization.compliance.manage",
      ),
    },
    progress: {
      profile: profileCompleteness(organization),
      tasks: {
        completed: completedTasks,
        total: tasks.length,
        percent: tasks.length === 0 ? 0 : Math.round((completedTasks / tasks.length) * 100),
      },
      members: members.length,
      resources: resources.length,
    },
  };
}

export async function createOrganizationInvitation(
  accountId: string,
  organizationId: string,
  input: z.infer<typeof invitationSchema>,
) {
  const membership = await authorizeOrganization(
    accountId,
    organizationId,
    "organization.members.invite",
  );
  const account = await requireActiveAccount(accountId);
  await enforceAccountWriteLimit(accountId, "organization-invite", {
    limit: 20,
    windowSeconds: 60 * 60,
  });
  const email = input.email.toLowerCase();

  const existingMember = await prisma.organizationMember.findFirst({
    where: {
      organizationId,
      user: { email },
    },
    select: { id: true },
  });
  if (existingMember) {
    throw new ValidationError("That person is already a member of this organization.");
  }

  const pending = await prisma.organizationInvitation.findFirst({
    where: {
      organizationId,
      email,
      acceptedAt: null,
      expiresAt: { gt: new Date() },
    },
    select: { id: true },
  });
  if (pending) {
    throw new ValidationError("An active invitation already exists for that email.");
  }

  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const invitation = await prisma.organizationInvitation.create({
    data: {
      organizationId,
      email,
      role: input.role as OrganizationRole,
      tokenHash,
      expiresAt,
      invitedById: accountId,
    },
  });

  const inviteUrl = `${appUrl()}/invite/${token}`;
  let delivered = false;
  const invitationEmail = [
    `You have been invited to join ${membership.organization.name} on Nonprofit Resource Hub.`,
    "",
    `Invitation email: ${email}`,
    `Organization role: ${input.role}`,
    `Expires: ${expiresAt.toISOString().slice(0, 10)}`,
    "",
    "Accept the invitation:",
    inviteUrl,
    "",
    "Sign in or create an account using this same email address. If you were not expecting this invitation, ignore it.",
  ].join("\n");

  try {
    await sendTransactionalEmail({
      to: email,
      subject: `Invitation to ${membership.organization.name}`,
      text: invitationEmail,
    });
    delivered = emailDeliveryConfigured();
  } catch {
    // The hashed invitation remains valid. The owner can share the one-time link.
  }

  await writeAudit({
    actor: account,
    action: "organization.invitation.create",
    entityType: "OrganizationInvitation",
    entityId: invitation.id,
    summary: `Invited ${email} as ${input.role.toLowerCase()} to “${membership.organization.name}”.`,
  });

  return {
    invitation,
    inviteUrl,
    delivered,
  };
}

export async function cancelOrganizationInvitation(
  accountId: string,
  organizationId: string,
  invitationId: string,
) {
  const membership = await authorizeOrganization(
    accountId,
    organizationId,
    "organization.members.invite",
  );
  const account = await requireActiveAccount(accountId);
  const invitation = await prisma.organizationInvitation.findFirst({
    where: { id: invitationId, organizationId, acceptedAt: null },
  });
  if (!invitation) throw new NotFoundError("Invitation not found.");
  await prisma.organizationInvitation.delete({ where: { id: invitation.id } });
  await writeAudit({
    actor: account,
    action: "organization.invitation.cancel",
    entityType: "OrganizationInvitation",
    entityId: invitation.id,
    summary: `Cancelled the invitation for ${invitation.email} to “${membership.organization.name}”.`,
  });
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function getInvitationByToken(token: string) {
  if (!token || token.length > 200) {
    throw new NotFoundError("Invitation not found.");
  }
  const invitation = await prisma.organizationInvitation.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      organization: { select: { id: true, name: true, state: true, slug: true } },
      invitedBy: { select: { name: true } },
    },
  });
  if (!invitation) throw new NotFoundError("Invitation not found.");
  return {
    ...invitation,
    expired: invitation.expiresAt < new Date(),
    accepted: Boolean(invitation.acceptedAt),
  };
}

export async function acceptOrganizationInvitation(accountId: string, token: string) {
  const account = await requireActiveAccount(accountId);
  const tokenHash = hashToken(token);
  const invitation = await prisma.organizationInvitation.findUnique({
    where: { tokenHash },
    include: { organization: { select: { id: true, name: true } } },
  });
  if (!invitation) throw new NotFoundError("Invitation not found.");
  if (invitation.acceptedAt) {
    throw new ValidationError("This invitation has already been used.");
  }
  if (invitation.expiresAt < new Date()) {
    throw new ValidationError("This invitation has expired. Ask an owner for a new one.");
  }
  if (invitation.email.toLowerCase() !== account.email.toLowerCase()) {
    throw new ForbiddenError(
      `This invitation was issued to ${invitation.email}. Sign in with that email address.`,
    );
  }

  const existing = await prisma.organizationMember.findUnique({
    where: {
      organizationId_userId: {
        organizationId: invitation.organizationId,
        userId: accountId,
      },
    },
    select: { id: true },
  });
  if (existing) {
    throw new ValidationError("You are already a member of this organization.");
  }

  await prisma.$transaction([
    prisma.organizationMember.create({
      data: {
        organizationId: invitation.organizationId,
        userId: accountId,
        role: invitation.role,
      },
    }),
    prisma.organizationInvitation.update({
      where: { id: invitation.id },
      data: { acceptedAt: new Date(), acceptedById: accountId },
    }),
  ]);

  await writeAudit({
    actor: account,
    action: "organization.invitation.accept",
    entityType: "OrganizationMember",
    entityId: accountId,
    summary: `Accepted an invitation to “${invitation.organization.name}” as ${invitation.role.toLowerCase()}.`,
  });

  return invitation.organization;
}

export async function updateOrganizationMemberRole(
  accountId: string,
  organizationId: string,
  memberId: string,
  role: OrganizationRole,
) {
  const membership = await authorizeOrganization(
    accountId,
    organizationId,
    "organization.members.manage",
  );
  const account = await requireActiveAccount(accountId);
  if (membership.role !== "OWNER") {
    throw new ForbiddenError("Only an organization owner can change member roles.");
  }

  const target = await prisma.organizationMember.findFirst({
    where: { id: memberId, organizationId },
    include: { user: { select: { email: true, name: true } } },
  });
  if (!target) throw new NotFoundError("Member not found.");

  if (target.role === "OWNER" && role !== "OWNER") {
    const owners = await prisma.organizationMember.count({
      where: { organizationId, role: "OWNER" },
    });
    if (owners <= 1) {
      throw new ValidationError("An organization must keep at least one owner.");
    }
  }

  await prisma.organizationMember.update({
    where: { id: target.id },
    data: { role },
  });
  await writeAudit({
    actor: account,
    action: "organization.member.role.update",
    entityType: "OrganizationMember",
    entityId: target.id,
    summary: `Changed ${target.user.email} from ${target.role.toLowerCase()} to ${role.toLowerCase()}.`,
  });
}

export async function removeOrganizationMember(
  accountId: string,
  organizationId: string,
  memberId: string,
) {
  const membership = await authorizeOrganization(
    accountId,
    organizationId,
    "organization.members.manage",
  );
  const account = await requireActiveAccount(accountId);
  if (membership.role !== "OWNER") {
    throw new ForbiddenError("Only an organization owner can remove members.");
  }

  const target = await prisma.organizationMember.findFirst({
    where: { id: memberId, organizationId },
    include: { user: { select: { email: true } } },
  });
  if (!target) throw new NotFoundError("Member not found.");

  if (target.role === "OWNER") {
    const owners = await prisma.organizationMember.count({
      where: { organizationId, role: "OWNER" },
    });
    if (owners <= 1) {
      throw new ValidationError("An organization must keep at least one owner.");
    }
  }

  await prisma.organizationMember.delete({ where: { id: target.id } });
  await writeAudit({
    actor: account,
    action: "organization.member.remove",
    entityType: "OrganizationMember",
    entityId: target.id,
    summary: `Removed ${target.user.email} from the organization.`,
  });
}

export async function createOrganizationTask(
  accountId: string,
  organizationId: string,
  input: z.infer<typeof taskSchema>,
) {
  await authorizeOrganization(accountId, organizationId, "organization.tasks.create");
  const account = await requireActiveAccount(accountId);
  await enforceAccountWriteLimit(accountId, "organization-task-create", {
    limit: 60,
    windowSeconds: 60 * 60,
  });
  const assigneeId = input.assigneeId || accountId;

  const assignee = await prisma.organizationMember.findUnique({
    where: {
      organizationId_userId: { organizationId, userId: assigneeId },
    },
    select: { id: true, user: { select: { name: true } } },
  });
  if (!assignee) {
    throw new ValidationError("Choose a task assignee who belongs to this organization.");
  }

  const task = await prisma.task.create({
    data: {
      organizationId,
      title: input.title.trim(),
      notes: input.notes ?? "",
      dueDate: input.dueDate,
      assigneeId,
      createdById: accountId,
    },
  });
  await writeAudit({
    actor: account,
    action: "organization.task.create",
    entityType: "Task",
    entityId: task.id,
    summary: `Created shared task “${task.title}” for ${assignee.user.name}.`,
  });
  return task;
}

export async function deleteOrganizationTask(
  accountId: string,
  organizationId: string,
  taskId: string,
) {
  const membership = await membershipFor(accountId, organizationId);
  const task = await prisma.task.findFirst({
    where: { id: taskId, organizationId },
  });
  if (!task) throw new NotFoundError("Task not found.");
  const canManage = organizationCan(membership.role, "organization.tasks.manage");
  if (!canManage && task.createdById !== accountId) {
    throw new ForbiddenError("Your organization role cannot delete this task.");
  }
  await prisma.task.delete({ where: { id: task.id } });
  await writeAudit({
    actor: await requireActiveAccount(accountId),
    action: "organization.task.delete",
    entityType: "Task",
    entityId: task.id,
    summary: `Deleted shared task “${task.title}”.`,
  });
}

export async function createOrganizationResource(
  accountId: string,
  organizationId: string,
  input: z.infer<typeof organizationResourceSchema>,
) {
  await authorizeOrganization(
    accountId,
    organizationId,
    "organization.resources.share",
  );
  const account = await requireActiveAccount(accountId);
  await enforceAccountWriteLimit(accountId, "organization-resource-create", {
    limit: 60,
    windowSeconds: 60 * 60,
  });

  if (input.kind === "DOCUMENT") {
    const download = input.downloadId
      ? await prisma.downloadAsset.findFirst({
          where: {
            id: input.downloadId,
            status: "PUBLISHED",
            publishedAt: { lte: new Date() },
            kind: "TEMPLATE",
          },
          select: { id: true },
        })
      : null;
    if (!download) {
      throw new ValidationError("Choose a published document to share.");
    }
    const duplicate = await prisma.organizationResource.findFirst({
      where: { organizationId, downloadId: download.id },
      select: { id: true },
    });
    if (duplicate) {
      throw new ValidationError("That document is already shared with the organization.");
    }
  }

  const resource = await prisma.organizationResource.create({
    data: {
      organizationId,
      kind: input.kind as never,
      title: input.title.trim(),
      url: input.kind === "LINK" ? input.url || null : null,
      downloadId: input.kind === "DOCUMENT" ? input.downloadId || null : null,
      notes: input.notes?.trim() || "",
      createdById: accountId,
    },
  });
  await writeAudit({
    actor: account,
    action: "organization.resource.create",
    entityType: "OrganizationResource",
    entityId: resource.id,
    summary: `Shared ${input.kind === "DOCUMENT" ? "a document" : "a resource link"} with the organization.`,
  });
  return resource;
}

export async function deleteOrganizationResource(
  accountId: string,
  organizationId: string,
  resourceId: string,
) {
  const membership = await membershipFor(accountId, organizationId);
  const resource = await prisma.organizationResource.findFirst({
    where: { id: resourceId, organizationId },
  });
  if (!resource) throw new NotFoundError("Resource not found.");
  const canManage = organizationCan(
    membership.role,
    "organization.resources.manage",
  );
  if (!canManage && resource.createdById !== accountId) {
    throw new ForbiddenError("Your organization role cannot remove this resource.");
  }
  await prisma.organizationResource.delete({ where: { id: resource.id } });
  await writeAudit({
    actor: await requireActiveAccount(accountId),
    action: "organization.resource.delete",
    entityType: "OrganizationResource",
    entityId: resource.id,
    summary: `Removed shared resource “${resource.title}” from the organization.`,
  });
}

export async function listShareableDocuments() {
  return prisma.downloadAsset.findMany({
    where: {
      kind: "TEMPLATE",
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
      categoryId: { not: null },
    },
    orderBy: { title: "asc" },
    select: { id: true, title: true, slug: true },
  });
}

