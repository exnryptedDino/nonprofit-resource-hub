export const site = {
  name: "Nonprofit Resource Hub",
  tagline: "Everything nonprofits need. All in one place.",
  shortDescription:
    "Practical guidance, tools, and resources for starting, running, funding, and growing a nonprofit organization.",
  description:
    "Nonprofit Resource Hub helps founders and nonprofit leaders start organizations, earn and keep 501(c)(3) status, manage operations, support staff and volunteers, find funding, and stay compliant. A nationwide knowledge center, resource library, and management platform in one place.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  email: "hello@nonprofitresourcehub.org",
  reviewed: "November 2026",
  disclaimer:
    "Nonprofit Resource Hub provides general information for educational purposes only. It is not legal, tax, accounting, or financial advice, and it does not create a professional relationship.",
} as const;
