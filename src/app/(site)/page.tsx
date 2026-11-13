import type { Metadata } from "next";
import { CategoryGrid } from "@/components/home/category-grid";
import { FundingCenter } from "@/components/home/funding-center";
import { Hero } from "@/components/home/hero";
import { LearningPreview } from "@/components/home/learning-preview";
import { LibraryPreview } from "@/components/home/library-preview";
import { PopularResources } from "@/components/home/popular-resources";
import { StartupSteps } from "@/components/home/startup-steps";
import { ToolsPreview } from "@/components/home/tools-preview";
import { serializeJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name} — ${site.tagline}` },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site.url}/#organization`,
      name: site.name,
      url: site.url,
      email: site.email,
      description: site.description,
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      description: site.description,
      publisher: { "@id": `${site.url}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${site.url}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <Hero />
      <CategoryGrid />
      <PopularResources />
      <StartupSteps />
      <FundingCenter />
      <LibraryPreview />
      <ToolsPreview />
      <LearningPreview />
    </>
  );
}
