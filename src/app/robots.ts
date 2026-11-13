import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/search",
        "/sign-in",
        "/forgot-password",
        "/reset-password",
        "/verify-email",
        "/dashboard",
        "/admin",
        "/invite/",
        "/api/",
        "/community/members/",
        "/community/discussions/new",
        "/community/discussions/*/edit",
        "/library/downloads/favorites",
        "/newsletter/",
      ],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}
