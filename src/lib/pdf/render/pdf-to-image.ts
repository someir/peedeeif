import { downloadName } from "@/lib/files/safe-name";
import { canvasSize } from "@/lib/pdf/pdf-to-image";
import { openPdfDocument } from "@/lib/pdf/render/open-pdf";
import { yieldBetweenPages } from "@/lib/pdf/render/yield-pages";
import type { NamedFile } from "@/lib/pdf/split";

export interface PdfImageOptions {
  scale: 1 | 2 | 3;
  kind: "png" | "jpg";
  pages: readonly number[];
  baseName: string;
  signal: AbortSignal;
  onProgress: (percent: number) => void;
}

export async function renderPdfImages(source: Uint8Array, options: PdfImageOptions): Promise<NamedFile[]> {
  if (options.pages.length === 0) {
    throw new Error("Select at least one page.");
  }
  const pdf = await openPdfDocument(source);
  const files: NamedFile[] = [];
  try {
    for (const pageNumber of options.pages) {
      if (pageNumber < 1 || pageNumber > pdf.pageCount) {
        throw new Error(`Page ${pageNumber} is outside this PDF.`);
      }
    }
    await yieldBetweenPages(options.pages.length, options.signal, async (index) => {
      const pageNumber = options.pages[index - 1];
      if (pageNumber === undefined) {
        throw new Error("Select at least one page.");
      }
      const page = await pdf.getPage(pageNumber);
      const base = page.getViewport({ scale: 1 });
      const sized = canvasSize(base.width, base.height, options.scale);
      if (!sized.ok) {
        throw new Error(sized.message);
      }
      const viewport = page.getViewport({ scale: options.scale });
      const canvas = document.createElement("canvas");
      canvas.width = sized.width;
      canvas.height = sized.height;
      await page.render({ canvas, viewport }).promise;
      const bytes = await canvasBytes(canvas, options.kind);
      const extension = options.kind === "jpg" ? "jpg" : "png";
      files.push({
        name: downloadName(options.baseName, `page-${pageNumber}`, extension),
        bytes,
      });
      options.onProgress(Math.round((index / options.pages.length) * 100));
    });
  } finally {
    await pdf.destroy();
  }
  return files;
}

function canvasBytes(canvas: HTMLCanvasElement, kind: "png" | "jpg"): Promise<Uint8Array> {
  const type = kind === "jpg" ? "image/jpeg" : "image/png";
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("We could not draw this page."));
          return;
        }
        void blob.arrayBuffer().then((buffer) => resolve(new Uint8Array(buffer)));
      },
      type,
      0.85,
    );
  });
}
