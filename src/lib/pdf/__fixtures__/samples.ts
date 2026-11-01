import { PDFDocument, StandardFonts } from "pdf-lib";

export async function labeledPdf(labels: readonly string[]): Promise<Uint8Array> {
  const document = await PDFDocument.create();
  const font = await document.embedFont(StandardFonts.Helvetica);

  for (const label of labels) {
    const page = document.addPage([300, 400]);
    page.drawText(label, { x: 40, y: 340, size: 18, font });
  }

  return document.save();
}

export function encryptMarkerPdf(): Uint8Array {
  return new TextEncoder().encode(
    "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\ntrailer<</Root 1 0 R/Encrypt 9 0 R>>\n%%EOF\n",
  );
}

export function corruptPdf(): Uint8Array {
  return new TextEncoder().encode("this is not a pdf");
}
