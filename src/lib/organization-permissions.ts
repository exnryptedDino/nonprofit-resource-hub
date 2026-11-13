export const ORGANIZATION_CAPABILITIES = [
  "organization.view",
  "organization.edit",
  "organization.members.manage",
  "organization.members.invite",
  "organization.tasks.manage",
  "organization.tasks.create",
  "organization.resources.manage",
  "organization.resources.share",
  "organization.compliance.view",
  "organization.compliance.manage",
] as const;

export type OrganizationCapability = (typeof ORGANIZATION_CAPABILITIES)[number];

const VIEWER: OrganizationCapability[] = [
  "organization.view",
  "organization.compliance.view",
];

const VOLUNTEER: OrganizationCapability[] = [...VIEWER, "organization.tasks.create"];

const BOARD_MEMBER: OrganizationCapability[] = [
  ...VOLUNTEER,
  "organization.resources.share",
];

const STAFF: OrganizationCapability[] = [
  ...BOARD_MEMBER,
  "organization.tasks.manage",
  "organization.resources.manage",
  "organization.compliance.manage",
];

const ADMIN: OrganizationCapability[] = [
  ...STAFF,
  "organization.edit",
  "organization.members.invite",
];

const OWNER: OrganizationCapability[] = [
  ...ADMIN,
  "organization.members.manage",
];

const ROLE_CAPABILITIES: Record<string, OrganizationCapability[]> = {
  OWNER,
  ADMIN,
  STAFF,
  BOARD_MEMBER,
  VOLUNTEER,
  VIEWER,
};

export function organizationCan(
  role: string,
  capability: OrganizationCapability,
): boolean {
  return ROLE_CAPABILITIES[role]?.includes(capability) ?? false;
}

export function organizationRoleRank(role: string): number {
  return {
    OWNER: 6,
    ADMIN: 5,
    STAFF: 4,
    BOARD_MEMBER: 3,
    VOLUNTEER: 2,
    VIEWER: 1,
  }[role] ?? 0;
}
