"use client";

import { useRef, useState, type PointerEvent } from "react";

const field = "min-h-11 rounded-md border border-border bg-card px-3 text-sm";

const STYLES = [
  { id: "script", label: "Script", font: "Segoe Script, cursive" },
  { id: "brush", label: "Brush", font: "Brush Script MT, cursive" },
  { id: "italic", label: "Italic", font: "Palatino Linotype, cursive" },
] as const;

export function SignatureSource({ onPng }: { onPng: (png: Uint8Array | null) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [mode, setMode] = useState<"draw" | "type" | "upload">("draw");
  const [typed, setTyped] = useState("Alex Quinn");
  const [style, setStyle] = useState<(typeof STYLES)[number]["id"]>("script");
  const [includeDate, setIncludeDate] = useState(false);

  function clearCanvas() {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }
    context.clearRect(0, 0, canvas.width, canvas.height);
  }

  function pointer(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    if (event.type === "pointerdown") {
      drawing.current = true;
      context.strokeStyle = "#0F172A";
      context.lineWidth = 3;
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(x, y);
    } else if (event.type === "pointermove" && drawing.current) {
      context.lineTo(x, y);
      context.stroke();
    } else if (event.type === "pointerup" || event.type === "pointerleave") {
      drawing.current = false;
    }
  }

  async function publish(canvas: HTMLCanvasElement) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) {
      onPng(null);
      return;
    }
    onPng(new Uint8Array(await blob.arrayBuffer()));
  }

  async function applyDrawing() {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    await publish(withDate(canvas));
  }

  function withDate(source: HTMLCanvasElement): HTMLCanvasElement {
    if (!includeDate) {
      return source;
    }
    const copy = document.createElement("canvas");
    copy.width = source.width;
    copy.height = source.height + 28;
    const context = copy.getContext("2d");
    if (!context) {
      return source;
    }
    context.drawImage(source, 0, 0);
    context.fillStyle = "#0F172A";
    context.font = "16px sans-serif";
    context.fillText(new Date().toISOString().slice(0, 10), 8, source.height + 18);
    return copy;
  }

  function drawTyped() {
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 140;
    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }
    const chosen = STYLES.find((item) => item.id === style) ?? STYLES[0];
    context.fillStyle = "#0F172A";
    context.font = `48px ${chosen.font}`;
    context.fillText(typed, 12, 84);
    void publish(withDate(canvas));
  }

  async function upload(file: File | undefined) {
    if (!file) {
      onPng(null);
      return;
    }
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    for (let index = 0; index < pixels.data.length; index += 4) {
      const red = pixels.data[index] ?? 0;
      const green = pixels.data[index + 1] ?? 0;
      const blue = pixels.data[index + 2] ?? 0;
      if (red > 245 && green > 245 && blue > 245) {
        pixels.data[index + 3] = 0;
      }
    }
    context.putImageData(pixels, 0, 0);
    await publish(withDate(canvas));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={field} onClick={() => setMode("draw")}>Draw</button>
        <button type="button" className={field} onClick={() => setMode("type")}>Type</button>
        <button type="button" className={field} onClick={() => setMode("upload")}>Upload</button>
      </div>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" checked={includeDate} onChange={(event) => setIncludeDate(event.target.checked)} />
        Add the date
      </label>
      {mode === "draw" ? (
        <div className="flex flex-col gap-2">
          <canvas
            ref={canvasRef}
            width={480}
            height={140}
            className="w-full touch-none rounded-md border border-border bg-card"
            onPointerDown={pointer}
            onPointerMove={pointer}
            onPointerUp={pointer}
            onPointerLeave={pointer}
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={field} onClick={clearCanvas}>Clear</button>
            <button type="button" className={field} onClick={() => void applyDrawing()}>Use drawing</button>
          </div>
        </div>
      ) : null}
      {mode === "type" ? (
        <div className="flex flex-col gap-2">
          <input className={field} value={typed} onChange={(event) => setTyped(event.target.value)} aria-label="Signature text" />
          <div className="flex flex-wrap gap-2">
            {STYLES.map((item) => (
              <button key={item.id} type="button" className={field} onClick={() => setStyle(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
          <button type="button" className={field} onClick={drawTyped}>Use typed signature</button>
        </div>
      ) : null}
      {mode === "upload" ? (
        <input className={field} type="file" accept="image/png,image/jpeg" aria-label="Signature image" onChange={(event) => void upload(event.target.files?.[0])} />
      ) : null}
    </div>
  );
}
