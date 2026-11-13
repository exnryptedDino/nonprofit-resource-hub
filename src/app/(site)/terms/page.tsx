import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service",
  description:
    "The terms that apply to using Nonprofit Resource Hub, including accounts, user content, the informational nature of the content, and acceptable use.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Terms of Service"
        description="The rules that apply to using this website and its content. Please read them before relying on anything you find here."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Terms of Service" }]}
      />

      <section className="py-12 sm:py-16">
        <Container className="max-w-3xl">
          <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-ink-700">
              <span className="font-semibold text-ink-900">Draft pending legal review.</span> The
              operating entity and governing jurisdiction are being finalized. Those details will be
              added before public launch, along with review by counsel.
            </p>
          </div>

          <p className="mt-6 text-sm text-ink-600">
            <span className="font-semibold text-ink-900">Effective date:</span> November 12, 2026
          </p>

          <div className="prose-hub mt-8">
            <h2>1. Acceptance</h2>
            <p>
              By using {site.name}, you agree to these terms. If you do not agree, do not use the
              site.
            </p>

            <h2>2. What this site is</h2>
            <p>
              The site publishes general educational information about starting and operating
              nonprofit organizations, and provides optional accounts, organization workspaces,
              tools, a document library, a moderated community, and a learning center.
            </p>

            <h2>3. Not professional advice</h2>
            <p>
              Nothing on this site is legal, tax, accounting, financial, or other professional advice,
              and using the site does not create a professional or fiduciary relationship.
              Requirements vary by jurisdiction and change over time. Confirm current requirements
              with the relevant agency and a qualified professional before acting.
            </p>

            <h2>4. Accounts and organization workspaces</h2>
            <p>
              You are responsible for the accuracy of information you provide, for keeping your
              credentials confidential, and for activity under your account. Organization access is
              membership-based. Do not attempt to access another organization&apos;s records or use
              an account you are not authorized to use.
            </p>
            <p>
              We may suspend or terminate access for abuse, security risk, or violation of these
              terms. Paid services are not offered at this time; no payment information is collected.
            </p>

            <h2>5. Tools and downloads</h2>
            <p>
              Calculators and generators produce estimates based on the inputs you provide. They are
              educational aids, not audited financial statements or official filings. Downloadable
              templates are original educational documents, not official IRS or government forms.
              Have qualified counsel or an accountant review a document before adopting or signing
              it.
            </p>

            <h2>6. User content and community</h2>
            <p>
              You retain responsibility for content you submit. By posting public content, you grant
              us a limited license to display, moderate, and retain it as needed to operate the
              community. Do not post confidential information, another person&apos;s private data,
              malicious code, or content that violates law or the{" "}
              <Link href="/community/guidelines">community guidelines</Link>. We may remove content
              and suspend accounts to protect the community.
            </p>

            <h2>7. Newsletter</h2>
            <p>
              Newsletter signup is optional and uses double opt-in. You can unsubscribe using the
              link in any newsletter or confirmation message. Creating an account does not enroll you
              in the newsletter.
            </p>

            <h2>8. Acceptable use</h2>
            <p>You agree not to:</p>
            <ul>
              <li>Use the site in violation of applicable law.</li>
              <li>Attempt to gain unauthorized access to systems, accounts, or data.</li>
              <li>Interfere with the site&apos;s operation, including through automated scraping that degrades service.</li>
              <li>Misrepresent the source of content or use it to mislead others.</li>
              <li>Upload or transmit malicious code.</li>
              <li>Use the site to send spam or harvest personal information.</li>
            </ul>

            <h2>9. Intellectual property</h2>
            <p>
              The site&apos;s original text, design, and organization are owned by {site.name} and its
              licensors. You may read, link to, and share pages for noncommercial educational
              purposes. Do not republish substantial portions as your own or remove attribution.
            </p>

            <h2>10. Disclaimers and limitation</h2>
            <p>
              The site is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. To
              the extent permitted by law, we disclaim warranties of merchantability, fitness for a
              particular purpose, and non-infringement, and we are not liable for indirect,
              incidental, or consequential damages arising from use of the site. Some jurisdictions
              do not allow certain limitations, so parts of this section may not apply to you.
            </p>

            <h2>11. Changes and termination</h2>
            <p>
              We may update these terms and will post the revised effective date. Continued use after
              a change means you accept the revised terms. You may stop using the site at any time.
              Provisions that by their nature should survive termination will survive.
            </p>

            <h2>12. Contact</h2>
            <p>
              Questions about these terms can be sent to{" "}
              <a href={`mailto:${site.email}`}>{site.email}</a> or through the{" "}
              <Link href="/contact">contact form</Link>.
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
