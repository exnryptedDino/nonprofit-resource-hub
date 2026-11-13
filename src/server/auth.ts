import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAdminRole } from "@/lib/permissions";
import type { Actor } from "@/server/authorization";

export type { Actor } from "@/server/authorization";

export type CurrentAccount = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  accountType: "STAFF" | "PUBLIC";
  memberRole:
    | "INDIVIDUAL"
    | "FOUNDER"
    | "ORG_ADMIN"
    | "ORG_STAFF"
    | "BOARD_MEMBER"
    | "VOLUNTEER";
  role: Actor["role"];
  status: "ACTIVE" | "SUSPENDED";
  communityDisplayName: string | null;
  communityBio: string | null;
  communityProfileVisible: boolean;
};

/**
 * Returns an active signed-in account of either kind. Public dashboard access
 * uses this function; every service still re-checks ownership and membership.
 */
export const getCurrentSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

export const getCurrentAccount = cache(async (): Promise<CurrentAccount | null> => {
  const session = await getCurrentSession();
  if (!session?.user) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      accountType: true,
      memberRole: true,
      role: true,
      status: true,
      communityDisplayName: true,
      communityBio: true,
      communityProfileVisible: true,
    },
  });

  if (!user || user.status !== "ACTIVE") return null;
  return user;
});

/**
 * Returns the signed-in user only when the account is active, is explicitly a
 * staff account, and holds an administrative role. Public accounts never pass
 * this boundary even if their internal default CMS role is CONTRIBUTOR.
 */
export const getCurrentUser = cache(async (): Promise<Actor | null> => {
  const account = await getCurrentAccount();
  if (!account || account.accountType !== "STAFF" || !isAdminRole(account.role)) {
    return null;
  }
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    status: account.status,
  };
});

export async function requireAccount(): Promise<CurrentAccount> {
  const account = await getCurrentAccount();
  if (!account) redirect("/sign-in?next=/dashboard");
  return account;
}

export async function requireAdmin(): Promise<Actor> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in?next=/admin");
  return user;
}
