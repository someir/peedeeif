import { openPdfDocument } from "@/lib/pdf/render/open-pdf";
import { yieldBetweenPages } from "@/lib/pdf/render/yield-pages";

export const SCANNED_PDF_MESSAGE =
  "This PDF looks scanned. Text recognition (OCR) is not available.";

export async function extractPdfText(
  source: Uint8Array,
  separators: boolean,
  signal: AbortSignal,
  onProgress?: (percent: number) => void,
): Promise<{ ok: true; text: string } | { ok: false; message: string }> {
  const pdf = await openPdfDocument(source);
  const parts: string[] = [];
  let found = false;
  try {
    await yieldBetweenPages(pdf.pageCount, signal, async (pageNumber) => {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const text = content.items
        .map((item) => ("str" in item && typeof item.str === "string" ? item.str : ""))
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (text.length > 0) {
        found = true;
      }
      parts.push(separators ? `--- Page ${pageNumber} ---\n${text}` : text);
      onProgress?.(Math.round((pageNumber / pdf.pageCount) * 100));
    });
  } finally {
    await pdf.destroy();
  }
  if (!found) {
    return { ok: false, message: SCANNED_PDF_MESSAGE };
  }
  return { ok: true, text: parts.join("\n\n") };
}
