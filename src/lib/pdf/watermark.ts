import { degrees, PDFDocument, PDFImage, rgb, StandardFonts } from "pdf-lib";

export interface WatermarkOptions {
  text: string;
  fontSize: number;
  opacity: number;
  color: { r: number; g: number; b: number };
  rotation: number;
  tiled: boolean;
  pages: readonly number[];
}

export async function addTextWatermark(
  sourceBytes: Uint8Array,
  options: WatermarkOptions,
): Promise<Uint8Array> {
  if (options.text.trim().length === 0) {
    throw new Error("Enter watermark text.");
  }
  if (/[^\u0000-\u00ff]/.test(options.text)) {
    throw new Error("This watermark needs a canvas image. The browser will draw it.");
  }
  const document = await PDFDocument.load(sourceBytes);
  const font = await document.embedFont(StandardFonts.Helvetica);
  const selected = new Set(options.pages);

  document.getPages().forEach((page, index) => {
    if (!selected.has(index + 1)) {
      return;
    }
    const width = page.getWidth();
    const height = page.getHeight();
    const textWidth = font.widthOfTextAtSize(options.text, options.fontSize);
    const spots = options.tiled
      ? tiledSpots(width, height, textWidth, options.fontSize)
      : [{ x: (width - textWidth) / 2, y: height / 2 }];
    for (const spot of spots) {
      page.drawText(options.text, {
        x: spot.x,
        y: spot.y,
        size: options.fontSize,
        font,
        opacity: options.opacity,
        rotate: degrees(options.rotation),
        color: rgb(options.color.r, options.color.g, options.color.b),
      });
    }
  });

  return document.save();
}

export interface ImageWatermarkOptions {
  pages: readonly number[];
  opacity: number;
  width: number;
  tiled: boolean;
  kind: "png" | "jpg";
}

export async function addImageWatermark(
  sourceBytes: Uint8Array,
  imageBytes: Uint8Array,
  options: ImageWatermarkOptions,
): Promise<Uint8Array> {
  if (imageBytes.byteLength === 0) {
    throw new Error("The image is empty.");
  }
  if (!Number.isFinite(options.width) || options.width <= 0) {
    throw new Error("Image width must be greater than 0.");
  }
  const document = await PDFDocument.load(sourceBytes);
  let image: PDFImage;
  try {
    image = options.kind === "png" ? await document.embedPng(imageBytes) : await document.embedJpg(imageBytes);
  } catch {
    throw new Error("We could not read that image.");
  }
  const selected = new Set(options.pages);
  const height = (image.height / image.width) * options.width;

  document.getPages().forEach((page, index) => {
    if (!selected.has(index + 1)) {
      return;
    }
    const spots = options.tiled
      ? tiledSpots(page.getWidth(), page.getHeight(), options.width, height)
      : [{ x: (page.getWidth() - options.width) / 2, y: (page.getHeight() - height) / 2 }];
    for (const spot of spots) {
      page.drawImage(image, {
        x: spot.x,
        y: spot.y,
        width: options.width,
        height,
        opacity: options.opacity,
      });
    }
  });

  return document.save();
}

function tiledSpots(
  width: number,
  height: number,
  textWidth: number,
  fontSize: number,
): { x: number; y: number }[] {
  const spots: { x: number; y: number }[] = [];
  const stepX = Math.max(textWidth + 24, 80);
  const stepY = Math.max(fontSize + 24, 48);
  for (let y = 24; y < height; y += stepY) {
    for (let x = 24; x < width; x += stepX) {
      spots.push({ x, y });
    }
  }
  return spots;
}
