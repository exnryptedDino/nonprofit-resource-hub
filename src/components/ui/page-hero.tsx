import type { ReactNode } from "react";
import { absoluteUrl, serializeJsonLd } from "@/lib/seo";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";
import { Container } from "./container";

function breadcrumbStructuredData(items: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: absoluteUrl(item.href) } : {}),
    })),
  };
}

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  breadcrumbs?: Crumb[];
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-navy-950 text-white">
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(breadcrumbStructuredData(breadcrumbs)),
          }}
        />
      ) : null}
      <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
      <Container className="relative py-12 sm:py-16 lg:py-20">
        {breadcrumbs ? <Breadcrumbs items={breadcrumbs} className="mb-6" /> : null}
        {eyebrow ? (
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-100/85">{eyebrow}</p>
        ) : null}
        <h1 className="mt-3 max-w-3xl text-balance text-3xl font-semibold tracking-[-0.025em] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-pretty text-[15px] leading-relaxed text-navy-100 sm:text-lg">
          {description}
        </p>
        {children ? <div className="mt-8">{children}</div> : null}
      </Container>
    </section>
  );
}
