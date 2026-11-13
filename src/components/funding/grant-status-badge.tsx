import { Badge } from "@/components/ui/badge";
import {
  GRANT_STATUS_LABELS,
} from "@/lib/funding/constants";
import type { EffectiveGrantStatus } from "@/server/grants";

export function GrantStatusBadge({
  status,
}: {
  status: EffectiveGrantStatus;
}) {
  const variant =
    status === "OPEN"
      ? "green"
      : status === "UPCOMING"
        ? "navy"
        : status === "CLOSED"
          ? "neutral"
          : "warning";
  return <Badge variant={variant}>{GRANT_STATUS_LABELS[status]}</Badge>;
}
