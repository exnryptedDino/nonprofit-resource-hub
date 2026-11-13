import { Badge } from "@/components/ui/badge";
import { CONTENT_STATUS_LABELS, type ContentStatusValue } from "@/lib/cms-schemas";
import type { Role } from "@/lib/permissions";
import { ROLE_LABELS } from "@/lib/permissions";

const STATUS_VARIANT: Record<
  ContentStatusValue,
  "green" | "neutral" | "warning" | "navy"
> = {
  PUBLISHED: "green",
  DRAFT: "neutral",
  IN_REVIEW: "warning",
  APPROVED: "navy",
  ARCHIVED: "neutral",
};

export function StatusBadge({
  status,
  scheduledFor,
}: {
  status: string;
  scheduledFor?: Date | null;
}) {
  if (
    status === "APPROVED" &&
    scheduledFor &&
    scheduledFor.getTime() > Date.now()
  ) {
    return <Badge variant="navy">Scheduled</Badge>;
  }
  const known = (status in STATUS_VARIANT
    ? status
    : "DRAFT") as ContentStatusValue;
  return (
    <Badge variant={STATUS_VARIANT[known]}>
      {CONTENT_STATUS_LABELS[known]}
    </Badge>
  );
}

export function RoleBadge({ role }: { role: Role | string }) {
  const label =
    role in ROLE_LABELS ? ROLE_LABELS[role as Role] : role;
  return <Badge variant={role === "SUPER_ADMIN" ? "navy" : "neutral"}>{label}</Badge>;
}
