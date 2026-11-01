export async function renderTextPng(
  text: string,
  fontSize: number,
  color: string,
): Promise<Uint8Array> {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas is not available.");
  }
  const size = Math.max(8, fontSize);
  context.font = `${size}px sans-serif`;
  const width = Math.ceil(context.measureText(text).width) + 8;
  const height = Math.ceil(size * 1.4);
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  context.font = `${size}px sans-serif`;
  context.fillStyle = color;
  context.fillText(text, 4, size);
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/png");
  });
  if (!blob) {
    throw new Error("Could not draw that text.");
  }
  return new Uint8Array(await blob.arrayBuffer());
}
