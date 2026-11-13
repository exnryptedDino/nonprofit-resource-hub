import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How Nonprofit Resource Hub handles account data, contact messages, newsletter consent, essential cookies, optional first-party analytics, retention, and your choices.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        description="What this website collects, why, how long it is kept, and how to change your choices. This policy describes the current public site and account features."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
      />

      <section className="py-12 sm:py-16">
        <Container className="max-w-3xl">
          <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-ink-700">
              <span className="font-semibold text-ink-900">Draft pending legal review.</span> This
              policy describes the site as it exists today. It is not a representation that a
              particular privacy law applies or that the site is certified compliant. The operating
              entity and jurisdiction will be confirmed before public launch.
            </p>
          </div>

          <p className="mt-6 text-sm text-ink-600">
            <span className="font-semibold text-ink-900">Effective date:</span> November 12, 2026
          </p>

          <div className="prose-hub mt-8">
            <h2>1. Scope</h2>
            <p>
              This policy applies to the public website and account features operated as {site.name}.
              It does not apply to third-party websites we link to, which have their own policies.
            </p>

            <h2>2. Information we collect</h2>
            <p>
              <strong>Account information.</strong> If you create an account, we collect your name,
              email address, password credential (stored as a hash by our authentication system),
              verification status, profile role, and the content and preferences you choose to save.
              Organizations you create may contain private records such as an EIN, mission, budget
              range, tasks, resources, and compliance entries. Those records are visible only to
              authorized members of that organization.
            </p>
            <p>
              <strong>Information you send us.</strong> The contact form stores your name, email
              address, subject, message, and submission time. Email sent to our support address
              contains the information you choose to include.
            </p>
            <p>
              <strong>Newsletter information.</strong> If you sign up, we store your email address,
              consent status, confirmation time, and unsubscribe state. The newsletter is optional
              and separate from creating an account. Signup uses double opt-in.
            </p>
            <p>
              <strong>Technical information.</strong> Our hosting and network infrastructure may
              record standard request data such as IP address, browser type, device information, the
              page requested, and the time of the request for security, reliability, and diagnosing
              problems. Application analytics does not copy those fields into its event table.
            </p>
            <p>
              <strong>Optional analytics.</strong> If you allow analytics, we record aggregate page
              views, search terms, document downloads, account registrations, and tool views. The
              analytics event table contains no IP address, user agent, referrer, account ID, or
              advertising identifier. An opaque random cookie identifier is stored as a one-way hash
              so returning visits can be counted. We do not use third-party advertising or cross-site
              tracking scripts.
            </p>

            <h2>3. Cookies and choices</h2>
            <p>
              Essential cookies keep you signed in and remember your privacy choice. Optional
              analytics is off until you allow it. You can change or withdraw that choice at any time
              on the <Link href="/cookies">cookies and analytics page</Link>. Declining does not
              affect sign-in, saved resources, the community, or any other feature.
            </p>
            <p>
              We do not sell personal information or use it for behavioral advertising. We do not
              use session replay, advertising pixels, or third-party audience profiling.
            </p>

            <h2>4. How we use information</h2>
            <ul>
              <li>To create and secure accounts and enforce organization membership boundaries.</li>
              <li>To provide saved resources, tasks, reminders, learning records, and directories.</li>
              <li>To respond to questions, corrections, and resource suggestions.</li>
              <li>To send verification, password-reset, invitation, and important account notices.</li>
              <li>To send a newsletter only after confirmation and until you unsubscribe.</li>
              <li>To operate, secure, and troubleshoot the website.</li>
              <li>To understand, in aggregate, which resources and searches are useful.</li>
              <li>To comply with legal obligations and enforce our terms.</li>
            </ul>

            <h2>5. Sharing and service providers</h2>
            <p>
              We do not sell personal information. We may share information with service providers
              that host the site, operate the database or file storage, or deliver email, under
              contracts that limit their use of it. We may disclose information when required by law
              or to protect rights and safety. Analytics is first-party; it is not sent to an
              advertising network.
            </p>

            <h2>6. Retention</h2>
            <p>
              Account records are kept while the account is active and for a reasonable period after
              closure for security, backup, and legal needs. Contact inquiries are kept for up to 24
              months unless a longer period is needed to resolve a matter. Newsletter records are
              kept until you unsubscribe or ask us to delete the address. Optional analytics events
              are retained for up to 12 months. Hosting logs are retained for a limited period
              consistent with security and operational needs.
            </p>

            <h2>7. Security</h2>
            <p>
              We use reasonable technical and organizational measures to protect information,
              including server-side authorization, hashed passwords, encrypted transport in
              production, and access controls. No method of transmission or storage is completely
              secure, and email is not a confidential channel. Please do not send sensitive personal,
              financial, or legal information.
            </p>

            <h2>8. Your choices and rights</h2>
            <p>
              You may request access to, correction of, or deletion of personal information we hold
              about you, subject to legal retention obligations. You can update account profile
              information in the dashboard, change analytics consent on the cookie page, unsubscribe
              from the newsletter using any message link, and revoke account sessions from account
              settings. Contact{" "}
              <a href={`mailto:${site.email}`}>{site.email}</a> for a request. Depending on where you
              live, you may have additional rights under applicable privacy law; we will respond as
              required.
            </p>

            <h2>9. Children</h2>
            <p>
              The site is intended for adults operating or advising organizations. It is not directed
              to children, and we do not knowingly collect personal information from children.
            </p>

            <h2>10. Changes</h2>
            <p>
              We will update this policy when the site&apos;s data practices change. The effective
              date at the top will change when the policy is revised. Material changes will be
              communicated through the site before they take effect.
            </p>

            <h2>11. Contact</h2>
            <p>
              Questions about this policy can be sent to{" "}
              <a href={`mailto:${site.email}`}>{site.email}</a> or through the{" "}
              <Link href="/contact">contact form</Link>.
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
