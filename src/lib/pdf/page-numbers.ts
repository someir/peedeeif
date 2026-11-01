import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export type NumberFormat = "number" | "page" | "of";
export type NumberPlace =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export interface PageNumberOptions {
  format: NumberFormat;
  place: NumberPlace;
  start: number;
  skipFirst: boolean;
  fontSize: number;
  margin: number;
}

function label(format: NumberFormat, number: number, total: number): string {
  if (format === "page") {
    return `Page ${number}`;
  }
  if (format === "of") {
    return `${number} of ${total}`;
  }
  return String(number);
}

function origin(
  place: NumberPlace,
  width: number,
  height: number,
  textWidth: number,
  fontSize: number,
  margin: number,
): { x: number; y: number } {
  const y = place.startsWith("top") ? height - margin - fontSize : margin;
  const x = place.endsWith("left")
    ? margin
    : place.endsWith("right")
      ? width - margin - textWidth
      : (width - textWidth) / 2;
  return { x, y };
}

export function needsCanvasText(text: string): boolean {
  return /[^\u0000-\u00ff]/.test(text);
}

export async function addPageNumbers(
  sourceBytes: Uint8Array,
  options: PageNumberOptions,
): Promise<Uint8Array> {
  if (!Number.isFinite(options.fontSize) || options.fontSize <= 0) {
    throw new Error("Font size must be greater than 0.");
  }
  if (!Number.isFinite(options.margin) || options.margin < 0) {
    throw new Error("Margin cannot be negative.");
  }
  const document = await PDFDocument.load(sourceBytes);
  const font = await document.embedFont(StandardFonts.Helvetica);
  const pages = document.getPages();
  let number = options.start;

  pages.forEach((page, index) => {
    if (options.skipFirst && index === 0) {
      return;
    }
    const text = label(options.format, number, pages.length);
    number += 1;
    if (needsCanvasText(text)) {
      throw new Error("This text needs a canvas image. The browser will draw it.");
    }
    const width = font.widthOfTextAtSize(text, options.fontSize);
    const { x, y } = origin(
      options.place,
      page.getWidth(),
      page.getHeight(),
      width,
      options.fontSize,
      options.margin,
    );
    page.drawText(text, { x, y, size: options.fontSize, font, color: rgb(0.06, 0.09, 0.16) });
  });

  return document.save();
}
