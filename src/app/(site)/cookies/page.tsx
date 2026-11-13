import type { Metadata } from "next";
import Link from "next/link";
import { Cookie, ShieldCheck } from "lucide-react";
import { CookiePreferences } from "@/components/analytics/cookie-preferences";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Cookies and analytics",
  description:
    "How Nonprofit Resource Hub uses essential cookies and optional first-party analytics, and how to change your choice.",
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <>
      <PageHero
        eyebrow="Privacy controls"
        title="Cookies and analytics"
        description="The site uses a small number of essential cookies to sign you in and remember your privacy choice. Optional analytics is first-party and only runs after you allow it."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Cookies and analytics" }]}
      />

      <section className="py-12 sm:py-16">
        <Container className="grid max-w-5xl gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <div className="prose-hub">
            <h2>Essential cookies</h2>
            <p>
              Authentication uses a secure, HTTP-only Better Auth session cookie. It is required to
              keep you signed in and to protect account actions. The site also stores your analytics
              consent choice in a first-party cookie, and, only if you allow analytics, an opaque
              random visitor identifier used to count returning visits.
            </p>

            <h2>Optional analytics</h2>
            <p>
              With your permission, we record aggregate page views, search terms, document
              downloads, account registrations, and tool views. The analytics event table does not
              contain IP addresses, user agents, referrers, account IDs, or advertising identifiers.
              We do not use third-party advertising or cross-site tracking scripts.
            </p>
            <p>
              If you decline or ignore the banner, analytics events are not recorded. Declining does
              not affect sign-in, saved resources, the community, or any other feature.
            </p>

            <h2>Changing your choice</h2>
            <p>
              Use the control on this page at any time. You can also clear cookies in your browser,
              which removes the consent choice and the visitor identifier. The next visit will show
              the choice again.
            </p>

            <h2>More information</h2>
            <p>
              Read the{" "}
              <Link href="/privacy">privacy policy</Link> for information about account data,
              contact messages, newsletter consent, retention, and your choices. Questions can be
              sent to the contact address on the <Link href="/contact">contact page</Link>.
            </p>
          </div>

          <aside className="space-y-4">
            <CookiePreferences />
            <div className="rounded-xl border border-green-200 bg-green-50/60 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-green-900">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Consent before measurement
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink-700">
                The analytics endpoint returns no content and records nothing unless the consent
                cookie is present. Server-side download and registration events use the same check.
              </p>
            </div>
            <div className="rounded-xl border border-ink-200 bg-white p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                <Cookie className="h-4 w-4" aria-hidden="true" />
                No sale of personal information
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink-600">
                We do not sell personal information or use it for behavioral advertising.
              </p>
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}
