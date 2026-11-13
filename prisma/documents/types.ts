export type DocumentFormat = "docx" | "xlsx" | "pdf";

export type DocumentCategorySlug =
  | "startup-documents"
  | "board-and-governance"
  | "finance-and-accounting"
  | "human-resources"
  | "volunteer-management"
  | "grant-applications"
  | "fundraising"
  | "operations"
  | "technology-and-it"
  | "legal-and-compliance";

export type DocBlock = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  checklist?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
};

export type SheetColumn = {
  header: string;
  width?: number;
  numFmt?: string;
};

export type SheetSpec = {
  name: string;
  columns: SheetColumn[];
  rows: Array<Array<string | number>>;
};

type DocumentBase = {
  slug: string;
  title: string;
  description: string;
  category: DocumentCategorySlug;
  version: string;
  usageInstructions: string;
  previewText: string;
  disclaimer?: string;
};

export type DocumentSeed = DocumentBase &
  (
    | { format: "docx"; blocks: DocBlock[] }
    | { format: "pdf"; blocks: DocBlock[] }
    | { format: "xlsx"; sheets: SheetSpec[] }
  );

export type DocumentCategorySeed = {
  slug: DocumentCategorySlug;
  name: string;
  description: string;
  sortOrder: number;
};
