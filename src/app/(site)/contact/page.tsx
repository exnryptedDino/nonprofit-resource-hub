import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageSquare, ShieldAlert, ShieldCheck } from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import { Field, inputClass, textareaClass } from "@/components/admin/form-fields";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { submitContactAction } from "@/server/actions/contact";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us",
  description:
    "Contact Nonprofit Resource Hub with questions, corrections, resource suggestions, or partnership inquiries.",
  path: "/contact",
});

const includeItems = [
  "The page or guide you are writing about, with its URL if you have it.",
  "What seems unclear, outdated, or incorrect.",
  "Your organization type and state, if the question depends on jurisdiction.",
  "A suggested source if you are reporting a factual correction.",
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Tell us what you need — or what we got wrong"
        description="Corrections, missing topics, and questions from people doing the work directly shape what gets built next."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
      />

      <section className="py-12 sm:py-16">
        <Container className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
          <div className="space-y-6">
            <div className="rounded-2xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl font-semibold tracking-[-0.015em] text-navy-900">
                Email is still the fastest way to reach us
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-600">
                Send questions, corrections, or resource suggestions to the address below. Please do not
                include sensitive personal, financial, or legal information.
              </p>
              <a
                href={`mailto:${site.email}?subject=Nonprofit%20Resource%20Hub%20inquiry`}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                {site.email}
              </a>

              <div className="mt-7 border-t border-ink-100 pt-6">
                <h3 className="text-sm font-semibold text-navy-900">What to include</h3>
                <ul className="mt-3 space-y-2.5">
                  {includeItems.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink-600">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-green-700"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-6">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-semibold text-ink-900">Before you write</h2>
                  <p className="mt-1 text-sm leading-relaxed text-ink-700">
                    For guidance on a specific obligation, start with the relevant guide and confirm
                    the current rule with the agency or a qualified professional. We do not review
                    individual filings or provide legal opinions.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-4">
                    <Link
                      href="/resources"
                      className="text-sm font-semibold text-green-800 underline-offset-4 hover:underline"
                    >
                      Browse the guides
                    </Link>
                    <Link
                      href="/glossary"
                      className="text-sm font-semibold text-ink-600 underline-offset-4 hover:underline"
                    >
                      Check the glossary
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy-800 ring-1 ring-inset ring-navy-100">
                  <MessageSquare className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-xl font-semibold text-navy-950">Send a message</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  The form is stored for site administrators and sends a notification to the support
                  inbox when email delivery is configured. It is rate-limited and not a confidential
                  channel.
                </p>
              </div>
            </div>

            <ActionForm
              action={submitContactAction}
              submitLabel="Send message"
              className="mt-5 space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Your name" htmlFor="contact-name" required>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    className={inputClass}
                    placeholder="Jordan Lee"
                  />
                </Field>
                <Field label="Email address" htmlFor="contact-email" required>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    className={inputClass}
                    placeholder="you@organization.org"
                  />
                </Field>
              </div>
              <Field label="Subject" htmlFor="contact-subject" required>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  minLength={3}
                  maxLength={150}
                  className={inputClass}
                  placeholder="Correction, question, or resource suggestion"
                />
              </Field>
              <Field
                label="Message"
                htmlFor="contact-message"
                required
                hint="At least 20 characters. Do not include passwords, financial account numbers, or confidential legal details."
              >
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  minLength={20}
                  maxLength={5000}
                  rows={7}
                  className={textareaClass}
                  placeholder="Tell us what you are trying to find or what needs correction."
                />
              </Field>

              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-lg border border-ink-200 bg-surface-50 p-3 text-xs leading-relaxed text-ink-600">
                <input type="checkbox" name="privacyAcknowledged" required className="mt-0.5 h-4 w-4" />
                <span>
                  I have read the{" "}
                  <Link href="/privacy" className="font-semibold text-green-800 underline">
                    privacy policy
                  </Link>{" "}
                  and understand this is not a confidential legal or tax advice channel.
                </span>
              </label>

              <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-600">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                Messages are reviewed as they arrive. We cannot provide legal, tax, or accounting
                advice about a specific organization.
              </p>
            </ActionForm>
          </div>
        </Container>
      </section>

      <section className="border-t border-ink-200 bg-surface-50 py-12 sm:py-16">
        <Container>
          <SectionHeading
            eyebrow="Corrections"
            title="Accuracy reports are treated as priority work"
            description="If a guide states something that is outdated or wrong, tell us which page and, when possible, which source contradicts it. Corrections are reviewed before the next publication."
          />
        </Container>
      </section>
    </>
  );
}
