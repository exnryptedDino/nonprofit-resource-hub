"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_NAV } from "@/lib/admin-navigation";
import { can, type Role } from "@/lib/permissions";
import { cn } from "@/lib/cn";

export function AdminNav({
  role,
  tone = "dark",
  onNavigate,
}: {
  role: Role;
  tone?: "dark" | "light";
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Administration" className="space-y-5">
      {ADMIN_NAV.map((group) => {
        const items = group.items.filter(
          (item) => !item.capability || can(role, item.capability),
        );
        if (items.length === 0) return null;

        return (
          <div key={group.title}>
            <p
              className={cn(
                "px-2 text-[10px] font-semibold uppercase tracking-[0.16em]",
                tone === "dark" ? "text-navy-100/70" : "text-ink-600",
              )}
            >
              {group.title}
            </p>
            <ul className="mt-1.5 space-y-0.5">
              {items.map((item) => {
                const Icon = item.icon;
                const active = item.exact
                  ? pathname === item.href
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={onNavigate}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2 py-2 text-[13px] font-medium transition-colors",
                        tone === "dark"
                          ? active
                            ? "bg-white/10 text-white"
                            : "text-navy-100/80 hover:bg-white/5 hover:text-white"
                          : active
                            ? "bg-navy-50 text-navy-900"
                            : "text-ink-700 hover:bg-ink-100 hover:text-navy-900",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
