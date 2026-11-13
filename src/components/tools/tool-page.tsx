import type { ReactNode } from "react";
import Link from "next/link";
import { Lightbulb, Pin, PinOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import type { ToolDefinition } from "@/lib/tools/catalog";
import { getCurrentAccount } from "@/server/auth";
import { isCalculatorSaved } from "@/server/account";
import { toggleCalculatorAction } from "@/server/actions/account";

export async function ToolPage({
  tool,
  children,
  notice,
}: {
  tool: ToolDefinition;
  children: ReactNode;
  notice?: string;
}) {
  const account = await getCurrentAccount();
  const pinned = account ? await isCalculatorSaved(account.id, tool.slug) : false;
  return (
    <>
      <PageHero
        eyebrow="Nonprofit tools"
        title={tool.title}
        description={tool.description}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Tools", href: "/tools" },
          { label: tool.shortTitle },
        ]}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button href="/tools" variant="outlineLight">
            All tools
          </Button>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 px-1 py-2 text-sm font-semibold text-white/85 hover:text-white"
          >
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            Suggest a tool
          </Link>
          <div className="flex flex-col gap-2">
            {account ? (
              <form action={toggleCalculatorAction}>
                <input type="hidden" name="toolSlug" value={tool.slug} />
                <input type="hidden" name="returnTo" value={`/tools/${tool.slug}`} />
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/35 px-3.5 text-sm font-semibold text-white hover:border-white/70 hover:bg-white/10"
                >
                  {pinned ? (
                    <PinOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Pin className="h-4 w-4" aria-hidden="true" />
                  )}
                  {pinned ? "Unpin from dashboard" : "Pin to dashboard"}
                </button>
              </form>
            ) : (
              <Link
                href={`/sign-in?next=${encodeURIComponent(`/tools/${tool.slug}`)}`}
                className="text-sm font-semibold text-white/90 underline-offset-4 hover:underline"
              >
                Sign in to pin this tool
              </Link>
            )}
            <p className="text-sm text-navy-100/80">
              Calculations run in your browser. Pinning stores the tool only, never your
              inputs or results.
            </p>
          </div>
        </div>
      </PageHero>

      <section className="py-8 sm:py-12">
        <Container className="max-w-6xl">
          {notice ? (
            <div
              role="status"
              className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-900 print:hidden"
            >
              {notice}
            </div>
          ) : null}
          <div className="print:hidden">
            <p className="text-sm leading-relaxed text-ink-600">
              This tool produces an estimate or planning draft from the values you enter. It does
              not replace legal, tax, accounting, or financial advice. Every assumption is shown
              and can be changed.
            </p>
          </div>
          <div className="mt-6">{children}</div>
        </Container>
      </section>
    </>
  );
}
