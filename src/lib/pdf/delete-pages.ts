import { PDFDocument } from "pdf-lib";

export async function deletePages(
  sourceBytes: Uint8Array,
  pageNumbers: readonly number[],
): Promise<{ ok: true; bytes: Uint8Array } | { ok: false; message: string }> {
  const source = await PDFDocument.load(sourceBytes);
  const total = source.getPageCount();
  const removing = new Set(pageNumbers);
  for (const pageNumber of removing) {
    if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > total) {
      return { ok: false, message: "That page is outside this PDF." };
    }
  }
  if (removing.size >= total) {
    return { ok: false, message: "At least one page has to stay." };
  }
  const keep = Array.from({ length: total }, (_, index) => index + 1).filter(
    (pageNumber) => !removing.has(pageNumber),
  );
  const output = await PDFDocument.create();
  const copied = await output.copyPages(
    source,
    keep.map((pageNumber) => pageNumber - 1),
  );
  for (const page of copied) {
    output.addPage(page);
  }
  return { ok: true, bytes: await output.save() };
}
