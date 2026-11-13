import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireAccount } from "@/server/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "My dashboard",
    template: "%s | My dashboard",
  },
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const account = await requireAccount();

  return (
    <DashboardShell
      account={{
        name: account.name,
        email: account.email,
        memberRole: account.memberRole,
        accountType: account.accountType,
      }}
    >
      {children}
    </DashboardShell>
  );
}
