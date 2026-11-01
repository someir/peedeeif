import { PDFDict, PDFDocument, PDFName, PDFRawStream } from "pdf-lib";

import { encodeJpeg } from "@/lib/pdf/jpeg";

export const ALREADY_SMALL_MESSAGE = "This file is already well compressed.";

export interface JpegPage {
  width: number;
  height: number;
  jpeg: Uint8Array;
}

export function preferSmaller(
  original: Uint8Array,
  next: Uint8Array,
): { bytes: Uint8Array; usedOriginal: boolean; savedPercent: number } {
  if (next.byteLength >= original.byteLength) {
    return { bytes: original, usedOriginal: true, savedPercent: 0 };
  }
  return {
    bytes: next,
    usedOriginal: false,
    savedPercent: Math.round((1 - next.byteLength / original.byteLength) * 100),
  };
}

export async function compressKeepText(source: Uint8Array): Promise<Uint8Array> {
  const loaded = await PDFDocument.load(source, { updateMetadata: false });
  const output = await PDFDocument.create({ updateMetadata: false });
  const copied = await output.copyPages(loaded, loaded.getPageIndices());
  for (const page of copied) {
    output.addPage(page);
  }
  const info = output.context.lookup(output.context.trailerInfo.Info);
  if (info instanceof PDFDict) {
    for (const key of ["Title", "Author", "Subject", "Keywords", "Creator", "Producer"]) {
      info.delete(PDFName.of(key));
    }
  }
  return output.save({ useObjectStreams: true });
}

export async function rebuildJpegPdf(pages: readonly JpegPage[]): Promise<Uint8Array> {
  if (pages.length === 0) {
    throw new Error("This PDF has no pages.");
  }
  const document = await PDFDocument.create({ updateMetadata: false });
  for (const page of pages) {
    const image = await document.embedJpg(page.jpeg);
    const pdfPage = document.addPage([page.width, page.height]);
    pdfPage.drawImage(image, { x: 0, y: 0, width: page.width, height: page.height });
  }
  return document.save({ useObjectStreams: false });
}

export async function jpegFromRgb(
  width: number,
  height: number,
  rgb: Uint8Array,
  quality: number,
): Promise<Uint8Array> {
  if (width < 1 || height < 1 || rgb.byteLength < width * height * 3) {
    throw new Error("We could not draw this page.");
  }
  if (!Number.isFinite(quality) || quality <= 0 || quality > 1) {
    throw new Error("Choose a quality from the slider.");
  }
  return encodeJpeg(width, height, rgb, quality);
}

export async function bulkyImagePdf(): Promise<{
  bytes: Uint8Array;
  rgb: Uint8Array;
  width: number;
  height: number;
}> {
  const width = 160;
  const height = 160;
  const rgb = new Uint8Array(width * height * 3);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 3;
      rgb[offset] = Math.round((x / width) * 255);
      rgb[offset + 1] = Math.round((y / height) * 255);
      rgb[offset + 2] = 90;
    }
  }
  const document = await PDFDocument.create();
  const page = document.addPage([width, height]);
  const dict = document.context.obj({
    Type: "XObject",
    Subtype: "Image",
    Width: width,
    Height: height,
    ColorSpace: "DeviceRGB",
    BitsPerComponent: 8,
  });
  const stream = PDFRawStream.of(dict, rgb);
  const imageRef = document.context.register(stream);
  page.node.set(
    PDFName.of("Resources"),
    document.context.obj({ XObject: { Im0: imageRef } }),
  );
  const content = document.context.stream("q 160 0 0 160 0 0 cm /Im0 Do Q");
  page.node.set(PDFName.of("Contents"), document.context.register(content));
  return { bytes: await document.save({ useObjectStreams: false }), rgb, width, height };
}
