import {
  Activity,
  Calculator,
  CalendarDays,
  FileText,
  Gift,
  HeartHandshake,
  Landmark,
  Map,
  Users,
  Wallet,
} from "lucide-react";
import type { ToolIconName } from "@/lib/tools/catalog";
import { cn } from "@/lib/cn";

const icons = {
  map: Map,
  calculator: Calculator,
  landmark: Landmark,
  gift: Gift,
  "heart-handshake": HeartHandshake,
  users: Users,
  activity: Activity,
  calendar: CalendarDays,
  "file-text": FileText,
  wallet: Wallet,
} satisfies Record<ToolIconName, typeof Map>;

export function ToolIcon({
  name,
  className,
}: {
  name: ToolIconName;
  className?: string;
}) {
  const Icon = icons[name];
  return <Icon className={cn("h-5 w-5", className)} aria-hidden="true" />;
}
