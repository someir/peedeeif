import { degrees, PDFDocument } from "pdf-lib";

export type Turn = "left" | "right" | "half";

const DELTA: Record<Turn, number> = {
  left: 270,
  right: 90,
  half: 180,
};

export async function rotatePages(
  sourceBytes: Uint8Array,
  turn: Turn,
  pageNumbers: readonly number[],
): Promise<Uint8Array> {
  const document = await PDFDocument.load(sourceBytes);
  const pageCount = document.getPageCount();
  for (const pageNumber of pageNumbers) {
    if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > pageCount) {
      throw new Error("That page is outside this PDF.");
    }
  }
  const selected = new Set(pageNumbers);
  document.getPages().forEach((page, index) => {
    const pageNumber = index + 1;
    if (!selected.has(pageNumber)) {
      return;
    }
    const next = (page.getRotation().angle + DELTA[turn]) % 360;
    page.setRotation(degrees(next));
  });
  return document.save();
}
