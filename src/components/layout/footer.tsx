import Link from "next/link";
import { Mail } from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import { categories } from "@/content/categories";
import { site } from "@/lib/site";
import { subscribeNewsletterAction } from "@/server/actions/newsletter";

const exploreLinks = [
  "starting-a-nonprofit",
  "governance-and-leadership",
  "legal-and-compliance",
  "daily-operations",
  "finance-and-accounting",
];

const fundLinks = [
  "grants-and-funding",
  "fundraising-and-outreach",
  "programs-and-community-impact",
  "growth-and-expansion",
  "volunteers-and-staffing",
  "technology-and-it",
];

const platformLinks = [
  { href: "/directory", label: "Nonprofit Directory" },
  { href: "/community", label: "Community" },
  { href: "/community/guidelines", label: "Community Guidelines" },
  { href: "/resources", label: "Resource Library" },
  { href: "/library", label: "Published Library" },
  { href: "/library/downloads", label: "Document & Template Library" },
  { href: "/funding", label: "Grant & Funding Center" },
  { href: "/compliance", label: "Compliance Center" },
  { href: "/state-resources", label: "State Resource Center" },
  { href: "/tools", label: "Interactive Tools" },
  { href: "/glossary", label: "Nonprofit Glossary" },
  { href: "/learning-center", label: "Learning Center" },
  { href: "/search", label: "Search" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

const legalLinks = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/cookies", label: "Cookie settings" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/sign-in", label: "Sign in" },
  { href: "/register", label: "Register" },
];

export function Footer() {
  return (
    <footer className="bg-navy-950 text-navy-100">
      <Container className="py-14 sm:py-16">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-6 sm:p-7 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-xl">
            <h2 className="text-base font-semibold text-white">The Resource Hub newsletter</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-navy-100">
              Practical guidance for nonprofit leaders, planned as a periodic briefing. Signup is
              optional and uses double opt-in. You can unsubscribe from any message.
            </p>
          </div>
          <div className="mt-4 w-full max-w-md lg:mt-0">
            <ActionForm action={subscribeNewsletterAction} submitLabel="Subscribe" className="space-y-2">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address for the newsletter
              </label>
              <input
                id="newsletter-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@organization.org"
                className="h-10 w-full rounded-lg border border-white/20 bg-white px-3 text-sm text-ink-900 outline-none placeholder:text-ink-600/60 focus:border-green-300 focus:ring-2 focus:ring-green-200/30"
              />
              <div className="hidden" aria-hidden="true">
                <label htmlFor="newsletter-website">Website</label>
                <input id="newsletter-website" name="website" tabIndex={-1} autoComplete="off" />
              </div>
              <label className="flex items-start gap-2 text-[11px] leading-relaxed text-navy-100">
                <input type="checkbox" name="consent" required className="mt-0.5 h-3.5 w-3.5" />
                <span>
                  I agree to receive the newsletter and have read the{" "}
                  <Link href="/privacy" className="underline underline-offset-2">
                    privacy policy
                  </Link>
                  .
                </span>
              </label>
            </ActionForm>
          </div>
        </div>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo tone="light" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-navy-100">{site.shortDescription}</p>
            <a
              href={`mailto:${site.email}`}
              className="mt-5 inline-flex items-center gap-2 rounded-md text-sm text-white underline-offset-4 hover:underline"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {site.email}
            </a>
            <p className="mt-5 max-w-sm text-xs leading-relaxed text-navy-100/80">
              Social channels are launching soon. We will link them here when they are live.
            </p>
          </div>

          <FooterColumn title="Explore">
            {exploreLinks.map((slug) => {
              const category = categories.find((item) => item.slug === slug);
              if (!category) return null;
              return (
                <FooterLink key={slug} href={`/resources/${slug}`}>
                  {category.navLabel}
                </FooterLink>
              );
            })}
          </FooterColumn>

          <FooterColumn title="Fund and grow">
            {fundLinks.map((slug) => {
              const category = categories.find((item) => item.slug === slug);
              if (!category) return null;
              return (
                <FooterLink key={slug} href={`/resources/${slug}`}>
                  {category.navLabel}
                </FooterLink>
              );
            })}
          </FooterColumn>

          <div className="space-y-8">
            <FooterColumn title="Platform">
              {platformLinks.map((link) => (
                <FooterLink key={link.href} href={link.href}>
                  {link.label}
                </FooterLink>
              ))}
            </FooterColumn>
            <FooterColumn title="Legal">
              {legalLinks.map((link) => (
                <FooterLink key={link.href} href={link.href}>
                  {link.label}
                </FooterLink>
              ))}
            </FooterColumn>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-8">
          <p className="max-w-4xl text-xs leading-relaxed text-navy-100/75">{site.disclaimer}</p>
          <div className="mt-5 flex flex-col gap-3 text-xs text-navy-100/70 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
            <p>Built as a public knowledge center for the nonprofit sector.</p>
          </div>
        </div>
      </Container>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white">{title}</h3>
      <ul className="mt-3.5 space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="rounded-sm text-sm text-navy-100 transition-colors hover:text-white hover:underline hover:underline-offset-4"
      >
        {children}
      </Link>
    </li>
  );
}
