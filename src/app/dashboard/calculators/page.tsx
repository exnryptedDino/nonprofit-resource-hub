import type { Metadata } from "next";
import Link from "next/link";
import { Calculator, Pin, PinOff } from "lucide-react";
import {
  DashboardEmpty,
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/dashboard/dashboard-ui";
import { ToolIcon } from "@/components/tools/tool-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TOOLS } from "@/lib/tools/catalog";
import { toggleCalculatorAction } from "@/server/actions/account";
import { listSavedCalculators } from "@/server/account";
import { requireAccount } from "@/server/auth";

export const metadata: Metadata = { title: "My calculators" };

export default async function CalculatorsPage() {
  const account = await requireAccount();
  const saved = await listSavedCalculators(account.id);
  const savedSlugs = new Set(saved.map((row) => row.toolSlug));

  return (
    <div>
      <DashboardPageHeader
        eyebrow="My calculators"
        title="Your pinned planning tools"
        description="Pin the tools you return to. Pinning saves only the tool choice — the numbers you enter stay in your browser and are never stored."
        actions={
          <Button href="/tools" variant="outline" size="sm">
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
            Browse all tools
          </Button>
        }
      />

      {saved.length === 0 ? (
        <DashboardEmpty
          title="No pinned calculators"
          description="Open any calculator or planner and choose “Pin to dashboard” to keep it here."
          action={<Button href="/tools">Explore the tools</Button>}
        />
      ) : (
        <DashboardPanel
          title={`${saved.length} pinned tool${saved.length === 1 ? "" : "s"}`}
          description="Pinned tools are private to your account."
        >
          <ul className="divide-y divide-ink-100">
            {saved.map((row) => (
              <li key={row.toolSlug} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
                  <ToolIcon name={row.tool.icon} />
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/tools/${row.tool.slug}`}
                    className="text-sm font-semibold text-navy-900 hover:text-green-800 hover:underline"
                  >
                    {row.tool.title}
                  </Link>
                  <p className="mt-1 text-sm leading-relaxed text-ink-600">{row.tool.description}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge>{row.tool.output}</Badge>
                    <Badge variant="green">
                      <Pin className="h-3 w-3" aria-hidden="true" />
                      Pinned
                    </Badge>
                  </div>
                </div>
                <form action={toggleCalculatorAction}>
                  <input type="hidden" name="toolSlug" value={row.toolSlug} />
                  <input type="hidden" name="returnTo" value="/dashboard/calculators" />
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-ink-700 hover:border-red-300 hover:text-red-700"
                  >
                    <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Unpin
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </DashboardPanel>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.filter((tool) => !savedSlugs.has(tool.slug)).slice(0, 6).map((tool) => (
          <div key={tool.slug} className="rounded-lg border border-ink-200 bg-white p-4">
            <p className="text-sm font-semibold text-navy-900">{tool.shortTitle}</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-600">{tool.output}</p>
            <Link
              href={`/tools/${tool.slug}`}
              className="mt-2 inline-flex text-xs font-semibold text-green-800 hover:underline"
            >
              Open tool
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
