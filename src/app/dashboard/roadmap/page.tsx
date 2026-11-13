import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Info, Map } from "lucide-react";
import { SubmitButton } from "@/components/admin/action-form";
import {
  DashboardNotice,
  DashboardPageHeader,
  DashboardPanel,
  ProgressBar,
} from "@/components/dashboard/dashboard-ui";
import { Button } from "@/components/ui/button";
import { ACCOUNT_ROADMAP_STEPS } from "@/lib/account/roadmap";
import { saveRoadmapAction } from "@/server/actions/account";
import { getRoadmapForAccount } from "@/server/account";
import { requireAccount } from "@/server/auth";

export const metadata: Metadata = { title: "Startup roadmap" };

const groups = ["Foundation", "Governance", "Money", "Operations"] as const;

export default async function RoadmapPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const account = await requireAccount();
  const params = await searchParams;
  const roadmap = await getRoadmapForAccount(account.id);

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Startup roadmap"
        title="Track the steps you are actually taking"
        description="Mark completed steps and keep private notes. Your completion percentage is calculated from the saved checkboxes below."
        actions={
          <>
            <Button href="/tools/startup-roadmap" variant="outline" size="sm">
              Build a customized checklist
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
            <Button href="/dashboard" variant="ghost" size="sm">
              Back to overview
            </Button>
          </>
        }
      />

      <DashboardNotice
        error={params.error}
        success={params.saved ? "Roadmap progress saved." : undefined}
      />

      <div className="mb-6 rounded-xl border border-ink-200 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
              <Map className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-navy-900">
                {roadmap.progress.completed} of {roadmap.progress.total} steps complete
              </p>
              <p className="text-xs text-ink-600">
                Based on your saved account progress, not the browser-only tool.
              </p>
            </div>
          </div>
          <div className="min-w-[220px] flex-1 sm:max-w-xs">
            <ProgressBar value={roadmap.progress.percent} label="Overall completion" />
          </div>
        </div>
      </div>

      <div className="mb-6 flex gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-sm leading-relaxed text-ink-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
        <p>
          This is a planning checklist, not a legal or tax compliance determination.
          Requirements differ by state and by activities. Confirm filing, tax,
          solicitation, and employment rules with the relevant agency or a qualified
          professional. Notes are private to your account.
        </p>
      </div>

      <form action={saveRoadmapAction} className="space-y-6">
        {groups.map((group) => {
          const steps = ACCOUNT_ROADMAP_STEPS.filter((step) => step.group === group);
          return (
            <DashboardPanel
              key={group}
              title={group}
              description={
                group === "Foundation"
                  ? "Mission, structure, board, and formation records."
                  : group === "Governance"
                    ? "How the board makes and records decisions."
                    : group === "Money"
                      ? "Tax identity, banking, budget, and exemption planning."
                      : "Solicitation review and the recurring compliance calendar."
              }
            >
              <ul className="space-y-3">
                {steps.map((step) => (
                  <li key={step.key} className="rounded-lg border border-ink-200 p-4">
                    <div className="flex items-start gap-3">
                      <input
                        id={`completed-${step.key}`}
                        name={`completed-${step.key}`}
                        type="checkbox"
                        defaultChecked={roadmap.steps.find((entry) => entry.key === step.key)?.completed}
                        className="mt-1 h-4 w-4 shrink-0 rounded border-ink-300 text-green-700 focus:ring-green-700"
                      />
                      <div className="min-w-0 flex-1">
                        <label
                          htmlFor={`completed-${step.key}`}
                          className="text-sm font-semibold text-navy-900"
                        >
                          {step.title}
                        </label>
                        <p className="mt-1 text-xs leading-relaxed text-ink-600">
                          {step.description}
                        </p>
                        <label
                          htmlFor={`notes-${step.key}`}
                          className="mt-3 block text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-600"
                        >
                          Private notes
                        </label>
                        <textarea
                          id={`notes-${step.key}`}
                          name={`notes-${step.key}`}
                          rows={2}
                          maxLength={1000}
                          defaultValue={roadmap.steps.find((entry) => entry.key === step.key)?.notes ?? ""}
                          className="mt-1 w-full rounded-lg border border-ink-300 bg-white px-3 py-2 text-sm leading-relaxed text-ink-900 shadow-sm outline-none placeholder:text-ink-600/55 focus:border-green-700 focus:ring-2 focus:ring-green-700/15"
                          placeholder="What you completed, who owns the next step, or a document location."
                        />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </DashboardPanel>
          );
        })}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-200 bg-white p-4 shadow-card">
          <p className="text-xs text-ink-600">
            {roadmap.progress.percent}% complete. Save to update your dashboard.
          </p>
          <SubmitButton pendingLabel="Saving progress…">Save roadmap progress</SubmitButton>
        </div>
      </form>

      <div className="mt-6 flex flex-wrap gap-3 text-xs">
        <Link href="/library/category/starting-a-nonprofit" className="font-semibold text-green-800 hover:underline">
          Read the startup knowledge-center guides
        </Link>
        <Link href="/library/downloads?category=startup-documents" className="font-semibold text-green-800 hover:underline">
          Open startup document templates
        </Link>
      </div>

      <p className="mt-6 text-[11px] text-ink-600">
        Account roadmap saved for {account.email}.
      </p>
    </div>
  );
}
