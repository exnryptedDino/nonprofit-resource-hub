import type { Metadata } from "next";
import { Plus } from "lucide-react";
import {
  DashboardEmpty,
  DashboardPageHeader,
} from "@/components/dashboard/dashboard-ui";
import { DocumentCard } from "@/components/library/document-card";
import { Button } from "@/components/ui/button";
import { getFavoriteDocumentIds, listFavoriteDocuments } from "@/server/documents";
import { requireAccount } from "@/server/auth";

export const metadata: Metadata = { title: "Saved documents" };

export default async function SavedDocumentsPage() {
  const account = await requireAccount();
  const [items, favoriteIds] = await Promise.all([
    listFavoriteDocuments(account.id),
    getFavoriteDocumentIds(account.id),
  ]);

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Saved documents"
        title="Templates and documents for your work"
        description="Documents saved to your account. A bookmark is not a completed form, filing, or legal approval."
        actions={
          <Button href="/library/downloads" variant="outline" size="sm">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Browse documents
          </Button>
        }
      />

      {items.length === 0 ? (
        <DashboardEmpty
          title="No saved documents yet"
          description="Open a document and choose “Save document” to keep it in your dashboard."
          action={<Button href="/library/downloads">Browse the document library</Button>}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <li key={item.id}>
              <DocumentCard
                item={item}
                isFavorite={favoriteIds.has(item.id)}
                signedIn
                returnTo="/dashboard/saved-documents"
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
