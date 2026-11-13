import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Bookmark } from "lucide-react";
import { DocumentCard } from "@/components/library/document-card";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { getCurrentAccount } from "@/server/auth";
import { getFavoriteDocumentIds, listFavoriteDocuments } from "@/server/documents";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Saved documents",
  description: "Documents saved to your Nonprofit Resource Hub account.",
  robots: { index: false, follow: false },
};

export default async function FavoriteDocumentsPage() {
  const user = await getCurrentAccount();
  if (!user) {
    redirect(
      `/sign-in?next=${encodeURIComponent("/library/downloads/favorites")}`,
    );
  }

  const [items, favoriteIds] = await Promise.all([
    listFavoriteDocuments(user.id),
    getFavoriteDocumentIds(user.id),
  ]);

  return (
    <>
      <PageHero
        eyebrow="Document and template library"
        title="Saved documents"
        description={`Documents saved to ${user.name}'s account. Use the saved button on any document to add or remove it.`}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Document library", href: "/library/downloads" },
          { label: "Saved documents" },
        ]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/library/downloads" variant="light">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Browse the document library
          </Button>
        </div>
      </PageHero>

      <section className="py-12 sm:py-16">
        <Container className="max-w-6xl">
          <div className="mb-6 rounded-xl border border-ink-200 bg-surface-50 p-4 text-sm leading-relaxed text-ink-600">
            <p className="font-semibold text-ink-900">About saved documents</p>
            <p className="mt-1">
              Favorites are stored on your signed-in account and are also available in
              your dashboard. A saved document is a bookmark, not a completed form, a
              filing, or legal approval.
            </p>
          </div>

          {items.length === 0 ? (
            <div className="rounded-xl border border-ink-200 bg-white px-6 py-12 text-center shadow-card">
              <Bookmark className="mx-auto h-8 w-8 text-ink-300" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-semibold text-navy-900">
                You have not saved any documents
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-ink-600">
                Open a template and choose “Save document” to keep it here for later.
              </p>
              <div className="mt-5 flex justify-center">
                <Button href="/library/downloads">Browse the library</Button>
              </div>
            </div>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {items.map((item) => (
                <li key={item.id}>
                  <DocumentCard
                    item={item}
                    isFavorite={favoriteIds.has(item.id)}
                    signedIn
                    returnTo="/library/downloads/favorites"
                  />
                </li>
              ))}
            </ul>
          )}

          <p className="mt-8 text-xs text-ink-600">
            Looking for guidance instead of a file?{" "}
            <Link href="/library" className="font-semibold text-green-800 hover:underline">
              Browse the nonprofit knowledge center
            </Link>
            .
          </p>
        </Container>
      </section>
    </>
  );
}
