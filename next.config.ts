import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Content-Security-Policy",
    value: "base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
  },
  ...(process.env.NODE_ENV === "production"
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=31536000",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  // The local SQLite driver is a native module and must stay outside the
  // server bundle. Workers use the D1 adapter instead.
  serverExternalPackages: [
    "@prisma/adapter-better-sqlite3",
    "better-sqlite3",
  ],
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.experiments = {
        ...config.experiments,
        asyncWebAssembly: true,
        layers: true,
      };
      config.module.rules.push({
        test: /\.wasm$/,
        type: "webassembly/async",
      });
    }
    return config;
  },
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      { source: "/admin", headers: noindex },
      { source: "/admin/:path*", headers: noindex },
      { source: "/dashboard", headers: noindex },
      { source: "/dashboard/:path*", headers: noindex },
      { source: "/api/:path*", headers: noindex },
      { source: "/search", headers: noindex },
      { source: "/invite/:path*", headers: noindex },
      { source: "/library/downloads/favorites", headers: noindex },
      { source: "/community/members/:path*", headers: noindex },
      { source: "/community/discussions/new", headers: noindex },
      { source: "/community/discussions/:slug/edit", headers: noindex },
      { source: "/newsletter", headers: noindex },
      { source: "/newsletter/:path*", headers: noindex },
    ];
  },
};

export default nextConfig;
