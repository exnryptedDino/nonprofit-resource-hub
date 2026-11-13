import ExcelJS from "exceljs";
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { DocBlock, DocumentSeed, SheetSpec } from "../prisma/documents/types";

const REVIEW_DATE = "November 12, 2026";

function titleBlock(seed: DocumentSeed): Paragraph[] {
  return [
    new Paragraph({
      text: seed.title,
      heading: HeadingLevel.TITLE,
      spacing: { after: 120 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Nonprofit Resource Hub  |  Version ${seed.version}  |  Last updated ${REVIEW_DATE}`,
          size: 19,
          color: "5A6B78",
        }),
      ],
      spacing: { after: 240 },
    }),
  ];
}

function blockParagraphs(block: DocBlock): Array<Paragraph | Table> {
  const children: Array<Paragraph | Table> = [
    new Paragraph({
      text: block.heading,
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 220, after: 100 },
    }),
  ];

  for (const text of block.paragraphs ?? []) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text, size: 22 })],
        spacing: { after: 120 },
      }),
    );
  }

  for (const text of block.bullets ?? []) {
    children.push(
      new Paragraph({
        text,
        bullet: { level: 0 },
        spacing: { after: 60 },
      }),
    );
  }

  for (const text of block.checklist ?? []) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `\u2610  ${text}`, size: 22 })],
        spacing: { after: 70 },
      }),
    );
  }

  if (block.table) {
    const header = new TableRow({
      tableHeader: true,
      children: block.table.headers.map(
        (value) =>
          new TableCell({
            shading: { fill: "E8F0EB" },
            children: [
              new Paragraph({
                children: [new TextRun({ text: value, bold: true, size: 20 })],
              }),
            ],
          }),
      ),
    });
    const rows = block.table.rows.map(
      (row) =>
        new TableRow({
          children: row.map(
            (value) =>
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: value, size: 19 })] })],
              }),
          ),
        }),
    );
    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [header, ...rows],
      }),
    );
  }

  return children;
}

export async function buildDocx(seed: Extract<DocumentSeed, { format: "docx" }>): Promise<Buffer> {
  const doc = new Document({
    creator: "Nonprofit Resource Hub",
    title: seed.title,
    description: seed.description,
    subject: "Nonprofit educational template",
    sections: [
      {
        properties: {
          page: {
            margin: { top: 900, right: 900, bottom: 900, left: 900 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: "NONPROFIT RESOURCE HUB  /  TEMPLATE LIBRARY",
                    size: 16,
                    color: "27573F",
                    bold: true,
                  }),
                ],
                border: {
                  bottom: { color: "B7D3C2", style: BorderStyle.SINGLE, size: 8 },
                },
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: "Educational template. Not legal, tax, or financial advice. Not an official government form.",
                    size: 15,
                    color: "5A6B78",
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          ...titleBlock(seed),
          new Paragraph({
            children: [
              new TextRun({
                text: "How to use this template",
                bold: true,
                size: 22,
                color: "0B2545",
              }),
            ],
            spacing: { before: 80, after: 60 },
          }),
          new Paragraph({
            children: [new TextRun({ text: seed.usageInstructions, size: 21 })],
            spacing: { after: 200 },
          }),
          ...seed.blocks.flatMap(blockParagraphs),
          new Paragraph({
            children: [
              new TextRun({
                text: seed.disclaimer ?? "Educational template. Adapt it to your organization and consult a qualified professional before adopting it.",
                italics: true,
                size: 17,
                color: "5A6B78",
              }),
            ],
            spacing: { before: 280 },
          }),
        ],
      },
    ],
  });

  return Buffer.from(await Packer.toBuffer(doc));
}

function sanitizePdfText(value: string): string {
  return value
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/•/g, "-")
    .replace(/☐/g, "[  ]");
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = sanitizePdfText(text).split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

export async function buildPdf(seed: Extract<DocumentSeed, { format: "pdf" }>): Promise<Buffer> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(seed.title);
  pdf.setAuthor("Nonprofit Resource Hub");
  pdf.setSubject("Nonprofit educational sample document");
  pdf.setCreator("Nonprofit Resource Hub");
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const margin = 54;
  const maxWidth = 612 - margin * 2;
  let page: PDFPage = pdf.addPage([612, 792]);
  let y = 792 - margin;

  const footer = () => {
    page.drawText("Nonprofit Resource Hub  |  Educational sample - not legal advice or an official form", {
      x: margin,
      y: 24,
      size: 7,
      font: regular,
      color: rgb(0.35, 0.42, 0.47),
    });
  };
  footer();

  const newPage = () => {
    page = pdf.addPage([612, 792]);
    y = 792 - margin;
    footer();
  };

  const ensure = (height: number) => {
    if (y - height < 50) newPage();
  };

  const draw = (
    text: string,
    options: { size?: number; font?: PDFFont; gap?: number; color?: ReturnType<typeof rgb> } = {},
  ) => {
    const size = options.size ?? 10.5;
    const font = options.font ?? regular;
    const lines = wrapText(text, font, size, maxWidth);
    for (const line of lines) {
      ensure(size + 4);
      page.drawText(line, {
        x: margin,
        y,
        size,
        font,
        color: options.color ?? rgb(0.1, 0.13, 0.16),
      });
      y -= size + 4;
    }
    y -= options.gap ?? 4;
  };

  draw(seed.title, { size: 22, font: bold, gap: 6, color: rgb(0.04, 0.11, 0.2) });
  draw(`Version ${seed.version}  |  Last updated ${REVIEW_DATE}`, {
    size: 9,
    color: rgb(0.35, 0.42, 0.47),
    gap: 12,
  });
  draw("HOW TO USE THIS SAMPLE", { size: 11, font: bold, gap: 2, color: rgb(0.15, 0.34, 0.25) });
  draw(seed.usageInstructions, { gap: 10 });

  for (const block of seed.blocks) {
    draw(block.heading, { size: 13, font: bold, gap: 3, color: rgb(0.04, 0.15, 0.27) });
    for (const text of block.paragraphs ?? []) draw(text);
    for (const text of block.bullets ?? []) draw(`- ${text}`, { gap: 1 });
    for (const text of block.checklist ?? []) draw(`[  ]  ${text}`, { gap: 1 });
    if (block.table) {
      draw(block.table.headers.join("  |  "), { font: bold, size: 9, gap: 1 });
      for (const row of block.table.rows) draw(row.join("  |  "), { size: 9, gap: 1 });
    }
    y -= 3;
  }

  draw(seed.disclaimer ?? "Educational sample. Adapt it with qualified advice before use.", {
    size: 8,
    color: rgb(0.35, 0.42, 0.47),
    gap: 0,
  });

  return Buffer.from(await pdf.save());
}

function addReadMe(workbook: ExcelJS.Workbook, seed: Extract<DocumentSeed, { format: "xlsx" }>) {
  const sheet = workbook.addWorksheet("Read me");
  sheet.columns = [{ width: 28 }, { width: 100 }];
  sheet.getCell("A1").value = seed.title;
  sheet.getCell("A1").font = { size: 18, bold: true, color: { argb: "FF0B2545" } };
  sheet.mergeCells("A1:B1");
  const rows: Array<[string, string]> = [
    ["Version", seed.version],
    ["Last updated", REVIEW_DATE],
    ["Purpose", seed.description],
    ["How to use", seed.usageInstructions],
    ["Workbook contents", seed.sheets.map((item) => item.name).join(", ")],
    ["Disclaimer", seed.disclaimer ?? "Educational template. Confirm with a qualified professional."],
  ];
  rows.forEach(([label, value], index) => {
    const row = index + 3;
    sheet.getCell(`A${row}`).value = label;
    sheet.getCell(`A${row}`).font = { bold: true, color: { argb: "FF27573F" } };
    sheet.getCell(`B${row}`).value = value;
    sheet.getCell(`B${row}`).alignment = { wrapText: true, vertical: "top" };
  });
  sheet.getRow(1).height = 26;
  sheet.views = [{ state: "frozen", ySplit: 1 }];
}

function addDataSheet(workbook: ExcelJS.Workbook, spec: SheetSpec) {
  const sheet = workbook.addWorksheet(spec.name, {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  sheet.columns = spec.columns.map((column) => ({
    header: column.header,
    width: column.width ?? 18,
  }));
  sheet.getRow(1).height = 30;
  sheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0B2545" } };
    cell.alignment = { wrapText: true, vertical: "middle" };
    cell.border = { bottom: { style: "thin", color: { argb: "FFB7D3C2" } } };
  });

  spec.rows.forEach((values, rowIndex) => {
    const row = sheet.addRow(
      values.map((value) => {
        if (typeof value === "string" && value.startsWith("=")) {
          return { formula: value.slice(1) };
        }
        return value;
      }),
    );
    if (rowIndex % 2 === 1) {
      row.eachCell((cell) => {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF7F9FA" } };
      });
    }
    row.eachCell((cell, columnNumber) => {
      cell.border = { bottom: { style: "hair", color: { argb: "FFD9E2E8" } } };
      cell.alignment = { vertical: "top", wrapText: true };
      const numFmt = spec.columns[columnNumber - 1]?.numFmt;
      if (numFmt && typeof cell.value === "number") cell.numFmt = numFmt;
    });
  });

  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: spec.columns.length },
  };
}

export async function buildXlsx(
  seed: Extract<DocumentSeed, { format: "xlsx" }>,
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Nonprofit Resource Hub";
  workbook.title = seed.title;
  workbook.description = seed.description;
  workbook.created = new Date("2026-11-12T00:00:00.000Z");
  workbook.modified = new Date("2026-11-12T00:00:00.000Z");
  addReadMe(workbook, seed);
  for (const sheet of seed.sheets) addDataSheet(workbook, sheet);
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

export async function buildDocument(seed: DocumentSeed): Promise<Buffer> {
  if (seed.format === "docx") return buildDocx(seed);
  if (seed.format === "pdf") return buildPdf(seed);
  return buildXlsx(seed);
}
