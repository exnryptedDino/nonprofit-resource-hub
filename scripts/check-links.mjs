#!/usr/bin/env node
/**
 * Internal link and page-quality checker.
 *
 * Usage:
 *   npm run build
 *   npm run start            (in another terminal)
 *   npm run check:links
 *
 * Set CHECK_BASE_URL to target a different origin (default http://localhost:3000).
 */

const base = process.env.CHECK_BASE_URL ?? "http://localhost:3000";
const MAX_PAGES = 250;

const seededRoutes = [
  "/",
  "/about",
  "/resources",
  "/glossary",
  "/learning-center",
  "/contact",
  "/privacy",
  "/terms",
  "/search",
  "/sign-in",
  "/register",
];

const queue = [...seededRoutes];
const visited = new Set();
const failures = [];
const pages = [];
const htmlCache = new Map();
const anchorChecks = new Map();

function isHtml(response) {
  return (response.headers.get("content-type") ?? "").includes("text/html");
}

async function fetchPage(path) {
  return fetch(new URL(path, base), {
    redirect: "manual",
    headers: { "user-agent": "nrh-internal-link-check" },
  });
}

async function getHtml(path) {
  if (htmlCache.has(path)) return htmlCache.get(path);
  const response = await fetchPage(path);
  if (!response.ok || !isHtml(response)) {
    htmlCache.set(path, null);
    return null;
  }
  const html = await response.text();
  htmlCache.set(path, html);
  return html;
}

function extractLinks(html) {
  const links = [];
  for (const match of html.matchAll(/href="([^"]+)"/g)) {
    const href = match[1];
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    links.push(href);
  }
  return links;
}

async function crawl() {
  while (queue.length > 0 && visited.size < MAX_PAGES) {
    const rawPath = queue.shift();
    const [path, fragment] = rawPath.split("#");

    if (!path) {
      if (fragment && visited.size > 0) {
        anchorChecks.set(`/#${fragment}`, { path: "/", fragment });
      }
      continue;
    }

    if (fragment) {
      anchorChecks.set(rawPath, { path, fragment });
    }

    if (visited.has(path)) continue;
    visited.add(path);

    let response;
    try {
      response = await fetchPage(path);
    } catch (error) {
      failures.push(`${path}: request failed (${error.message})`);
      continue;
    }

    if (response.status !== 200) {
      failures.push(`${path}: expected 200, received ${response.status}`);
      continue;
    }

    if (!isHtml(response)) {
      pages.push({ path, title: "(non-HTML)", headingCount: 0, hasDescription: true });
      continue;
    }

    const html = await response.text();
    htmlCache.set(path, html);

    const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
    const descriptionMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
    const headingCount = (html.match(/<h1[\s>]/gi) ?? []).length;

    const title = titleMatch?.[1]?.trim() ?? "";
    const hasDescription = Boolean(descriptionMatch?.[1]?.trim());

    pages.push({ path, title, headingCount, hasDescription });

    if (!title) failures.push(`${path}: missing <title>`);
    if (!hasDescription) failures.push(`${path}: missing meta description`);
    if (headingCount !== 1) {
      failures.push(`${path}: expected exactly one <h1>, found ${headingCount}`);
    }

    for (const href of extractLinks(html)) {
      const [hrefPath, hrefFragment] = href.split("#");

      if (hrefFragment) {
        anchorChecks.set(href, { path: hrefPath || path, fragment: hrefFragment });
      }

      if (!hrefPath) continue;
      if (hrefPath.startsWith("/_next") || hrefPath.startsWith("/api")) continue;
      if (hrefPath.startsWith("/sitemap") || hrefPath.startsWith("/robots")) continue;

      // Authenticated areas redirect to /sign-in when crawled without a session.
      // They are covered by the authenticated smoke test, not this public crawler.
      const cleanPath = hrefPath.split("?")[0];
      if (
        cleanPath === "/dashboard" ||
        cleanPath.startsWith("/dashboard/") ||
        cleanPath === "/admin" ||
        cleanPath.startsWith("/admin/")
      ) {
        continue;
      }
      if (!visited.has(cleanPath) && !queue.includes(cleanPath)) {
        queue.push(cleanPath);
      }
    }
  }
}

async function checkAnchors() {
  for (const [link, { path, fragment }] of anchorChecks) {
    const html = await getHtml(path);
    if (!html) {
      failures.push(`${link}: anchor target page could not be loaded`);
      continue;
    }
    if (!html.includes(`id="${fragment}"`)) {
      failures.push(`${link}: no element with id="${fragment}" on ${path}`);
    }
  }
}

async function checkNotFound() {
  const response = await fetchPage("/this-page-should-not-exist");
  if (response.status !== 404) {
    failures.push(`/this-page-should-not-exist: expected 404, received ${response.status}`);
  }
}

async function main() {
  try {
    await crawl();
    await checkAnchors();
    await checkNotFound();
  } catch (error) {
    failures.push(`checker crashed: ${error.message}`);
  }

  console.log(`\nChecked ${pages.length} page(s) at ${base}`);
  console.log(`Pages with a single <h1>, title, and description: ${pages.filter((page) => page.headingCount === 1 && page.title && page.hasDescription).length}`);

  if (failures.length > 0) {
    console.error(`\n${failures.length} problem(s) found:`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }

  console.log("No broken internal links, missing anchors, or metadata problems found.\n");
}

main();
