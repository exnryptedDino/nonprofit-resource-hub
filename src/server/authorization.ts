import "server-only";
import type { AdminRole, UserStatus } from "@prisma/client";
import { can, type Capability } from "@/lib/permissions";
import { ForbiddenError } from "@/server/errors";

export type Actor = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  status: UserStatus;
};

export async function requireCapability(
  actor: Actor,
  capability: Capability,
): Promise<void> {
  if (!can(actor.role, capability)) {
    throw new ForbiddenError();
  }
}

export function canAccessContent(
  actor: Actor,
  content: { authorId: string },
): boolean {
  return can(actor.role, "content.edit.any") || content.authorId === actor.id;
}
