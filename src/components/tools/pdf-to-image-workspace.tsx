"use client";

import { useState } from "react";

import { FileDropzone } from "@/components/tools/file-dropzone";
import { askToCommit, notifyError } from "@/components/tools/notify";
import { saveToAccount } from "@/components/tools/save-to-account";
import { ProgressBar } from "@/components/tools/progress-bar";
import { ResultCard } from "@/components/tools/result-card";
import { useSinglePdf } from "@/components/tools/use-single-pdf";
import { downloadBytes } from "@/lib/files/download";
import { downloadName } from "@/lib/files/safe-name";
import { renderPdfImages } from "@/lib/pdf/render/pdf-to-image";
import { parsePageRanges } from "@/lib/pdf/ranges";
import { zipNamedFiles } from "@/lib/pdf/split";

const field = "min-h-11 rounded-md border border-border bg-card px-3 text-sm";
const actionClass =
  "min-h-11 w-fit rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50";

export function PdfToImageWorkspace() {
  const { file, message, setMessage, addFiles } = useSinglePdf();
  const [scale, setScale] = useState<1 | 2 | 3>(1);
  const [kind, setKind] = useState<"png" | "jpg">("png");
  const [allPages, setAllPages] = useState(true);
  const [range, setRange] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [controller, setController] = useState<AbortController | null>(null);
  const [result, setResult] = useState<{ name: string; bytes: Uint8Array; before: number; mime: string } | null>(null);

  async function render() {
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
    const abort = new AbortController();
    setController(abort);
    setBusy(true);
    setProgress(0);
    setMessage(null);
    try {
      const images = await renderPdfImages(file.bytes, {
        scale,
        kind,
        pages: pages.pages,
        baseName: file.name,
        signal: abort.signal,
        onProgress: setProgress,
      });
      const single = images.length === 1 ? images[0] : undefined;
      if (single) {
        setResult({
          name: single.name,
          bytes: single.bytes,
          before: file.bytes.byteLength,
          mime: kind === "jpg" ? "image/jpeg" : "image/png",
        });
      } else {
        setResult({
          name: downloadName(file.name, "pdf-to-image", "zip"),
          bytes: zipNamedFiles(images),
          before: file.bytes.byteLength,
          mime: "application/zip",
        });
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setResult(null);
        notifyError(error instanceof Error ? error.message : "We could not draw these pages.");
      }
    } finally {
      setBusy(false);
      setProgress(null);
      setController(null);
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
          <label className="flex flex-col gap-1 text-sm">
            Format
            <select className={field} value={kind} onChange={(event) => setKind(event.target.value === "jpg" ? "jpg" : "png")}>
              <option value="png">PNG</option>
              <option value="jpg">JPG</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Scale
            <select className={field} value={scale} onChange={(event) => setScale(event.target.value === "2" ? 2 : event.target.value === "3" ? 3 : 1)}>
              <option value={1}>1x</option>
              <option value={2}>2x</option>
              <option value={3}>3x</option>
            </select>
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={allPages} onChange={(event) => setAllPages(event.target.checked)} />
            All pages
          </label>
          {allPages ? null : (
            <label className="flex flex-col gap-1 text-sm">
              Pages
              <input className={field} value={range} placeholder="1-3,5" onChange={(event) => setRange(event.target.value)} />
            </label>
          )}
          <button type="button" className={actionClass} disabled={busy} onClick={() => void render()}>
            Create images
          </button>
        </div>
      ) : null}
      {progress !== null ? (
        <div className="flex flex-col gap-2">
          <ProgressBar value={progress} label="Drawing pages" />
          <button type="button" className="min-h-11 w-fit rounded-md border border-border px-4 text-sm" onClick={() => controller?.abort()}>
            Cancel
          </button>
        </div>
      ) : null}
      {result ? (
        <ResultCard
          fileName={result.name}
          beforeBytes={result.before}
          afterBytes={result.bytes.byteLength}
          onDownload={() => downloadBytes(result.bytes, result.name, result.mime)}
          onSave={() => void saveToAccount(result.name, result.bytes)}
          onCommit={askToCommit}
          fileBytes={result.bytes}
        />
      ) : null}
    </div>
  );
}
