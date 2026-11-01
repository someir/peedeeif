interface PdfjsLoader {
  getDocument: typeof import("pdfjs-dist").getDocument;
  GlobalWorkerOptions: { workerSrc: string };
}

let workerConfigured = false;
let workerOverride: string | null = null;

export function setPdfWorkerSrc(src: string): void {
  workerOverride = src;
  workerConfigured = false;
}

async function loadPdfjs(): Promise<PdfjsLoader> {
  // Node cannot run the browser build. Tests set a file URL and use the legacy build.
  const pdfjs: PdfjsLoader = workerOverride
    ? ((await import("pdfjs-dist/legacy/build/pdf.mjs")) as PdfjsLoader)
    : await import("pdfjs-dist");
  if (!workerConfigured) {
    pdfjs.GlobalWorkerOptions.workerSrc =
      workerOverride ??
      new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
    workerConfigured = true;
  }
  return pdfjs;
}

export async function openPdfDocument(bytes: Uint8Array): Promise<{
  pageCount: number;
  getPage: (pageNumber: number) => Promise<import("pdfjs-dist").PDFPageProxy>;
  destroy: () => Promise<void>;
}> {
  const { getDocument } = await loadPdfjs();
  const task = getDocument({
    data: new Uint8Array(bytes),
    disableWorkerRendering: true,
    standardFontDataUrl: workerOverride
      ? new URL("../../standard_fonts/", workerOverride).href
      : "/standard_fonts/",
  });
  const pdf = await task.promise;
  return {
    pageCount: pdf.numPages,
    getPage: (pageNumber) => pdf.getPage(pageNumber),
    destroy: () => task.destroy(),
  };
}
