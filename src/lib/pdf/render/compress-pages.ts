import { jpegFromRgb, rebuildJpegPdf, type JpegPage } from "@/lib/pdf/compress";
import { canvasSize } from "@/lib/pdf/pdf-to-image";
import { openPdfDocument } from "@/lib/pdf/render/open-pdf";
import { yieldBetweenPages } from "@/lib/pdf/render/yield-pages";

export async function compressSmaller(
  source: Uint8Array,
  quality: number,
  signal: AbortSignal,
  onProgress: (percent: number) => void,
): Promise<Uint8Array> {
  const pdf = await openPdfDocument(source);
  const pages: JpegPage[] = [];
  try {
    await yieldBetweenPages(pdf.pageCount, signal, async (pageNumber) => {
      const page = await pdf.getPage(pageNumber);
      const base = page.getViewport({ scale: 1 });
      const scale = fitScale(base.width, base.height);
      const sized = canvasSize(base.width, base.height, scale);
      if (!sized.ok) {
        throw new Error(sized.message);
      }
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = sized.width;
      canvas.height = sized.height;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Canvas is not available.");
      }
      await page.render({ canvas, viewport }).promise;
      const pixels = context.getImageData(0, 0, sized.width, sized.height).data;
      const rgb = new Uint8Array(sized.width * sized.height * 3);
      for (let index = 0; index < sized.width * sized.height; index += 1) {
        rgb[index * 3] = pixels[index * 4] ?? 0;
        rgb[index * 3 + 1] = pixels[index * 4 + 1] ?? 0;
        rgb[index * 3 + 2] = pixels[index * 4 + 2] ?? 0;
      }
      pages.push({
        width: base.width,
        height: base.height,
        jpeg: await jpegFromRgb(sized.width, sized.height, rgb, quality),
      });
      onProgress(Math.round((pageNumber / pdf.pageCount) * 100));
    });
  } finally {
    await pdf.destroy();
  }
  return rebuildJpegPdf(pages);
}

function fitScale(width: number, height: number): 1 | 2 | 3 {
  if (canvasSize(width, height, 1).ok) {
    return 1;
  }
  throw new Error("This page is too large to rebuild.");
}
