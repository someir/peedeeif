import { PDFDocument } from "pdf-lib";

export const ENCRYPTED_PDF_MESSAGE =
  "This PDF is password protected. Unlocking is not available in this version.";
export const CORRUPT_PDF_MESSAGE =
  "We could not read this PDF. It may be damaged.";

export type PdfLoadResult =
  | { ok: true; pageCount: number }
  | { ok: false; reason: "encrypted" | "corrupt"; message: string };

function hasEncryptEntry(bytes: Uint8Array): boolean {
  const head = bytes.subarray(0, Math.min(bytes.length, 8000));
  const tail =
    bytes.length > 8000 ? bytes.subarray(bytes.length - 8000) : new Uint8Array();
  const sample = new Uint8Array(head.length + tail.length);
  sample.set(head, 0);
  sample.set(tail, head.length);
  return new TextDecoder("latin1").decode(sample).includes("/Encrypt");
}

export async function loadPdf(bytes: Uint8Array): Promise<PdfLoadResult> {
  if (hasEncryptEntry(bytes)) {
    return { ok: false, reason: "encrypted", message: ENCRYPTED_PDF_MESSAGE };
  }

  try {
    const document = await PDFDocument.load(bytes);
    return { ok: true, pageCount: document.getPageCount() };
  } catch {
    return { ok: false, reason: "corrupt", message: CORRUPT_PDF_MESSAGE };
  }
}
