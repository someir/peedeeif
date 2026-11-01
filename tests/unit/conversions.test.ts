import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { PDFDocument } from "pdf-lib";

import { corruptPdf, labeledPdf } from "@/lib/pdf/__fixtures__/samples";
import { imagesToPdf } from "@/lib/pdf/image-to-pdf";
import { canvasSize } from "@/lib/pdf/pdf-to-image";
import { setPdfWorkerSrc } from "@/lib/pdf/render/open-pdf";
import { imageRoute } from "@/lib/pdf/render/prepare-image";
import { SCANNED_PDF_MESSAGE, extractPdfText } from "@/lib/pdf/render/pdf-to-text";

const nodeRequire = createRequire(path.join(process.cwd(), "package.json"));
setPdfWorkerSrc(pathToFileURL(nodeRequire.resolve("pdfjs-dist/legacy/build/pdf.worker.mjs")).href);

const TINY_PNG = Uint8Array.from(
  Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  ),
);

const never = new AbortController().signal;

describe("imagesToPdf", () => {
  it("builds a one-page PDF from a PNG", async () => {
    const result = await imagesToPdf([{ bytes: TINY_PNG, kind: "png" }], {
      pageSize: "a4",
      orientation: "portrait",
      margin: 24,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect((await PDFDocument.load(result.bytes)).getPageCount()).toBe(1);
    }
  });

  it("rejects an empty list", async () => {
    const result = await imagesToPdf([], { pageSize: "fit", orientation: "portrait", margin: 0 });
    expect(result).toEqual({ ok: false, message: "Add at least one image." });
  });

  it("rejects a negative margin", async () => {
    const result = await imagesToPdf([{ bytes: TINY_PNG, kind: "png" }], {
      pageSize: "letter",
      orientation: "landscape",
      margin: -4,
    });
    expect(result.ok).toBe(false);
  });

  it("rejects a corrupt image", async () => {
    const result = await imagesToPdf([{ bytes: new Uint8Array([1, 2, 3]), kind: "jpg" }], {
      pageSize: "fit",
      orientation: "portrait",
      margin: 0,
    });
    expect(result).toEqual({ ok: false, message: "We could not read that image." });
  });
});

describe("canvasSize", () => {
  it("scales a normal page", () => {
    expect(canvasSize(200, 300, 2)).toEqual({ ok: true, width: 400, height: 600 });
  });

  it("rejects a scale outside 1x to 3x", () => {
    expect(canvasSize(200, 300, 4).ok).toBe(false);
  });

  it("rejects a canvas that would be too large", () => {
    const result = canvasSize(3000, 3000, 3);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toMatch(/smaller scale/);
    }
  });
});

describe("image routes", () => {
  it("sends WebP, GIF and BMP through the canvas", () => {
    expect(imageRoute("a.webp", "image/webp")).toBe("canvas");
    expect(imageRoute("a.gif", "")).toBe("canvas");
    expect(imageRoute("a.bmp", "image/bmp")).toBe("canvas");
  });

  it("keeps PNG and JPG for direct embedding", () => {
    expect(imageRoute("a.png", "")).toBe("png");
    expect(imageRoute("a.jpeg", "image/jpeg")).toBe("jpg");
  });

  it("refuses HEIC and unknown types", () => {
    expect(imageRoute("photo.heic", "")).toBe("heic");
    expect(imageRoute("notes.txt", "text/plain")).toBe("unsupported");
  });
});

describe("extractPdfText", () => {
  it("reads the label from a generated PDF", async () => {
    const source = await labeledPdf(["Hello page"]);
    const result = await extractPdfText(source, true, never);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.text).toContain("Hello page");
      expect(result.text).toContain("--- Page 1 ---");
    }
  }, 20000);

  it("says a page with no text looks scanned", async () => {
    const document = await PDFDocument.create();
    document.addPage();
    const result = await extractPdfText(await document.save(), false, never);
    expect(result).toEqual({ ok: false, message: SCANNED_PDF_MESSAGE });
  });

  it("rejects a corrupt file", async () => {
    await expect(extractPdfText(corruptPdf(), false, never)).rejects.toThrow();
  });
});
