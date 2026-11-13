import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading } from "@/components/ui/section-heading";
import { categories, libraryCategoryCard } from "@/content/categories";

export function CategoryGrid() {
  const cards = [
    ...categories.map((category) => ({
      title: category.title,
      description: category.cardDescription,
      href: `/resources/${category.slug}`,
      icon: category.icon,
    })),
    {
      title: libraryCategoryCard.title,
      description: libraryCategoryCard.cardDescription,
      href: libraryCategoryCard.href,
      icon: libraryCategoryCard.icon,
    },
  ];

  return (
    <Section>
      <Container>
        <SectionHeading
          eyebrow="Explore by category"
          title="Guidance organized around how nonprofits actually work"
          description="Start with formation and governance, move into daily operations, or go straight to funding and growth. Every category is an introduction you can read in minutes."
          action={{ href: "/resources", label: "Browse the library" }}
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group flex h-full flex-col rounded-xl border border-ink-200 bg-white p-5 shadow-card transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-green-600/45 hover:shadow-lift"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-[15px] font-semibold text-navy-900">{card.title}</h3>
                <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-ink-600">
                  {card.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-green-800">
                  Explore
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
