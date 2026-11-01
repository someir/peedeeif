import { openPdfDocument } from "@/lib/pdf/render/open-pdf";
import { yieldBetweenPages } from "@/lib/pdf/render/yield-pages";

export async function renderPagePreviews(
  bytes: Uint8Array,
  signal: AbortSignal,
  onProgress: (percent: number) => void,
): Promise<string[]> {
  const pdf = await openPdfDocument(bytes);
  const urls: string[] = [];

  try {
    await yieldBetweenPages(pdf.pageCount, signal, async (pageNumber) => {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 0.35 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.ceil(viewport.width));
      canvas.height = Math.max(1, Math.ceil(viewport.height));
      await page.render({ canvas, viewport }).promise;
      urls.push(canvas.toDataURL("image/png"));
      onProgress(Math.round((pageNumber / pdf.pageCount) * 100));
    });
  } finally {
    await pdf.destroy();
  }

  return urls;
}
