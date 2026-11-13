import Link from "next/link";
import type { ReactNode } from "react";
import { AdminMobileNav } from "@/components/admin/admin-mobile-nav";
import { AdminNav } from "@/components/admin/admin-nav";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { ROLE_LABELS, type Role } from "@/lib/permissions";

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: Role };
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-surface-50">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-navy-900"
      >
        Skip to content
      </a>

      <div className="lg:flex">
        <aside className="hidden border-r border-navy-800 bg-navy-950 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[264px] lg:shrink-0 lg:flex-col">
          <div className="px-5 pb-5 pt-6">
            <Link href="/admin" className="block rounded-lg focus-visible:outline-white">
              <span className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white/10 ring-1 ring-inset ring-white/20">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                    <circle cx="12" cy="12" r="7.5" fill="none" stroke="white" strokeWidth="1.6" />
                    <circle cx="12" cy="12" r="2.75" fill="#3d8562" />
                    <path d="M12 4.5v2.6M12 16.9v2.6M4.5 12h2.6M16.9 12h2.6" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </span>
                <span className="text-[13px] font-semibold leading-[1.15] tracking-tight text-white">
                  Nonprofit
                  <br />
                  <span className="text-navy-100">Resource Hub</span>
                </span>
              </span>
            </Link>
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-green-200">
              Content administration
            </p>
          </div>

          <div className="flex-1 overflow-y-auto px-3 pb-4">
            <AdminNav role={user.role} />
          </div>

          <div className="border-t border-white/10 p-4">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-navy-100/70">{user.email}</p>
            <p className="mt-1 text-[11px] font-medium text-green-200">
              {ROLE_LABELS[user.role]}
            </p>
            <div className="mt-2">
              <SignOutButton compact />
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-navy-800 bg-navy-950 px-4 py-3 text-white lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <Link href="/admin" className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 ring-1 ring-inset ring-white/20">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                    <circle cx="12" cy="12" r="7.5" fill="none" stroke="white" strokeWidth="1.6" />
                    <circle cx="12" cy="12" r="2.75" fill="#3d8562" />
                  </svg>
                </span>
                <span className="text-sm font-semibold">Admin</span>
              </Link>
              <AdminMobileNav role={user.role} />
            </div>
          </header>

          <main id="admin-main" className="px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
            <div className="mx-auto max-w-6xl">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
