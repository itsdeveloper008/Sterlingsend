import type { PdfTool } from "@/features/pdf-tools/catalog";

export function acceptAttr(tool: PdfTool) {
  if (tool.accept === "image") {
    return "image/jpeg,image/png,image/jpg,.jpg,.jpeg,.png";
  }
  if (tool.accept === "pdf-or-image") {
    return "application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png";
  }
  if (tool.accept === "word") {
    return ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  if (tool.accept === "html") {
    return ".html,.htm,text/html";
  }
  return "application/pdf,.pdf";
}

export function acceptHint(tool: PdfTool) {
  if (tool.accept === "image") return "JPG or PNG";
  if (tool.accept === "word") return "DOCX";
  if (tool.accept === "html") return "HTML file or pasted markup";
  if (tool.accept === "pdf-or-image") return "PDF, JPG, or PNG";
  return "PDF";
}

function startsWith(bytes: Uint8Array, sig: number[], at = 0) {
  return sig.every((b, i) => bytes[at + i] === b);
}

function looksLikePdf(head: Uint8Array) {
  // "%PDF-" may sit after a little junk, so look in the first 1 KB.
  return new TextDecoder("latin1").decode(head).includes("%PDF-");
}

function looksLikeImage(head: Uint8Array) {
  return (
    startsWith(head, [0x89, 0x50, 0x4e, 0x47]) || // PNG
    startsWith(head, [0xff, 0xd8, 0xff]) // JPEG
  );
}

/**
 * Checks a picked file really is the kind the tool takes, by its first
 * bytes rather than its name. Returns a message to show, or null if fine.
 */
export async function checkFileForTool(
  file: File,
  tool: PdfTool,
): Promise<string | null> {
  if (file.size === 0) return `${file.name} is empty.`;
  if (tool.accept === "html") return null;
  const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  if (tool.accept === "pdf" && !looksLikePdf(head)) {
    return `${file.name} is not a valid PDF.`;
  }
  if (tool.accept === "image" && !looksLikeImage(head)) {
    return `${file.name} is not a JPG or PNG image.`;
  }
  if (
    tool.accept === "pdf-or-image" &&
    !looksLikePdf(head) &&
    !looksLikeImage(head)
  ) {
    return `${file.name} is not a PDF, JPG or PNG file.`;
  }
  if (tool.accept === "word" && !startsWith(head, [0x50, 0x4b])) {
    return `${file.name} is not a Word (.docx) file.`;
  }
  return null;
}

/** Plain words for errors that would otherwise show code-level text. */
export function friendlyToolError(error: unknown): string {
  if (!(error instanceof Error)) return "Could not process the file.";
  // pdf-lib and pdf.js (PDF to Word, Edit PDF) word damage differently.
  if (
    error instanceof TypeError ||
    /^(InvalidPDFException|FormatError|UnknownErrorException)$/.test(
      error.name,
    ) ||
    /cannot read properties|undefined|null|invalid object|failed to parse|no pdf header|invalid pdf structure|bad xref|xref|trailer|unexpected end/i.test(
      error.message,
    )
  ) {
    return "This file is not a valid PDF, or it is damaged.";
  }
  return error.message;
}
