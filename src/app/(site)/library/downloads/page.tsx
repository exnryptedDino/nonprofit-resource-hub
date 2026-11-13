import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Bookmark, FileText, Search } from "lucide-react";
import { DocumentCard } from "@/components/library/document-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { pageMetadata } from "@/lib/seo";
import { getCurrentAccount } from "@/server/auth";
import {
  getFavoriteDocumentIds,
  listLibraryDocuments,
} from "@/server/documents";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Nonprofit document and template library",
  description:
    "Search and download editable nonprofit templates, worksheets, checklists, budgets, board documents, and sample policies across ten categories.",
  path: "/library/downloads",
});

type SearchParams = {
  q?: string;
  category?: string;
  format?: string;
  favorite?: string;
  favoriteError?: string;
};

function single(value: string | undefined): string {
  return typeof value === "string" ? value : "";
}

export default async function PublicDownloadsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = single(params.q);
  const category = single(params.category);
  const format = single(params.format);
  const user = await getCurrentAccount();
  const [{ items, categories }, favoriteIds] = await Promise.all([
    listLibraryDocuments({ q, category, format }),
    user ? getFavoriteDocumentIds(user.id) : Promise.resolve(new Set<string>()),
  ]);

  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (category) query.set("category", category);
  if (format) query.set("format", format);
  const queryString = query.toString();
  const returnTo = `/library/downloads${queryString ? `?${queryString}` : ""}`;

  const categoryHref = (slug: string) => {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (slug) next.set("category", slug);
    if (format) next.set("format", format);
    const value = next.toString();
    return `/library/downloads${value ? `?${value}` : ""}`;
  };

  const groups = categories
    .map((entry) => ({
      ...entry,
      items: items.filter((item) => item.categoryId === entry.id),
    }))
    .filter((entry) => entry.items.length > 0);

  const activeFilterCount = [q, category, format].filter(Boolean).length;

  return (
    <>
      <PageHero
        eyebrow="Document and template library"
        title="Practical documents you can edit and use"
        description="Fifty reviewed templates, worksheets, checklists, budgets, board forms, and sample policies. Search by topic, filter by format, and download a real DOCX, XLSX, or PDF file."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Knowledge center", href: "/library" },
          { label: "Document library" },
        ]}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button href="#documents" variant="light">
            Browse all documents
          </Button>
          <Button
            href={user ? "/library/downloads/favorites" : `/sign-in?next=${encodeURIComponent("/library/downloads/favorites")}`}
            variant="outlineLight"
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            Saved documents
          </Button>
          <Link
            href="/library"
            className="inline-flex items-center gap-1.5 px-1 py-2 text-sm font-semibold text-white/85 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to knowledge center
          </Link>
        </div>
      </PageHero>

      <section className="border-b border-ink-200 bg-surface-50 py-6">
        <Container className="max-w-6xl">
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3.5 text-sm leading-relaxed text-ink-700">
            <p>
              <span className="font-semibold text-ink-900">Educational templates, not official forms.</span>{" "}
              Every file is an original Nonprofit Resource Hub document. Sample legal documents are
              examples, not universally valid forms, and none of these files is an official IRS or
              government form. Have qualified counsel or an accountant review a document before you
              adopt or sign it.
            </p>
            <p className="mt-1.5 text-xs text-ink-600">
              {user
                ? "You are signed in. Saving a document adds it to your account and your dashboard."
                : "Create a free account or sign in to save documents to your dashboard."}
            </p>
          </div>
        </Container>
      </section>

      <section id="documents" className="scroll-mt-24 py-10 sm:py-14">
        <Container className="max-w-6xl">
          <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:items-start">
            <aside aria-label="Document categories" className="lg:sticky lg:top-24">
              <h2 className="text-xs font-bold uppercase tracking-[0.13em] text-ink-600">
                Categories
              </h2>
              <nav aria-label="Filter by category" className="mt-3">
                <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
                  <li className="shrink-0">
                    <Link
                      href={categoryHref("")}
                      aria-current={!category ? "page" : undefined}
                      className={
                        !category
                          ? "flex items-center justify-between gap-3 rounded-lg bg-navy-900 px-3 py-2 text-xs font-semibold text-white"
                          : "flex items-center justify-between gap-3 rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 hover:border-green-600/40 hover:text-green-800"
                      }
                    >
                      <span>All categories</span>
                      <span className={!category ? "text-white/70" : "text-ink-600"}>{items.length}</span>
                    </Link>
                  </li>
                  {categories.map((entry) => (
                    <li key={entry.slug} className="shrink-0">
                      <Link
                        href={categoryHref(entry.slug)}
                        aria-current={category === entry.slug ? "page" : undefined}
                        className={
                          category === entry.slug
                            ? "flex items-center justify-between gap-3 rounded-lg bg-navy-900 px-3 py-2 text-xs font-semibold text-white"
                            : "flex items-center justify-between gap-3 rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 hover:border-green-600/40 hover:text-green-800"
                        }
                      >
                        <span>{entry.name}</span>
                        <span className={category === entry.slug ? "text-white/70" : "text-ink-600"}>
                          {entry.count}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>

            <div>
              <form
                method="get"
                action="/library/downloads"
                className="grid gap-3 rounded-xl border border-ink-200 bg-white p-4 shadow-card sm:grid-cols-[1fr_190px_150px_auto]"
              >
                <div>
                  <label htmlFor="q" className="sr-only">
                    Search documents
                  </label>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600"
                      aria-hidden="true"
                    />
                    <input
                      id="q"
                      name="q"
                      type="search"
                      defaultValue={q}
                      placeholder="Search title, description, or category"
                      className="h-10 w-full rounded-lg border border-ink-300 bg-white pl-9 pr-3 text-sm text-ink-900 shadow-sm outline-none placeholder:text-ink-600/60 focus:border-green-700 focus:ring-2 focus:ring-green-700/15"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="category" className="sr-only">
                    Category
                  </label>
                  <select
                    id="category"
                    name="category"
                    defaultValue={category}
                    className="h-10 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm text-ink-900 shadow-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-700/15"
                  >
                    <option value="">All categories</option>
                    {categories.map((entry) => (
                      <option key={entry.slug} value={entry.slug}>
                        {entry.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="format" className="sr-only">
                    File format
                  </label>
                  <select
                    id="format"
                    name="format"
                    defaultValue={format}
                    className="h-10 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm text-ink-900 shadow-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-700/15"
                  >
                    <option value="">All formats</option>
                    <option value="docx">DOCX</option>
                    <option value="xlsx">XLSX</option>
                    <option value="pdf">PDF</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="h-10 rounded-lg bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800"
                >
                  Search
                </button>
              </form>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                <p className="text-ink-600" role="status">
                  {items.length} document{items.length === 1 ? "" : "s"}
                  {q ? ` matching “${q}”` : ""}
                  {category
                    ? ` in ${categories.find((entry) => entry.slug === category)?.name ?? "the selected category"}`
                    : ""}
                  {format ? ` · ${format.toUpperCase()}` : ""}
                </p>
                {activeFilterCount > 0 ? (
                  <Link
                    href="/library/downloads"
                    className="text-xs font-semibold text-green-800 hover:underline"
                  >
                    Clear filters
                  </Link>
                ) : null}
              </div>

              {params.favorite === "saved" ? (
                <p
                  role="status"
                  className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-900"
                >
                  Document saved to your list.
                  <Link href="/library/downloads/favorites" className="ml-2 underline underline-offset-2">
                    View saved documents
                  </Link>
                </p>
              ) : null}
              {params.favorite === "removed" ? (
                <p
                  role="status"
                  className="mt-4 rounded-lg border border-ink-200 bg-surface-50 px-4 py-3 text-sm text-ink-700"
                >
                  Document removed from your saved list.
                </p>
              ) : null}
              {params.favoriteError ? (
                <p
                  role="alert"
                  className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                >
                  {params.favoriteError}
                </p>
              ) : null}

              {items.length === 0 ? (
                <div className="mt-6 rounded-xl border border-ink-200 bg-surface-50 px-6 py-12 text-center">
                  <FileText className="mx-auto h-8 w-8 text-ink-300" aria-hidden="true" />
                  <h2 className="mt-3 text-lg font-semibold text-navy-900">No documents match</h2>
                  <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-ink-600">
                    Try a broader search, choose a different category, or clear the file-format
                    filter.
                  </p>
                  <div className="mt-5 flex justify-center">
                    <Button href="/library/downloads">Clear filters</Button>
                  </div>
                </div>
              ) : (
                <div className="mt-6 space-y-10">
                  {groups.map((group) => (
                    <section key={group.id} aria-labelledby={`category-${group.slug}`}>
                      <div className="flex flex-wrap items-end justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h2
                              id={`category-${group.slug}`}
                              className="text-xl font-semibold tracking-[-0.02em] text-navy-950"
                            >
                              {group.name}
                            </h2>
                            <Badge variant="neutral">{group.items.length}</Badge>
                          </div>
                          {group.description ? (
                            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-ink-600">
                              {group.description}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <ul className="mt-4 grid gap-4 md:grid-cols-2">
                        {group.items.map((item) => (
                          <li key={item.id}>
                            <DocumentCard
                              item={item}
                              isFavorite={favoriteIds.has(item.id)}
                              signedIn={Boolean(user)}
                              returnTo={returnTo}
                            />
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
