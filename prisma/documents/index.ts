import { PHASE4_CATEGORIES } from "./categories";
import { financeDocuments } from "./finance";
import { fundraisingDocuments } from "./fundraising";
import { governanceDocuments } from "./governance";
import { grantDocuments } from "./grants";
import { humanResourcesDocuments } from "./human-resources";
import { legalDocuments } from "./legal";
import { operationsDocuments } from "./operations";
import { startupDocuments } from "./startup";
import { technologyDocuments } from "./technology";
import { volunteerDocuments } from "./volunteer";
import type { DocumentCategorySlug, DocumentSeed } from "./types";

export { PHASE4_CATEGORIES } from "./categories";
export type { DocumentSeed } from "./types";

export const PHASE4_DOCUMENTS: DocumentSeed[] = [
  ...startupDocuments,
  ...governanceDocuments,
  ...financeDocuments,
  ...humanResourcesDocuments,
  ...volunteerDocuments,
  ...grantDocuments,
  ...fundraisingDocuments,
  ...operationsDocuments,
  ...technologyDocuments,
  ...legalDocuments,
];

export function validateDocumentCatalog(
  documents: DocumentSeed[] = PHASE4_DOCUMENTS,
  categories = PHASE4_CATEGORIES,
): string[] {
  const errors: string[] = [];
  const categorySlugs = new Set(categories.map((category) => category.slug));
  const documentSlugs = new Set<string>();
  const titles = new Set<string>();
  if (documents.length !== 50) errors.push(`Expected 50 documents, found ${documents.length}.`);
  if (categories.length !== 10) errors.push(`Expected 10 categories, found ${categories.length}.`);

  for (const document of documents) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(document.slug)) {
      errors.push(`Invalid slug: ${document.slug}`);
    }
    if (documentSlugs.has(document.slug)) errors.push(`Duplicate slug: ${document.slug}`);
    documentSlugs.add(document.slug);
    if (titles.has(document.title)) errors.push(`Duplicate title: ${document.title}`);
    titles.add(document.title);
    if (!categorySlugs.has(document.category)) {
      errors.push(`Unknown category on ${document.slug}: ${document.category}`);
    }
    if (!document.description.trim()) errors.push(`Missing description: ${document.slug}`);
    if (!document.usageInstructions.trim()) errors.push(`Missing usage instructions: ${document.slug}`);
    if (!document.previewText.trim()) errors.push(`Missing preview text: ${document.slug}`);
    if (!document.version.trim()) errors.push(`Missing version: ${document.slug}`);
    if (document.format === "xlsx") {
      if (document.sheets.length === 0) errors.push(`No sheets: ${document.slug}`);
      for (const sheet of document.sheets) {
        if (!sheet.name.trim()) errors.push(`Unnamed sheet in ${document.slug}`);
        if (sheet.columns.length === 0) errors.push(`No columns in ${document.slug}/${sheet.name}`);
        for (const row of sheet.rows) {
          if (row.length !== sheet.columns.length) {
            errors.push(`Row width mismatch in ${document.slug}/${sheet.name}`);
          }
        }
      }
    } else if (document.blocks.length === 0) {
      errors.push(`No content blocks: ${document.slug}`);
    }
  }

  for (const category of categories) {
    const count = documents.filter((document) => document.category === category.slug).length;
    if (count === 0) errors.push(`Category has no documents: ${category.slug}`);
  }

  return errors;
}

export function documentsByCategory(slug: DocumentCategorySlug): DocumentSeed[] {
  return PHASE4_DOCUMENTS.filter((document) => document.category === slug);
}
