import { categories, categoryGroups, categoryGroupOrder } from "@/content/categories";

export type NavLink = {
  label: string;
  href: string;
  description?: string;
};

export type NavGroup = {
  title: string;
  links: NavLink[];
};

export type SiteNavigation = {
  resources: NavGroup[];
  funding: NavLink[];
  browse: NavLink[];
};

export function buildNavigation(): SiteNavigation {
  const resources: NavGroup[] = categoryGroupOrder.map((group) => ({
    title: categoryGroups[group].title,
    links: categories
      .filter((category) => category.group === group)
      .map((category) => ({
        label: category.navLabel,
        href: `/resources/${category.slug}`,
      })),
  }));

  const funding: NavLink[] = [
    {
      label: "Grant directory",
      href: "/funding",
      description: "Search verified funding opportunities and build a shortlist.",
    },
    {
      label: "Federal funding",
      href: "/funding/federal",
      description: "Federal programs, registration steps, and official portals.",
    },
    {
      label: "State funding",
      href: "/funding/state",
      description: "State-administered grants and public funding pathways.",
    },
    {
      label: "Foundation grants",
      href: "/funding/foundations",
      description: "Private, family, and community foundation opportunities.",
    },
    {
      label: "Corporate grants",
      href: "/funding/corporate",
      description: "Corporate giving programs and company foundations.",
    },
    {
      label: "Local community grants",
      href: "/funding/local-community",
      description: "Place-based funding from local foundations and agencies.",
    },
    {
      label: "Sponsorships",
      href: "/funding/sponsorships",
      description: "Business sponsorship opportunities and partnership terms.",
    },
    {
      label: "Fundraising resources",
      href: "/funding/resources",
      description: "Planning tools, templates, and fundraising guidance.",
    },
    {
      label: "Grant writing education",
      href: "/funding/education",
      description: "Seven practical guides from research through reporting.",
    },
  ];

  const browse: NavLink[] = [
    { label: "Nonprofit Directory", href: "/directory" },
    { label: "Community", href: "/community" },
    { label: "Community Guidelines", href: "/community/guidelines" },
    { label: "Compliance Center", href: "/compliance" },
    { label: "State Resource Center", href: "/state-resources" },
    { label: "Federal Compliance Guide", href: "/compliance/federal" },
    { label: "Nonprofit Knowledge Center", href: "/library" },
    { label: "Document & Template Library", href: "/library/downloads" },
    { label: "Interactive Tools", href: "/tools" },
    { label: "Resource Library", href: "/resources" },
    { label: "Nonprofit Glossary", href: "/glossary" },
    { label: "Learning Center", href: "/learning-center" },
  ];

  return { resources, funding, browse };
}
