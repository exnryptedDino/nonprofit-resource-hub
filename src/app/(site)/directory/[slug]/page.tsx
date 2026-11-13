import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  Globe2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";
import { DirectoryLogo } from "@/components/directory/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { formatEditorialDate } from "@/lib/format";
import {
  DIRECTORY_SIZE_LABELS,
  ORGANIZATION_CATEGORY_LABELS,
  PUBLIC_TAX_STATUS_LABELS,
} from "@/lib/directory/constants";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import {
  getPublishedDirectoryProfile,
  listServiceTypes,
} from "@/server/directory";

type PageProps = { params: Promise<{ slug: string }> };

async function profileOrNull(slug: string) {
  try {
    return await getPublishedDirectoryProfile(slug);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const profile = await profileOrNull(slug);
  if (!profile) return { title: "Directory profile not found" };
  return pageMetadata({
    title: `${profile.name} — nonprofit directory`,
    description: profile.mission.slice(0, 160),
    path: `/directory/${profile.slug}`,
  });
}

export default async function DirectoryProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const profile = await profileOrNull(slug);
  if (!profile) notFound();

  const location = profile.city ? `${profile.city}, ${profile.state}` : profile.state;
  const socials = [
    { label: "Facebook", href: profile.facebookUrl },
    { label: "Instagram", href: profile.instagramUrl },
    { label: "LinkedIn", href: profile.linkedinUrl },
    { label: "X", href: profile.xUrl },
    { label: "YouTube", href: profile.youtubeUrl },
  ].filter((social): social is { label: string; href: string } => Boolean(social.href));

  return (
    <>
      <PageHero
        eyebrow="Nonprofit directory profile"
        title={profile.name}
        description={profile.mission}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Directory", href: "/directory" },
          { label: profile.name },
        ]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="light">{ORGANIZATION_CATEGORY_LABELS[profile.category]}</Badge>
          <span className="inline-flex items-center gap-1.5 text-sm text-white/85">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {location}
          </span>
          {profile.publishedAt ? (
            <span className="text-xs text-white/65">
              Published {formatEditorialDate(profile.publishedAt)}
            </span>
          ) : null}
        </div>
      </PageHero>

      <section className="py-10 sm:py-14">
        <Container>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
            <div className="space-y-6">
              <div className="rounded-xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
                <div className="flex flex-wrap items-start gap-5">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-ink-100 bg-surface-50">
                    <DirectoryLogo
                      name={profile.name}
                      slug={profile.slug}
                      logoMediaId={profile.logoMediaId}
                      size={96}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-2xl font-bold tracking-[-0.02em] text-navy-950">
                      {profile.name}
                    </h2>
                    <p className="mt-1 text-sm text-ink-600">{location}</p>
                    {profile.website ? (
                      <a
                        href={profile.website}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:underline"
                      >
                        <Globe2 className="h-4 w-4" aria-hidden="true" />
                        Visit website
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>

                <div className="mt-6 border-t border-ink-100 pt-6">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.1em] text-ink-600">
                    Mission
                  </h3>
                  <p className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-ink-700">
                    {profile.mission}
                  </p>
                </div>

                {profile.serviceTypes ? (
                  <div className="mt-6 border-t border-ink-100 pt-5">
                    <h3 className="text-sm font-semibold text-navy-900">Service types</h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {listServiceTypes(profile.serviceTypes).map((service) => (
                        <span
                          key={service}
                          className="rounded-full bg-surface-50 px-3 py-1 text-xs font-medium text-ink-700 ring-1 ring-inset ring-ink-200"
                        >
                          {service}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="rounded-xl border border-ink-200 bg-white p-6 shadow-card">
                <h2 className="text-base font-semibold text-navy-900">Contact</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {profile.publicEmail ? (
                    <a
                      href={`mailto:${profile.publicEmail}`}
                      className="flex items-center gap-2 rounded-lg border border-ink-100 bg-surface-50 px-3 py-2.5 text-sm text-ink-700 hover:border-green-600/40 hover:text-green-800"
                    >
                      <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="break-all">{profile.publicEmail}</span>
                    </a>
                  ) : null}
                  {profile.publicPhone ? (
                    <a
                      href={`tel:${profile.publicPhone.replace(/[^+\d]/g, "")}`}
                      className="flex items-center gap-2 rounded-lg border border-ink-100 bg-surface-50 px-3 py-2.5 text-sm text-ink-700 hover:border-green-600/40 hover:text-green-800"
                    >
                      <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {profile.publicPhone}
                    </a>
                  ) : null}
                </div>
                {profile.publicEmail || profile.publicPhone ? (
                  <p className="mt-3 text-xs leading-relaxed text-ink-600">
                    Contact information is published by the organization for public inquiries.
                  </p>
                ) : (
                  <p className="mt-3 text-sm text-ink-600">
                    This organization has not published public contact information.
                  </p>
                )}
                {socials.length > 0 ? (
                  <div className="mt-5 border-t border-ink-100 pt-4">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                      Social media
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-3">
                      {socials.map((social) => (
                        <a
                          key={social.label}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          className="inline-flex items-center gap-1 text-sm font-semibold text-green-800 hover:underline"
                        >
                          {social.label}
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <Button href="/directory" variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to the directory
              </Button>
            </div>

            <aside className="space-y-4">
              <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                  <ShieldCheck className="h-4 w-4 text-green-700" aria-hidden="true" />
                  Public profile details
                </h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-600">
                      Category
                    </dt>
                    <dd className="mt-0.5 text-ink-800">
                      {ORGANIZATION_CATEGORY_LABELS[profile.category]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-600">
                      Location
                    </dt>
                    <dd className="mt-0.5 text-ink-800">{location}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-600">
                      Organization size
                    </dt>
                    <dd className="mt-0.5 flex items-center gap-1.5 text-ink-800">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {profile.size
                        ? DIRECTORY_SIZE_LABELS[profile.size] ?? profile.size
                        : "Not provided"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-600">
                      Tax-exempt status
                    </dt>
                    <dd className="mt-1">
                      {profile.showTaxStatus && profile.taxStatus ? (
                        <Badge variant="green">
                          {PUBLIC_TAX_STATUS_LABELS[profile.taxStatus] ?? profile.taxStatus}
                        </Badge>
                      ) : (
                        <span className="text-xs text-ink-600">Not publicly disclosed</span>
                      )}
                    </dd>
                  </div>
                </dl>
                <p className="mt-4 border-t border-ink-100 pt-3 text-[11px] leading-relaxed text-ink-600">
                  This information is provided by the organization. The directory never
                  publishes an EIN, financial records, home addresses, or private membership
                  data.
                </p>
              </div>

              <div className="rounded-xl border border-green-200 bg-green-50/60 p-5">
                <h2 className="text-sm font-semibold text-green-900">Talk with other nonprofit people</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-700">
                  The community is a moderated space to ask questions, share resources, and
                  learn from peers without exposing private organizational data.
                </p>
                <Button href="/community" variant="secondary" size="sm" className="mt-3">
                  Open the community
                </Button>
              </div>

              <p className="text-[11px] leading-relaxed text-ink-600">
                Profile URL: <span className="break-all">{absoluteUrl(`/directory/${profile.slug}`)}</span>
              </p>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
