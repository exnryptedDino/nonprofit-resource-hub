export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 25 * 1024 * 1024;

type Format = {
  mime: string;
  extension: string;
  kind: "image" | "document";
};

const FORMATS: Record<string, Format> = {
  "image/jpeg": { mime: "image/jpeg", extension: "jpg", kind: "image" },
  "image/png": { mime: "image/png", extension: "png", kind: "image" },
  "image/webp": { mime: "image/webp", extension: "webp", kind: "image" },
  "image/gif": { mime: "image/gif", extension: "gif", kind: "image" },
  "application/pdf": {
    mime: "application/pdf",
    extension: "pdf",
    kind: "document",
  },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    extension: "docx",
    kind: "document",
  },
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": {
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    extension: "xlsx",
    kind: "document",
  },
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": {
    mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    extension: "pptx",
    kind: "document",
  },
  "text/csv": { mime: "text/csv", extension: "csv", kind: "document" },
  "text/plain": { mime: "text/plain", extension: "txt", kind: "document" },
};

export type ValidatedUpload = {
  mimeType: string;
  extension: string;
  kind: "image" | "document";
};

function hasMagic(buffer: Buffer, bytes: number[]): boolean {
  if (buffer.length < bytes.length) return false;
  return bytes.every((byte, index) => buffer[index] === byte);
}

function isZip(buffer: Buffer): boolean {
  return hasMagic(buffer, [0x50, 0x4b, 0x03, 0x04]);
}

function isUtf8Text(buffer: Buffer): boolean {
  if (buffer.includes(0)) return false;
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(buffer);
    return true;
  } catch {
    return false;
  }
}

function contentMatches(format: Format, buffer: Buffer): boolean {
  switch (format.mime) {
    case "image/jpeg":
      return hasMagic(buffer, [0xff, 0xd8, 0xff]);
    case "image/png":
      return hasMagic(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "image/gif":
      return buffer.subarray(0, 4).toString("ascii") === "GIF8";
    case "image/webp":
      return (
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "application/pdf":
      return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
    case "text/csv":
    case "text/plain":
      return isUtf8Text(buffer);
    default:
      return isZip(buffer);
  }
}

export function validateUpload(input: {
  filename: string;
  mimeType: string;
  size: number;
  buffer: Buffer;
}):
  | { ok: true; format: ValidatedUpload; displayName: string }
  | { ok: false; error: string } {
  const format = FORMATS[input.mimeType.toLowerCase()];
  if (!format) {
    return {
      ok: false,
      error:
        "Unsupported file type. Upload JPG, PNG, WebP, GIF, PDF, DOCX, XLSX, PPTX, CSV, or TXT.",
    };
  }

  if (input.size <= 0 || input.buffer.length === 0) {
    return { ok: false, error: "The selected file is empty." };
  }

  const limit =
    format.kind === "image" ? MAX_IMAGE_BYTES : MAX_DOCUMENT_BYTES;
  if (input.size > limit || input.buffer.length > limit) {
    return {
      ok: false,
      error:
        format.kind === "image"
          ? "Images must be 10 MB or smaller."
          : "Documents must be 25 MB or smaller.",
    };
  }

  if (!contentMatches(format, input.buffer)) {
    return {
      ok: false,
      error:
        "The file contents do not match its type. Re-export the file and try again.",
    };
  }

  const base = input.filename
    .split(/[\\/]/)
    .pop()
    ?.replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, 180);

  const displayName = base && base.length > 0 ? base : `upload.${format.extension}`;

  return {
    ok: true,
    displayName,
    format: {
      mimeType: format.mime,
      extension: format.extension,
      kind: format.kind,
    },
  };
}
