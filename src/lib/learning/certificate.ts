import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { CERTIFICATE_STATEMENT } from "@/lib/learning/constants";

export type CertificatePdfInput = {
  certificateNumber: string;
  recipientName: string;
  courseTitle: string;
  issuedAt: Date;
};

function pdfText(value: string): string {
  // The standard PDF fonts use WinAnsi. Normalize names and titles rather than
  // embedding an external font or rendering unsupported glyphs as boxes.
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function wrap(value: string, font: { widthOfTextAtSize: (text: string, size: number) => number }, size: number, maxWidth: number): string[] {
  const words = pdfText(value).split(" ").filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function buildCertificatePdf(
  input: CertificatePdfInput,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([841.89, 595.28]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const italic = await pdf.embedFont(StandardFonts.HelveticaOblique);
  const { width, height } = page.getSize();
  const navy = rgb(0.043, 0.145, 0.271);
  const green = rgb(0.122, 0.337, 0.243);
  const ink = rgb(0.102, 0.125, 0.153);
  const muted = rgb(0.353, 0.42, 0.471);

  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: rgb(0.969, 0.98, 0.973),
  });
  page.drawRectangle({
    x: 28,
    y: 28,
    width: width - 56,
    height: height - 56,
    borderColor: green,
    borderWidth: 1.5,
  });
  page.drawRectangle({
    x: 38,
    y: 38,
    width: width - 76,
    height: height - 76,
    borderColor: rgb(0.71, 0.82, 0.75),
    borderWidth: 0.75,
  });

  const center = (text: string, size: number, y: number, font = regular, color = ink) => {
    const safe = pdfText(text);
    page.drawText(safe, {
      x: (width - font.widthOfTextAtSize(safe, size)) / 2,
      y,
      size,
      font,
      color,
    });
  };

  center("NONPROFIT RESOURCE HUB", 11, height - 95, bold, green);
  center("Certificate of Completion", 30, height - 145, bold, navy);
  center("This certificate is presented to", 12, height - 184, italic, muted);

  const nameLines = wrap(input.recipientName, bold, 25, width - 180);
  let y = height - 235;
  for (const line of nameLines) {
    center(line, 25, y, bold, navy);
    y -= 31;
  }

  page.drawLine({
    start: { x: 210, y: y + 10 },
    end: { x: width - 210, y: y + 10 },
    thickness: 0.75,
    color: rgb(0.71, 0.82, 0.75),
  });
  y -= 22;
  center("for completing the course", 12, y, italic, muted);
  y -= 32;

  const titleLines = wrap(input.courseTitle, bold, 18, width - 180);
  for (const line of titleLines) {
    center(line, 18, y, bold, green);
    y -= 24;
  }

  const date = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(input.issuedAt);
  y -= 14;
  center(`Issued ${date}  |  ${input.certificateNumber}`, 10, y, regular, muted);

  const statementLines = wrap(CERTIFICATE_STATEMENT, regular, 8.5, width - 190);
  let statementY = 88;
  for (const line of statementLines.reverse()) {
    center(line, 8.5, statementY, regular, muted);
    statementY += 12;
  }

  page.drawText("Nonprofit Resource Hub", {
    x: 72,
    y: 62,
    size: 9,
    font: italic,
    color: green,
  });
  page.drawText("Educational completion record", {
    x: width - 72 - regular.widthOfTextAtSize("Educational completion record", 9),
    y: 62,
    size: 9,
    font: regular,
    color: muted,
  });

  return pdf.save();
}
