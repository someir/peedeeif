"use client";

import { useState } from "react";

import { FileDropzone } from "@/components/tools/file-dropzone";
import { askToCommit, notifyError } from "@/components/tools/notify";
import { saveToAccount } from "@/components/tools/save-to-account";
import { ResultCard } from "@/components/tools/result-card";
import { useSinglePdf } from "@/components/tools/use-single-pdf";
import { downloadBytes } from "@/lib/files/download";
import { outputName } from "@/lib/files/safe-name";
import { parsePageRanges } from "@/lib/pdf/ranges";
import { renderTextPng } from "@/lib/pdf/render/text-stamp";
import { addImageWatermark, addTextWatermark } from "@/lib/pdf/watermark";

const field = "min-h-11 rounded-md border border-border bg-card px-3 text-sm";
const actionClass =
  "min-h-11 w-fit rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50";

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const match = /^#([0-9a-fA-F]{6})$/.exec(hex);
  const value = match?.[1] ?? "737373";
  return {
    r: Number.parseInt(value.slice(0, 2), 16) / 255,
    g: Number.parseInt(value.slice(2, 4), 16) / 255,
    b: Number.parseInt(value.slice(4, 6), 16) / 255,
  };
}

function imageKind(file: File): "png" | "jpg" | null {
  const name = file.name.toLowerCase();
  if (file.type === "image/png" || name.endsWith(".png")) {
    return "png";
  }
  if (file.type === "image/jpeg" || name.endsWith(".jpg") || name.endsWith(".jpeg")) {
    return "jpg";
  }
  return null;
}

export function WatermarkWorkspace() {
  const { file, message, setMessage, addFiles } = useSinglePdf();
  const [text, setText] = useState("DRAFT");
  const [fontSize, setFontSize] = useState(36);
  const [opacity, setOpacity] = useState(0.35);
  const [color, setColor] = useState("#737373");
  const [rotation, setRotation] = useState(30);
  const [tiled, setTiled] = useState(false);
  const [allPages, setAllPages] = useState(true);
  const [range, setRange] = useState("");
  const [image, setImage] = useState<{ bytes: Uint8Array; kind: "png" | "jpg" } | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ name: string; bytes: Uint8Array; before: number } | null>(null);

  async function chooseImage(incoming: File | undefined) {
    if (!incoming) {
      setImage(null);
      return;
    }
    const kind = imageKind(incoming);
    if (!kind) {
      setImage(null);
      setMessage("Use a PNG or JPG for the watermark image.");
      return;
    }
    setMessage(null);
    setImage({ bytes: new Uint8Array(await incoming.arrayBuffer()), kind });
  }

  async function apply() {
    if (!file) {
      return;
    }
    const pages = allPages
      ? { ok: true as const, pages: Array.from({ length: file.pageCount }, (_, index) => index + 1) }
      : parsePageRanges(range, file.pageCount);
    if (!pages.ok) {
      setMessage(pages.message);
      return;
    }
    if (text.trim().length === 0 && !image) {
      setMessage("Enter watermark text or choose an image.");
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      let bytes = file.bytes;
      if (text.trim().length > 0) {
        const options = {
          text,
          fontSize,
          opacity,
          color: hexToRgb(color),
          rotation,
          tiled,
          pages: pages.pages,
        };
        try {
          bytes = await addTextWatermark(bytes, options);
        } catch (error) {
          if (!(error instanceof Error) || !error.message.includes("canvas")) {
            throw error;
          }
          const stamp = await renderTextPng(text, fontSize, color);
          bytes = await addImageWatermark(bytes, stamp, {
            pages: pages.pages,
            opacity,
            width: Math.max(80, fontSize * text.length * 0.6),
            tiled,
            kind: "png",
          });
        }
      }
      if (image) {
        bytes = await addImageWatermark(bytes, image.bytes, {
          pages: pages.pages,
          opacity,
          width: 160,
          tiled,
          kind: image.kind,
        });
      }
      setResult({ name: outputName(file.name, "watermark"), bytes, before: file.bytes.byteLength });
    } catch (error) {
      setResult(null);
      notifyError(error instanceof Error ? error.message : "We could not watermark this PDF.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <FileDropzone
        accept="pdf"
        multiple={false}
        onFiles={(chosen) => {
          setResult(null);
          void addFiles(chosen);
        }}
      />
      {message ? (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
      {file ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm sm:col-span-2">
            Text
            <input className={field} value={text} onChange={(event) => setText(event.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Size
            <input className={field} type="number" min={8} value={fontSize} onChange={(event) => setFontSize(Number(event.target.value))} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Opacity
            <input className={field} type="number" min={0.05} max={1} step={0.05} value={opacity} onChange={(event) => setOpacity(Number(event.target.value))} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Colour
            <input className={`${field} p-1`} type="color" value={color} onChange={(event) => setColor(event.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Rotation
            <input className={field} type="number" value={rotation} onChange={(event) => setRotation(Number(event.target.value))} />
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={tiled} onChange={(event) => setTiled(event.target.checked)} />
            Tile across the page
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={allPages} onChange={(event) => setAllPages(event.target.checked)} />
            All pages
          </label>
          {allPages ? null : (
            <label className="flex flex-col gap-1 text-sm sm:col-span-2">
              Pages
              <input className={field} value={range} placeholder="1-3,5" onChange={(event) => setRange(event.target.value)} />
            </label>
          )}
          <label className="flex flex-col gap-1 text-sm sm:col-span-2">
            Optional image (PNG or JPG)
            <input
              className={field}
              type="file"
              accept="image/png,image/jpeg"
              onChange={(event) => void chooseImage(event.target.files?.[0])}
            />
          </label>
          <button type="button" className={actionClass} disabled={busy} onClick={() => void apply()}>
            Add watermark
          </button>
        </div>
      ) : null}
      {result ? (
        <ResultCard
          fileName={result.name}
          beforeBytes={result.before}
          afterBytes={result.bytes.byteLength}
          onDownload={() => downloadBytes(result.bytes, result.name, "application/pdf")}
          onSave={() => void saveToAccount(result.name, result.bytes)}
          onCommit={askToCommit}
          fileBytes={result.bytes}
        />
      ) : null}
    </div>
  );
}
