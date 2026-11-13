import "server-only";
import type { ReportStatus, UserStatus } from "@prisma/client";
import { MEMBER_ROLES } from "@/lib/account/constants";
import { prisma } from "@/lib/prisma";
import { requireCapability } from "@/server/authorization";
import type { Actor } from "@/server/authorization";
import { writeAudit } from "@/server/audit";
import { sendTransactionalEmail } from "@/server/email";
import { NotFoundError, ValidationError } from "@/server/errors";

export async function listPublicAccounts(
  actor: Actor,
  options: { q?: string; status?: string; role?: string } = {},
) {
  await requireCapability(actor, "users.manage");
  const search = options.q?.trim();
  const status =
    options.status === "ACTIVE" || options.status === "SUSPENDED"
      ? options.status
      : undefined;
  const role = (MEMBER_ROLES as readonly string[]).includes(options.role ?? "")
    ? (options.role as (typeof MEMBER_ROLES)[number])
    : undefined;

  return prisma.user.findMany({
    where: {
      accountType: "PUBLIC",
      ...(status ? { status } : {}),
      ...(role ? { memberRole: role } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { email: { contains: search } },
            ],
          }
        : {}),
    },
    orderBy: [{ createdAt: "desc" }],
    take: 200,
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      memberRole: true,
      status: true,
      createdAt: true,
      organizationMembers: {
        select: {
          role: true,
          organization: { select: { id: true, name: true } },
        },
      },
      _count: {
        select: {
          reportsSubmitted: true,
          reportsReceived: { where: { status: "OPEN" } },
        },
      },
    },
  });
}

async function getPublicAccountTarget(actor: Actor, id: string) {
  await requireCapability(actor, "users.manage");
  const target = await prisma.user.findFirst({
    where: { id, accountType: "PUBLIC" },
    include: {
      organizationMembers: {
        where: { role: "OWNER" },
        select: {
          organization: {
            select: {
              name: true,
              _count: { select: { members: { where: { role: "OWNER" } } } },
            },
          },
        },
      },
    },
  });
  if (!target) throw new NotFoundError("Public account not found.");
  return target;
}

export async function updatePublicAccountStatus(
  actor: Actor,
  id: string,
  status: UserStatus,
) {
  const target = await getPublicAccountTarget(actor, id);
  if (status === "SUSPENDED") {
    const soleOwned = target.organizationMembers.find(
      (membership) => membership.organization._count.members <= 1,
    );
    if (soleOwned) {
      throw new ValidationError(
        `This account is the only owner of ${soleOwned.organization.name}. Transfer ownership before suspending it.`,
      );
    }
  }

  await prisma.$transaction([
    prisma.user.update({ where: { id }, data: { status } }),
    prisma.session.deleteMany({ where: { userId: id } }),
  ]);
  await writeAudit({
    actor,
    action: status === "SUSPENDED" ? "public_user.suspend" : "public_user.activate",
    entityType: "User",
    entityId: id,
    summary: `${status === "SUSPENDED" ? "Suspended" : "Reactivated"} public account ${target.email}.`,
  });

  try {
    await sendTransactionalEmail({
      to: target.email,
      subject:
        status === "SUSPENDED"
          ? "Your Nonprofit Resource Hub account was suspended"
          : "Your Nonprofit Resource Hub account was reactivated",
      text: [
        `Hello ${target.name || "there"},`,
        "",
        status === "SUSPENDED"
          ? "A site administrator suspended your public account. Existing sessions have been signed out. Contact support if you believe this was a mistake."
          : "A site administrator reactivated your public account. You can sign in again.",
        "",
        "Nonprofit Resource Hub",
      ].join("\n"),
    });
  } catch {
    // Account status changes remain valid if email delivery is unavailable.
  }
}

export async function listAccountReports(
  actor: Actor,
  options: { status?: string } = {},
) {
  await requireCapability(actor, "users.manage");
  const status =
    options.status === "OPEN" ||
    options.status === "REVIEWED" ||
    options.status === "DISMISSED"
      ? options.status
      : undefined;
  return prisma.accountReport.findMany({
    where: status ? { status } : undefined,
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 200,
    include: {
      reporter: { select: { id: true, name: true, email: true } },
      subjectUser: {
        select: {
          id: true,
          name: true,
          email: true,
          status: true,
          accountType: true,
        },
      },
      reviewedBy: { select: { name: true } },
    },
  });
}

export async function reviewAccountReport(
  actor: Actor,
  id: string,
  status: ReportStatus,
  resolutionNote: string,
) {
  await requireCapability(actor, "users.manage");
  const report = await prisma.accountReport.findUnique({ where: { id } });
  if (!report) throw new NotFoundError("Report not found.");
  const note = resolutionNote.trim();
  if (status !== "OPEN" && note.length < 5) {
    throw new ValidationError("Add a short resolution note before closing a report.");
  }
  if (note.length > 2000) {
    throw new ValidationError("Keep the resolution note under 2,000 characters.");
  }

  await prisma.accountReport.update({
    where: { id },
    data: {
      status,
      reviewedById: status === "OPEN" ? null : actor.id,
      reviewedAt: status === "OPEN" ? null : new Date(),
      resolutionNote: status === "OPEN" ? null : note,
    },
  });
  await writeAudit({
    actor,
    action: "account.report.review",
    entityType: "AccountReport",
    entityId: id,
    summary:
      status === "OPEN"
        ? "Reopened an account report."
        : `Marked an account report ${status.toLowerCase()}.`,
  });
}

export async function getPublicAccountAdminSummary(actor: Actor) {
  await requireCapability(actor, "users.manage");
  const [publicAccounts, suspended, openReports] = await Promise.all([
    prisma.user.count({ where: { accountType: "PUBLIC" } }),
    prisma.user.count({ where: { accountType: "PUBLIC", status: "SUSPENDED" } }),
    prisma.accountReport.count({ where: { status: "OPEN" } }),
  ]);
  return { publicAccounts, suspended, openReports };
}
