import { PDFDocument } from "pdf-lib";

export interface SignaturePlacement {
  pages: readonly number[];
  x: number;
  y: number;
  width: number;
  height: number;
}

export async function embedSignature(
  source: Uint8Array,
  png: Uint8Array,
  placement: SignaturePlacement,
): Promise<Uint8Array> {
  if (png.byteLength === 0) {
    throw new Error("The signature image is empty.");
  }
  if (!Number.isFinite(placement.width) || !Number.isFinite(placement.height) || placement.width <= 0 || placement.height <= 0) {
    throw new Error("The signature size has to be greater than 0.");
  }
  if (placement.pages.length === 0) {
    throw new Error("Choose at least one page.");
  }
  const document = await PDFDocument.load(source);
  const pageCount = document.getPageCount();
  for (const pageNumber of placement.pages) {
    if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > pageCount) {
      throw new Error("That page is outside this PDF.");
    }
  }
  let image;
  try {
    image = await document.embedPng(png);
  } catch {
    throw new Error("We could not read that signature.");
  }
  const selected = new Set(placement.pages);
  document.getPages().forEach((page, index) => {
    if (!selected.has(index + 1)) {
      return;
    }
    page.drawImage(image, {
      x: placement.x,
      y: placement.y,
      width: placement.width,
      height: placement.height,
    });
  });
  return document.save();
}
