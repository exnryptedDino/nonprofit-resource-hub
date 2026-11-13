import type { LucideIcon } from "lucide-react";
import {
  Award,
  Bell,
  Bookmark,
  Building2,
  Calculator,
  CalendarCheck2,
  CheckSquare,
  FileText,
  GraduationCap,
  Globe2,
  LayoutDashboard,
  Map,
  MessagesSquare,
  Settings,
} from "lucide-react";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
};

export const DASHBOARD_NAV: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "My organization", href: "/dashboard/organization", icon: Building2 },
  { label: "Public directory profile", href: "/dashboard/directory", icon: Globe2 },
  { label: "Community activity", href: "/dashboard/community", icon: MessagesSquare },
  { label: "Startup roadmap", href: "/dashboard/roadmap", icon: Map },
  { label: "My tasks", href: "/dashboard/tasks", icon: CheckSquare },
  { label: "Saved articles", href: "/dashboard/saved-articles", icon: Bookmark },
  { label: "Saved documents", href: "/dashboard/saved-documents", icon: FileText },
  { label: "Grants & funding", href: "/dashboard/grants", icon: Award },
  { label: "My calculators", href: "/dashboard/calculators", icon: Calculator },
  { label: "Compliance calendar", href: "/dashboard/compliance", icon: CalendarCheck2 },
  { label: "Compliance reminders", href: "/dashboard/reminders", icon: Bell },
  { label: "Learning center", href: "/dashboard/learning", icon: GraduationCap },
  { label: "Account settings", href: "/dashboard/settings", icon: Settings },
];
