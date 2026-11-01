export const MAX_CANVAS_EDGE = 4096;
export const MAX_CANVAS_PIXELS = 16_000_000;

export function canvasSize(
  width: number,
  height: number,
  scale: number,
): { ok: true; width: number; height: number } | { ok: false; message: string } {
  if (scale !== 1 && scale !== 2 && scale !== 3) {
    return { ok: false, message: "Choose a scale from 1x to 3x." };
  }
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { ok: false, message: "We could not read this page." };
  }
  const nextWidth = Math.ceil(width * scale);
  const nextHeight = Math.ceil(height * scale);
  if (nextWidth > MAX_CANVAS_EDGE || nextHeight > MAX_CANVAS_EDGE || nextWidth * nextHeight > MAX_CANVAS_PIXELS) {
    return { ok: false, message: "That scale is too large for this page. Choose a smaller scale." };
  }
  return { ok: true, width: nextWidth, height: nextHeight };
}
