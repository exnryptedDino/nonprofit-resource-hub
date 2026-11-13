import "server-only";
import { randomUUID } from "node:crypto";
import type { AdminRole, Prisma, UserStatus } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";
import type { z } from "zod";
import type { userInputSchema } from "@/lib/cms-schemas";
import { prisma } from "@/lib/prisma";
import type { Actor } from "@/server/authorization";
import { requireCapability } from "@/server/authorization";
import { writeAudit } from "@/server/audit";
import { sendTransactionalEmail } from "@/server/email";
import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/server/errors";

export async function listUsers(actor: Actor, q?: string) {
  await requireCapability(actor, "users.manage");
  const search = q?.trim();
  return prisma.user.findMany({
    where: {
      accountType: "STAFF",
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { email: { contains: search } },
            ],
          }
        : {}),
    },
    orderBy: [{ role: "asc" }, { name: "asc" }],
    take: 200,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      _count: { select: { content: true } },
    },
  });
}

async function getTarget(actor: Actor, id: string) {
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target || target.accountType !== "STAFF") throw new NotFoundError("User not found.");
  if (target.role === "SUPER_ADMIN" && actor.role !== "SUPER_ADMIN") {
    throw new ForbiddenError("Only a Super Administrator can manage another Super Administrator.");
  }
  return target;
}

async function assertAnotherSuperAdminExists(excludeId: string) {
  const remaining = await prisma.user.count({
    where: { role: "SUPER_ADMIN", status: "ACTIVE", id: { not: excludeId } },
  });
  if (remaining === 0) {
    throw new ValidationError("At least one active Super Administrator must remain.");
  }
}

export async function createUser(
  actor: Actor,
  input: z.infer<typeof userInputSchema>,
) {
  await requireCapability(actor, "users.manage");
  if (input.role === "SUPER_ADMIN" && actor.role !== "SUPER_ADMIN") {
    throw new ForbiddenError("Only a Super Administrator can create another Super Administrator.");
  }

  const email = input.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ValidationError("An account with that email already exists.");
  }

  const userId = randomUUID();
  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      id: userId,
      name: input.name.trim(),
      email,
      emailVerified: true,
      role: input.role,
      status: "ACTIVE",
      accountType: "STAFF",
      accounts: {
        create: {
          id: randomUUID(),
          accountId: userId,
          providerId: "credential",
          password: passwordHash,
        },
      },
    },
  });

  await writeAudit({
    actor,
    action: "user.create",
    entityType: "User",
    entityId: user.id,
    summary: `Created ${input.role.toLowerCase()} account for ${user.email}.`,
  });

  return user;
}

export async function updateUserRole(
  actor: Actor,
  id: string,
  role: AdminRole,
) {
  await requireCapability(actor, "users.manage");
  if (id === actor.id) {
    throw new ValidationError("You cannot change your own role.");
  }
  if (role === "SUPER_ADMIN" && actor.role !== "SUPER_ADMIN") {
    throw new ForbiddenError("Only a Super Administrator can assign that role.");
  }

  const target = await getTarget(actor, id);
  if (target.role === "SUPER_ADMIN" && role !== "SUPER_ADMIN") {
    await assertAnotherSuperAdminExists(target.id);
  }

  await prisma.user.update({ where: { id }, data: { role } });
  await writeAudit({
    actor,
    action: "user.role.update",
    entityType: "User",
    entityId: id,
    summary: `Changed role for ${target.email}: ${target.role} → ${role}.`,
  });
}

export async function updateUserStatus(
  actor: Actor,
  id: string,
  status: UserStatus,
) {
  await requireCapability(actor, "users.manage");
  if (id === actor.id) {
    throw new ValidationError("You cannot suspend your own account.");
  }
  const target = await getTarget(actor, id);
  if (status === "SUSPENDED" && target.role === "SUPER_ADMIN") {
    await assertAnotherSuperAdminExists(target.id);
  }

  await prisma.$transaction([
    prisma.user.update({ where: { id }, data: { status } }),
    prisma.session.deleteMany({ where: { userId: id } }),
  ]);

  await writeAudit({
    actor,
    action: status === "SUSPENDED" ? "user.suspend" : "user.activate",
    entityType: "User",
    entityId: id,
    summary: `${status === "SUSPENDED" ? "Suspended" : "Reactivated"} ${target.email}.`,
  });

  try {
    await sendTransactionalEmail({
      to: target.email,
      subject:
        status === "SUSPENDED"
          ? "Your Nonprofit Resource Hub staff account was suspended"
          : "Your Nonprofit Resource Hub staff account was reactivated",
      text: [
        `Hello ${target.name || "there"},`,
        "",
        status === "SUSPENDED"
          ? "An administrator suspended your staff account. Existing sessions have been signed out. Contact the site administrator if you believe this was a mistake."
          : "An administrator reactivated your staff account. You can sign in again.",
        "",
        "Nonprofit Resource Hub",
      ].join("\n"),
    });
  } catch {
    // Account status changes remain valid if email delivery is unavailable.
  }
}

export type ManagedUser = Prisma.UserGetPayload<{
  select: {
    id: true;
    name: true;
    email: true;
    role: true;
    status: true;
    createdAt: true;
  };
}>;
