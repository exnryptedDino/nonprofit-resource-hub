import Link from "next/link";
import { ArrowRight, Landmark, Scale, Sprout } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading } from "@/components/ui/section-heading";

const featured = [
  {
    href: "/resources/starting-a-nonprofit",
    label: "Foundation",
    title: "Starting a Nonprofit",
    description:
      "The formation sequence from mission and board to incorporation, federal exemption, and your first ninety days.",
    icon: Sprout,
    dark: true,
  },
  {
    href: "/resources/legal-and-compliance",
    label: "Compliance",
    title: "Legal and Compliance",
    description:
      "Annual reporting, state charitable registration, the policies to adopt, and the risk areas that deserve attention.",
    icon: Scale,
    dark: false,
  },
  {
    href: "/resources/grants-and-funding",
    label: "Funding",
    title: "Grants and Funding",
    description:
      "What grant readiness actually requires, how to answer a funder's questions, and how to manage an award after it is made.",
    icon: Landmark,
    dark: false,
  },
];

export function PopularResources() {
  return (
    <Section tone="light">
      <Container>
        <SectionHeading
          eyebrow="Popular resources"
          title="Core guides on formation, compliance, and funding"
          description="If you are new to the sector, these three guides answer the questions that come up first."
          action={{ href: "/resources", label: "View all resources" }}
        />

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  item.dark
                    ? "group flex flex-col rounded-xl border border-navy-800 bg-navy-950 p-6 shadow-card transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift"
                    : "group flex flex-col rounded-xl border border-ink-200 bg-white p-6 shadow-card transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-green-600/45 hover:shadow-lift"
                }
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={
                      item.dark
                        ? "inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-white/10 text-white ring-1 ring-inset ring-white/15"
                        : "inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-green-50 text-green-800 ring-1 ring-inset ring-green-100"
                    }
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span
                    className={
                      item.dark
                        ? "text-[11px] font-bold uppercase tracking-[0.14em] text-green-100/85"
                        : "text-[11px] font-bold uppercase tracking-[0.14em] text-green-800"
                    }
                  >
                    {item.label}
                  </span>
                </div>

                <h3
                  className={
                    item.dark
                      ? "mt-5 text-xl font-semibold tracking-[-0.015em] text-white"
                      : "mt-5 text-xl font-semibold tracking-[-0.015em] text-navy-900"
                  }
                >
                  {item.title}
                </h3>
                <p
                  className={
                    item.dark
                      ? "mt-2 flex-1 text-sm leading-relaxed text-navy-100"
                      : "mt-2 flex-1 text-sm leading-relaxed text-ink-600"
                  }
                >
                  {item.description}
                </p>
                <span
                  className={
                    item.dark
                      ? "mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-white"
                      : "mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-green-800"
                  }
                >
                  Read the guide
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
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
