import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BarChart3,
  BookMarked,
  BookOpen,
  Download,
  FileStack,
  FileText,
  Flag,
  FolderTree,
  GraduationCap,
  Image as ImageIcon,
  Landmark,
  LayoutDashboard,
  Mail,
  MapPin,
  Megaphone,
  MessageSquare,
  Tags,
  Users,
} from "lucide-react";
import type { Capability } from "@/lib/permissions";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  capability?: Capability;
  exact?: boolean;
};

export type AdminNavGroup = {
  title: string;
  items: AdminNavItem[];
};

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    title: "Overview",
    items: [
      {
        label: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
        capability: "dashboard.view",
        exact: true,
      },
      {
        label: "Analytics",
        href: "/admin/analytics",
        icon: BarChart3,
        capability: "analytics.view",
      },
    ],
  },
  {
    title: "Content",
    items: [
      {
        label: "Articles",
        href: "/admin/articles",
        icon: FileText,
        capability: "content.read",
      },
      {
        label: "Guides",
        href: "/admin/guides",
        icon: BookOpen,
        capability: "content.read",
      },
      {
        label: "Tutorials",
        href: "/admin/tutorials",
        icon: GraduationCap,
        capability: "content.read",
      },
      {
        label: "Resource pages",
        href: "/admin/resource-pages",
        icon: FileStack,
        capability: "content.read",
      },
      {
        label: "State resources",
        href: "/admin/state-resources",
        icon: MapPin,
        capability: "content.read",
      },
      {
        label: "Announcements",
        href: "/admin/announcements",
        icon: Megaphone,
        capability: "content.read",
      },
    ],
  },
  {
    title: "Library",
    items: [
      {
        label: "Glossary",
        href: "/admin/glossary",
        icon: BookMarked,
        capability: "glossary.manage",
      },
      {
        label: "Templates",
        href: "/admin/templates",
        icon: FileStack,
        capability: "downloads.manage",
      },
      {
        label: "Downloads",
        href: "/admin/downloads",
        icon: Download,
        capability: "downloads.manage",
      },
      {
        label: "Courses",
        href: "/admin/courses",
        icon: GraduationCap,
        capability: "courses.manage",
      },
      {
        label: "Learning data",
        href: "/admin/learning",
        icon: BarChart3,
        capability: "courses.manage",
      },
    ],
  },
  {
    title: "Funding",
    items: [
      {
        label: "Grant directory",
        href: "/admin/grants",
        icon: Landmark,
        capability: "grants.manage",
        exact: true,
      },
    ],
  },
  {
    title: "Community",
    items: [
      {
        label: "Moderation",
        href: "/admin/community",
        icon: MessageSquare,
        capability: "community.moderate",
      },
    ],
  },
  {
    title: "Organize",
    items: [
      {
        label: "Categories",
        href: "/admin/categories",
        icon: FolderTree,
        capability: "taxonomy.manage",
      },
      {
        label: "Tags",
        href: "/admin/tags",
        icon: Tags,
        capability: "taxonomy.manage",
      },
    ],
  },
  {
    title: "Assets and access",
    items: [
      {
        label: "Media library",
        href: "/admin/media",
        icon: ImageIcon,
        capability: "media.read",
      },
      {
        label: "Staff accounts",
        href: "/admin/users",
        icon: Users,
        capability: "users.manage",
      },
      {
        label: "Public accounts",
        href: "/admin/members",
        icon: Users,
        capability: "users.manage",
      },
      {
        label: "Account reports",
        href: "/admin/reports",
        icon: Flag,
        capability: "users.manage",
      },
      {
        label: "Contact inquiries",
        href: "/admin/contact",
        icon: Mail,
        capability: "users.manage",
      },
      {
        label: "Newsletter list",
        href: "/admin/newsletter",
        icon: Mail,
        capability: "users.manage",
      },
      {
        label: "Email outbox",
        href: "/admin/outbox",
        icon: Mail,
        capability: "outbox.view",
      },
      {
        label: "Activity log",
        href: "/admin/activity",
        icon: Activity,
        capability: "audit.view",
      },
    ],
  },
];
