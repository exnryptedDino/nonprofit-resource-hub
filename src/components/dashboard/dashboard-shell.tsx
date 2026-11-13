import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { MEMBER_ROLE_LABELS, type MemberRoleValue } from "@/lib/account/constants";
import { Container } from "@/components/ui/container";

export function DashboardShell({
  account,
  children,
}: {
  account: {
    name: string;
    email: string;
    memberRole: MemberRoleValue;
    accountType: "STAFF" | "PUBLIC";
  };
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-surface-50">
      <a
        href="#dashboard-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-navy-900"
      >
        Skip to dashboard content
      </a>

      <div className="lg:flex">
        <aside className="hidden border-r border-navy-800 bg-navy-950 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[256px] lg:shrink-0 lg:flex-col">
          <div className="px-5 pb-5 pt-6">
            <Link href="/dashboard" className="block rounded-lg">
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
              Personal dashboard
            </p>
          </div>

          <div className="flex-1 overflow-y-auto px-3 pb-4">
            <DashboardNav />
          </div>

          <div className="border-t border-white/10 p-4">
            <p className="truncate text-sm font-semibold text-white">{account.name}</p>
            <p className="truncate text-xs text-navy-100/70">{account.email}</p>
            <p className="mt-1 text-[11px] font-medium text-green-200">
              {MEMBER_ROLE_LABELS[account.memberRole]}
            </p>
            {account.accountType === "STAFF" ? (
              <Link
                href="/admin"
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-navy-100 hover:text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Staff administration
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            ) : null}
            <div className="mt-2">
              <SignOutButton compact />
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-navy-800 bg-navy-950 px-4 py-3 text-white lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <Link href="/dashboard" className="text-sm font-semibold">
                My dashboard
              </Link>
              <div className="flex items-center gap-3">
                {account.accountType === "STAFF" ? (
                  <Link href="/admin" className="text-xs font-semibold text-navy-100">
                    Admin
                  </Link>
                ) : null}
                <SignOutButton compact />
              </div>
            </div>
            <div className="mt-3 overflow-x-auto pb-1">
              <div className="flex min-w-max gap-1">
                <DashboardNav tone="light" />
              </div>
            </div>
          </header>

          <main id="dashboard-main" className="px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
            <Container className="max-w-6xl px-0 sm:px-0 lg:px-0">
              {children}
            </Container>
          </main>
        </div>
      </div>
    </div>
  );
}

