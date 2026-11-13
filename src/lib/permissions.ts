export const ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "COMMUNITY_MODERATOR",
  "CONTENT_MANAGER",
  "EDITOR",
  "CONTRIBUTOR",
] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Administrator",
  ADMIN: "Administrator",
  COMMUNITY_MODERATOR: "Community Moderator",
  CONTENT_MANAGER: "Content Manager",
  EDITOR: "Editor",
  CONTRIBUTOR: "Contributor",
};

export const CAPABILITIES = [
  "dashboard.view",
  "content.read",
  "content.create",
  "content.edit.any",
  "content.edit.own",
  "content.review",
  "content.publish",
  "content.delete",
  "content.restore",
  "taxonomy.manage",
  "glossary.manage",
  "downloads.manage",
  "courses.manage",
  "media.read",
  "media.upload",
  "media.delete",
  "users.manage",
  "grants.manage",
  "community.moderate",
  "audit.view",
  "analytics.view",
  "outbox.view",
] as const;

export type Capability = (typeof CAPABILITIES)[number];

const ALL: Capability[] = [...CAPABILITIES];

/**
 * Server-side permission matrix. The UI hides links using the same helpers,
 * but every mutation re-checks these capabilities in the service layer.
 */
const ROLE_CAPABILITIES: Record<Role, Capability[]> = {
  SUPER_ADMIN: ALL,
  // Reset and verification links in the local outbox are equivalent to
  // account-takeover credentials, so even ordinary administrators cannot read
  // them. Only the highest-privilege role can open the outbox.
  ADMIN: ALL.filter((capability) => capability !== "outbox.view"),
  COMMUNITY_MODERATOR: [
    "dashboard.view",
    "community.moderate",
  ],
  CONTENT_MANAGER: [
    "dashboard.view",
    "content.read",
    "content.create",
    "content.edit.any",
    "content.review",
    "content.publish",
    "content.delete",
    "content.restore",
    "taxonomy.manage",
    "glossary.manage",
    "downloads.manage",
    "courses.manage",
    "media.read",
    "media.upload",
    "media.delete",
  ],
  EDITOR: [
    "dashboard.view",
    "content.read",
    "content.create",
    "content.edit.any",
    "content.review",
    "content.publish",
    "media.read",
    "media.upload",
  ],
  CONTRIBUTOR: [
    "dashboard.view",
    "content.read",
    "content.create",
    "content.edit.own",
    "media.read",
  ],
};

export function can(role: Role, capability: Capability): boolean {
  return ROLE_CAPABILITIES[role].includes(capability);
}

export function isAdminRole(role: string): role is Role {
  return (ROLES as readonly string[]).includes(role);
}

/** Statuses a role may assign through the editor. */
export function assignableStatuses(role: Role): string[] {
  const statuses = ["DRAFT", "IN_REVIEW"];
  if (can(role, "content.review")) statuses.push("APPROVED");
  if (can(role, "content.publish")) statuses.push("PUBLISHED");
  if (can(role, "content.delete")) statuses.push("ARCHIVED");
  return statuses;
}
