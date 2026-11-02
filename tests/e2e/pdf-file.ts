import { PDFDocument, PDFName, PDFRawStream, StandardFonts } from "pdf-lib";

export async function labeledPdf(pageCount = 2): Promise<Buffer> {
  const document = await PDFDocument.create();
  const font = await document.embedFont(StandardFonts.Helvetica);
  for (let index = 0; index < pageCount; index += 1) {
    const page = document.addPage([300, 400]);
    page.drawText(`Page ${index + 1}`, { x: 40, y: 200, size: 24, font });
  }
  return Buffer.from(await document.save());
}

export async function bulkyPdf(width: number, height: number): Promise<Buffer> {
  const rgb = new Uint8Array(width * height * 3);
  rgb.fill(120);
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
  const imageRef = document.context.register(PDFRawStream.of(dict, rgb));
  page.node.set(PDFName.of("Resources"), document.context.obj({ XObject: { Im0: imageRef } }));
  const content = document.context.stream(`q ${width} 0 0 ${height} 0 0 cm /Im0 Do Q`);
  page.node.set(PDFName.of("Contents"), document.context.register(content));
  return Buffer.from(await document.save({ useObjectStreams: false }));
}

export const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);
