"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { DASHBOARD_NAV } from "@/lib/dashboard-navigation";

export function DashboardNav({
  tone = "dark",
}: {
  tone?: "dark" | "light";
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Dashboard"
      className={tone === "light" ? "flex gap-1" : "space-y-1"}
    >
      {DASHBOARD_NAV.map((item) => {
        const Icon = item.icon;
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
              tone === "light" && "shrink-0",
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
        );
      })}
    </nav>
  );
}
