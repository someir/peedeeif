import { yieldBetweenPages } from "@/lib/pdf/render/yield-pages";

let workerConfigured = false;

async function loadPdfjs(): Promise<typeof import("pdfjs-dist")> {
  const pdfjs = await import("pdfjs-dist");
  if (!workerConfigured && typeof window !== "undefined") {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url,
    ).toString();
    workerConfigured = true;
  }
  return pdfjs;
}

export async function renderPagePreviews(
  bytes: Uint8Array,
  signal: AbortSignal,
  onProgress: (percent: number) => void,
): Promise<string[]> {
  const { getDocument } = await loadPdfjs();
  const task = getDocument({
    data: new Uint8Array(bytes),
    disableWorkerRendering: true,
  });
  const pdf = await task.promise;
  const urls: string[] = [];

  try {
    await yieldBetweenPages(pdf.numPages, signal, async (pageNumber) => {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 0.35 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.ceil(viewport.width));
      canvas.height = Math.max(1, Math.ceil(viewport.height));
      await page.render({ canvas, viewport }).promise;
      urls.push(canvas.toDataURL("image/png"));
      onProgress(Math.round((pageNumber / pdf.numPages) * 100));
    });
  } finally {
    await task.destroy();
  }

  return urls;
}
