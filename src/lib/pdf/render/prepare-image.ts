export type PreparedImage =
  | { ok: true; bytes: Uint8Array; kind: "png" | "jpg" }
  | { ok: false; message: string };

const UNSUPPORTED = "This image type is not supported. Use JPG, PNG, WebP, GIF or BMP.";

export function imageRoute(name: string, type: string): "png" | "jpg" | "canvas" | "heic" | "unsupported" {
  const lower = name.toLowerCase();
  if (type === "image/heic" || type === "image/heif" || lower.endsWith(".heic") || lower.endsWith(".heif")) {
    return "heic";
  }
  if (type === "image/png" || lower.endsWith(".png")) {
    return "png";
  }
  if (type === "image/jpeg" || lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
    return "jpg";
  }
  if (
    type === "image/webp" ||
    type === "image/gif" ||
    type === "image/bmp" ||
    lower.endsWith(".webp") ||
    lower.endsWith(".gif") ||
    lower.endsWith(".bmp")
  ) {
    return "canvas";
  }
  return "unsupported";
}

export async function prepareImage(file: File): Promise<PreparedImage> {
  const route = imageRoute(file.name, file.type);
  if (route === "heic") {
    return { ok: false, message: "HEIC images are not supported." };
  }
  if (route === "unsupported") {
    return { ok: false, message: UNSUPPORTED };
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (route === "png" || route === "jpg") {
    return { ok: true, bytes, kind: route };
  }
  try {
    return { ok: true, bytes: await drawToPng(file), kind: "png" };
  } catch {
    return { ok: false, message: UNSUPPORTED };
  }
}

async function drawToPng(file: File): Promise<Uint8Array> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error(UNSUPPORTED);
  }
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/png");
  });
  if (!blob) {
    throw new Error(UNSUPPORTED);
  }
  return new Uint8Array(await blob.arrayBuffer());
}
