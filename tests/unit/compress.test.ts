import { PDFDocument } from "pdf-lib";

import { labeledPdf } from "@/lib/pdf/__fixtures__/samples";
import {
  ALREADY_SMALL_MESSAGE,
  bulkyImagePdf,
  compressKeepText,
  jpegFromRgb,
  preferSmaller,
  rebuildJpegPdf,
} from "@/lib/pdf/compress";

describe("preferSmaller", () => {
  it("keeps a result that is smaller and reports the percentage", () => {
    const original = new Uint8Array(100);
    const next = new Uint8Array(40);
    expect(preferSmaller(original, next)).toEqual({ bytes: next, usedOriginal: false, savedPercent: 60 });
  });

  it("offers the original when the new file is not smaller", () => {
    const original = new Uint8Array([1, 2, 3]);
    const next = new Uint8Array([1, 2, 3, 4]);
    const result = preferSmaller(original, next);
    expect(result.usedOriginal).toBe(true);
    expect(result.bytes).toBe(original);
    expect(ALREADY_SMALL_MESSAGE.length).toBeGreaterThan(0);
  });

  it("treats an equal size as already compressed", () => {
    const original = new Uint8Array(8);
    expect(preferSmaller(original, new Uint8Array(8)).usedOriginal).toBe(true);
  });
});

describe("compress", () => {
  it("keeps the pages when cleaning a PDF", async () => {
    const source = await labeledPdf(["A", "B"]);
    const bytes = await compressKeepText(source);
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
  });

  it("rejects an empty JPEG rebuild", async () => {
    await expect(rebuildJpegPdf([])).rejects.toThrow(/no pages/);
  });

  it("rejects a quality outside the slider", async () => {
    await expect(jpegFromRgb(2, 2, new Uint8Array(12), 0)).rejects.toThrow(/quality/);
  });

  it("shrinks a PDF that contains a large raw image", async () => {
    const fixture = await bulkyImagePdf();
    const jpeg = await jpegFromRgb(fixture.width, fixture.height, fixture.rgb, 0.45);
    const smaller = await rebuildJpegPdf([
      { width: fixture.width, height: fixture.height, jpeg },
    ]);
    expect(smaller.byteLength).toBeLessThan(fixture.bytes.byteLength);
    expect((await PDFDocument.load(smaller)).getPageCount()).toBe(1);
  });
});
