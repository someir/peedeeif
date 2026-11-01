import { PDFDocument, PDFImage } from "pdf-lib";

import { combinedSizeError } from "@/lib/pdf/merge";

export interface ImagePageInput {
  bytes: Uint8Array;
  kind: "png" | "jpg";
}

export interface ImagePdfOptions {
  pageSize: "fit" | "a4" | "letter";
  orientation: "portrait" | "landscape";
  margin: number;
}

const PAPER = {
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 },
} as const;

export async function imagesToPdf(
  images: readonly ImagePageInput[],
  options: ImagePdfOptions,
): Promise<{ ok: true; bytes: Uint8Array } | { ok: false; message: string }> {
  if (images.length === 0) {
    return { ok: false, message: "Add at least one image." };
  }
  if (!Number.isFinite(options.margin) || options.margin < 0) {
    return { ok: false, message: "Margin cannot be negative." };
  }
  const tooBig = combinedSizeError(images.map((image) => image.bytes.byteLength));
  if (tooBig) {
    return { ok: false, message: tooBig };
  }

  const document = await PDFDocument.create();
  for (const image of images) {
    const embedded = await embed(document, image);
    if (!embedded.ok) {
      return embedded;
    }
    const box = pageBox(options, embedded.image.width, embedded.image.height);
    const page = document.addPage([box.width, box.height]);
    const placed = place(box.width, box.height, embedded.image.width, embedded.image.height, options.margin);
    if (!placed.ok) {
      return placed;
    }
    page.drawImage(embedded.image, placed.rect);
  }

  return { ok: true, bytes: await document.save() };
}

async function embed(
  document: PDFDocument,
  image: ImagePageInput,
): Promise<{ ok: true; image: PDFImage } | { ok: false; message: string }> {
  if (image.bytes.byteLength === 0) {
    return { ok: false, message: "We could not read that image." };
  }
  try {
    const embedded = image.kind === "png" ? await document.embedPng(image.bytes) : await document.embedJpg(image.bytes);
    return { ok: true, image: embedded };
  } catch {
    return { ok: false, message: "We could not read that image." };
  }
}

function pageBox(
  options: ImagePdfOptions,
  imageWidth: number,
  imageHeight: number,
): { width: number; height: number } {
  if (options.pageSize === "fit") {
    return {
      width: imageWidth + options.margin * 2,
      height: imageHeight + options.margin * 2,
    };
  }
  const paper = PAPER[options.pageSize];
  if (options.orientation === "landscape") {
    return { width: paper.height, height: paper.width };
  }
  return paper;
}

function place(
  pageWidth: number,
  pageHeight: number,
  imageWidth: number,
  imageHeight: number,
  margin: number,
): { ok: true; rect: { x: number; y: number; width: number; height: number } } | { ok: false; message: string } {
  const maxWidth = pageWidth - margin * 2;
  const maxHeight = pageHeight - margin * 2;
  if (maxWidth <= 0 || maxHeight <= 0) {
    return { ok: false, message: "The margin is too large for this page." };
  }
  const scale = Math.min(maxWidth / imageWidth, maxHeight / imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  return {
    ok: true,
    rect: {
      x: (pageWidth - width) / 2,
      y: (pageHeight - height) / 2,
      width,
      height,
    },
  };
}
