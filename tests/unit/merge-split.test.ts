import { PDFDocument } from "pdf-lib";

import { COMBINED_TOO_LARGE_MESSAGE } from "@/lib/files/limits";
import { labeledPdf } from "@/lib/pdf/__fixtures__/samples";
import { combinedSizeError, mergePdfs } from "@/lib/pdf/merge";
import { extractPageGroups } from "@/lib/pdf/split";

async function pageCount(bytes: Uint8Array): Promise<number> {
  const document = await PDFDocument.load(bytes);
  return document.getPageCount();
}

describe("mergePdfs", () => {
  it("joins pages in the given order", async () => {
    const first = await labeledPdf(["A"]);
    const second = await labeledPdf(["B", "C"]);
    const result = await mergePdfs([first, second]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(await pageCount(result.bytes)).toBe(3);
    }
  });

  it("asks for two PDFs", async () => {
    const only = await labeledPdf(["A"]);
    const result = await mergePdfs([only]);
    expect(result).toEqual({ ok: false, message: "Add at least two PDFs." });
  });

  it("refuses a combined size over 150 MB", () => {
    expect(combinedSizeError([100 * 1024 * 1024, 60 * 1024 * 1024])).toBe(
      COMBINED_TOO_LARGE_MESSAGE,
    );
  });
});

describe("extractPageGroups", () => {
  it("writes one PDF for a single group and several for many groups", async () => {
    const source = await labeledPdf(["1", "2", "3", "4"]);
    const one = await extractPageGroups(source, [[1, 2, 3]], "notes.pdf");
    expect(one).toHaveLength(1);
    expect(one[0]?.name).toBe("notes-split.pdf");
    expect(await pageCount(one[0]?.bytes ?? new Uint8Array())).toBe(3);

    const many = await extractPageGroups(source, [[1], [4]], "notes.pdf");
    expect(many.map((file) => file.name)).toEqual(["notes-split-1.pdf", "notes-split-2.pdf"]);
    expect(await pageCount(many[1]?.bytes ?? new Uint8Array())).toBe(1);
  });

  it("rejects a page index the source does not have", async () => {
    const source = await labeledPdf(["1"]);
    await expect(extractPageGroups(source, [[4]], "notes.pdf")).rejects.toThrow();
  });

  it("rejects an empty group", async () => {
    const source = await labeledPdf(["1"]);
    await expect(extractPageGroups(source, [[]], "notes.pdf")).rejects.toThrow();
  });
});
