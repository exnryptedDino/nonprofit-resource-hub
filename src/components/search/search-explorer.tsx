"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics/client";
import { ArrowRight, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { SearchDocument } from "@/lib/search-index";

const suggestions = [
  { label: "Start a nonprofit", href: "/resources/starting-a-nonprofit" },
  { label: "501(c)(3) compliance", href: "/resources/legal-and-compliance" },
  { label: "Grant readiness", href: "/resources/grants-and-funding" },
  { label: "Board governance", href: "/resources/governance-and-leadership" },
];

export function SearchExplorer({
  documents,
  initialQuery,
}: {
  documents: SearchDocument[];
  initialQuery: string;
}) {
  const [query, setQuery] = useState(initialQuery);

  const trimmed = query.trim().toLowerCase();
  const searchLabel = query.trim();

  useEffect(() => {
    if (!searchLabel) return;
    const timer = window.setTimeout(() => {
      trackAnalyticsEvent({
        type: "SEARCH",
        path: "/search",
        label: searchLabel.slice(0, 160),
      });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [searchLabel]);

  const results = useMemo(() => {
    if (!trimmed) return [];
    const terms = trimmed.split(/\s+/).filter(Boolean);

    return documents
      .filter((document) => {
        const haystack =
          `${document.title} ${document.description} ${document.keywords}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, 40);
  }, [documents, trimmed]);

  return (
    <div>
      <form
        role="search"
        onSubmit={(event) => event.preventDefault()}
        className="flex flex-col gap-2 rounded-xl border border-ink-200 bg-white p-2 shadow-card sm:flex-row"
      >
        <div className="flex flex-1 items-center gap-2.5 px-2.5">
          <Search className="h-5 w-5 shrink-0 text-ink-600" aria-hidden="true" />
          <label htmlFor="library-search" className="sr-only">
            Search the resource library
          </label>
          <input
            id="library-search"
            name="q"
            type="search"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search guides, glossary terms, and templates"
            className="h-11 w-full min-w-0 bg-transparent text-[15px] text-ink-900 placeholder:text-ink-600"
          />
        </div>
        <Badge variant="neutral" className="mb-2 self-start sm:my-auto sm:mr-2">
          {documents.length} indexed entries
        </Badge>
      </form>

      <div className="mt-8" aria-live="polite">
        {!trimmed ? (
          <div>
            <h2 className="text-sm font-semibold text-navy-900">Common searches</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <Link
                  key={suggestion.href}
                  href={suggestion.href}
                  className="rounded-full border border-ink-200 bg-white px-3 py-1.5 text-[13px] font-medium text-ink-700 transition-colors hover:border-green-600/50 hover:text-green-800"
                >
                  {suggestion.label}
                </Link>
              ))}
            </div>
            <p className="mt-6 max-w-2xl text-sm leading-relaxed text-ink-600">
              Search covers the guides, glossary, templates, and pages currently published on this
              site. Expanded search across the full resource library arrives with the content
              database.
            </p>
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-xl border border-ink-200 bg-surface-50 p-6">
            <h2 className="text-base font-semibold text-navy-900">
              No results for &ldquo;{query.trim()}&rdquo;
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
              Try a broader term, or browse the categories below. The library is still growing, so a
              missing topic may simply not be published yet.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <Link
                  key={suggestion.href}
                  href={suggestion.href}
                  className="inline-flex items-center gap-1 rounded-full border border-ink-200 bg-white px-3 py-1.5 text-[13px] font-medium text-ink-700 hover:border-green-600/50 hover:text-green-800"
                >
                  {suggestion.label}
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <p className="text-sm text-ink-600">
              {results.length} {results.length === 1 ? "result" : "results"} for{" "}
              <span className="font-semibold text-navy-900">&ldquo;{query.trim()}&rdquo;</span>
            </p>
            <ul className="mt-4 divide-y divide-ink-100 border-y border-ink-100">
              {results.map((result) => (
                <li key={`${result.href}-${result.title}`}>
                  <Link
                    href={result.href}
                    className="group flex items-start gap-3 py-4 transition-colors hover:bg-surface-50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="green">{result.type}</Badge>
                        <h2 className="text-[15px] font-semibold text-navy-900">{result.title}</h2>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-600">
                        {result.description}
                      </p>
                    </div>
                    <ArrowRight
                      className="mt-1 h-4 w-4 shrink-0 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-green-700"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
