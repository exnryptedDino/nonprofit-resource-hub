import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Newsletter subscription",
  description:
    "Confirm or manage a Nonprofit Resource Hub newsletter subscription. Every signup uses double opt-in and every message includes an unsubscribe link.",
  path: "/newsletter",
  noindex: true,
});

const messages: Record<string, string> = {
  confirmed: "Your subscription is confirmed. You are on the list.",
  unsubscribed: "Your subscription has been removed. You will not receive the newsletter.",
  invalid:
    "That confirmation link is invalid or has expired. Request a new one from the signup form.",
};

export default async function NewsletterPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const status = typeof params.status === "string" ? params.status : "";
  const message = messages[status];

  return (
    <>
      <PageHero
        eyebrow="Newsletter"
        title="A practical briefing for nonprofit leaders"
        description="The newsletter is planned as a periodic summary of new guides, tools, funding resources, and compliance reminders. Nothing is sent unless you confirm your address first."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Newsletter" },
        ]}
      />

      <section className="py-12 sm:py-16">
        <Container className="max-w-3xl">
          {message ? (
            <div
              role="status"
              className={
                status === "invalid"
                  ? "rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-relaxed text-amber-900"
                  : "rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm leading-relaxed text-green-900"
              }
            >
              <p className="font-semibold">{message}</p>
              {status === "invalid" ? (
                <p className="mt-1">
                  Return to any page and use the newsletter signup in the footer to request a fresh
                  confirmation link.
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="mt-6 space-y-6 rounded-2xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
            <div className="flex gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-green-700" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold text-navy-950">What you are signing up for</h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-600">
                  A planned email briefing from {site.name}. Subscription is optional and separate
                  from creating an account. We use double opt-in: a confirmation message is sent
                  first, and the address is not treated as subscribed until the link is opened.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-green-700" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold text-navy-950">Control and retention</h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-600">
                  Every newsletter includes an unsubscribe link. You can also use the link in the
                  confirmation message at any time. Pending and confirmed subscriptions are retained
                  until you unsubscribe or ask us to delete the address. See the{" "}
                  <Link href="/privacy" className="font-semibold text-green-800 underline">
                    privacy policy
                  </Link>{" "}
                  for the full notice.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-700" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold text-navy-950">Campaign delivery</h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-600">
                  The list and consent records are ready. Sending a newsletter campaign still
                  requires an approved email provider, a verified sending domain, and a reviewed
                  template. No campaign is sent automatically.
                </p>
              </div>
            </div>
            <Button href="/" variant="secondary">
              Return to the Resource Hub
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
