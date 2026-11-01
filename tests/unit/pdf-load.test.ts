import { corruptPdf, encryptMarkerPdf, labeledPdf } from "@/lib/pdf/__fixtures__/samples";
import { CORRUPT_PDF_MESSAGE, ENCRYPTED_PDF_MESSAGE, loadPdf } from "@/lib/pdf/load";

describe("loadPdf", () => {
  it("counts pages in a normal PDF", async () => {
    const bytes = await labeledPdf(["One", "Two"]);
    const result = await loadPdf(bytes);
    expect(result).toEqual({ ok: true, pageCount: 2 });
  });

  it("reports a password-protected PDF", async () => {
    const result = await loadPdf(encryptMarkerPdf());
    expect(result).toEqual({
      ok: false,
      reason: "encrypted",
      message: ENCRYPTED_PDF_MESSAGE,
    });
  });

  it("reports a file that cannot be read", async () => {
    const result = await loadPdf(corruptPdf());
    expect(result).toEqual({
      ok: false,
      reason: "corrupt",
      message: CORRUPT_PDF_MESSAGE,
    });
  });
});
