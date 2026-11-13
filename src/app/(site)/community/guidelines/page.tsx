import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { COMMUNITY_GUIDELINES, COMMUNITY_LIMITS } from "@/lib/community/constants";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Community guidelines",
  description:
    "The rules for the nonprofit community, how reporting and moderation work, and the privacy and anti-abuse limits enforced by the platform.",
  path: "/community/guidelines",
});

export default function CommunityGuidelinesPage() {
  return (
    <>
      <PageHero
        eyebrow="Community"
        title="Community guidelines"
        description="A practical, moderated space depends on clear rules. These apply to discussions, replies, resource links, and public community profiles."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Community", href: "/community" },
          { label: "Guidelines" },
        ]}
      />

      <section className="py-10 sm:py-14">
        <Container className="max-w-4xl">
          <div className="space-y-4">
            {COMMUNITY_GUIDELINES.map((guideline, index) => (
              <section
                key={guideline.title}
                className="rounded-xl border border-ink-200 bg-white p-6 shadow-card"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-50 text-xs font-bold text-green-800 ring-1 ring-inset ring-green-100">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2 className="text-base font-semibold text-navy-950">{guideline.title}</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{guideline.body}</p>
                  </div>
                </div>
              </section>
            ))}
          </div>

          <section className="mt-6 rounded-xl border border-green-200 bg-green-50/60 p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-green-900">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              Reporting and moderation
            </h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-700">
              <li>
                Any signed-in member can report a discussion or reply. Reports are reviewed by
                community moderators and recorded in the moderation history.
              </li>
              <li>
                Moderators can remove or restore content, dismiss or close reports, and suspend
                a public account that repeatedly breaks these guidelines. Staff accounts are
                managed separately.
              </li>
              <li>
                Removal does not delete the underlying moderation record. Reports never grant
                the reporter control over the author&apos;s account.
              </li>
              <li>
                Posting is rate-limited ({COMMUNITY_LIMITS.postsPerTenMinutes} posts or replies
                per ten minutes), and reports are limited to {COMMUNITY_LIMITS.reportsPerHour} per
                hour. Repeated or copied posts are rejected.
              </li>
            </ul>
          </section>

          <p className="mt-6 text-sm text-ink-600">
            Read more about{" "}
            <Link href="/community" className="font-semibold text-green-800 hover:underline">
              the community
            </Link>{" "}
            or return to the{" "}
            <Link href="/directory" className="font-semibold text-green-800 hover:underline">
              nonprofit directory
            </Link>
            .
          </p>
        </Container>
      </section>
    </>
  );
}
