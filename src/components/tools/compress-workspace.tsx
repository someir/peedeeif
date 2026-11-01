"use client";

import { useState } from "react";

import { FileDropzone } from "@/components/tools/file-dropzone";
import { askToCommit, notifyError } from "@/components/tools/notify";
import { saveToAccount } from "@/components/tools/save-to-account";
import { ProgressBar } from "@/components/tools/progress-bar";
import { ResultCard } from "@/components/tools/result-card";
import { useSinglePdf } from "@/components/tools/use-single-pdf";
import { ALREADY_SMALL_MESSAGE, compressKeepText, preferSmaller } from "@/lib/pdf/compress";
import { compressSmaller } from "@/lib/pdf/render/compress-pages";
import { downloadBytes } from "@/lib/files/download";
import { outputName } from "@/lib/files/safe-name";

const field = "min-h-11 rounded-md border border-border bg-card px-3 text-sm";
const actionClass =
  "min-h-11 w-fit rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50";

const PRESETS = [
  { id: "low", label: "Low", quality: 0.4 },
  { id: "medium", label: "Medium", quality: 0.65 },
  { id: "high", label: "High", quality: 0.85 },
] as const;

export function CompressWorkspace() {
  const { file, message, setMessage, addFiles } = useSinglePdf();
  const [mode, setMode] = useState<"keep" | "smaller">("keep");
  const [quality, setQuality] = useState(0.65);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [controller, setController] = useState<AbortController | null>(null);
  const [result, setResult] = useState<{
    name: string;
    bytes: Uint8Array;
    before: number;
    savedPercent: number;
    usedOriginal: boolean;
  } | null>(null);

  async function run() {
    if (!file) {
      return;
    }
    const abort = new AbortController();
    setController(abort);
    setBusy(true);
    setProgress(mode === "smaller" ? 0 : null);
    setMessage(null);
    try {
      const next =
        mode === "keep"
          ? await compressKeepText(file.bytes)
          : await compressSmaller(file.bytes, quality, abort.signal, setProgress);
      const choice = preferSmaller(file.bytes, next);
      setResult({
        name: outputName(file.name, "compress"),
        bytes: choice.bytes,
        before: file.bytes.byteLength,
        savedPercent: choice.savedPercent,
        usedOriginal: choice.usedOriginal,
      });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setResult(null);
        notifyError(error instanceof Error ? error.message : "We could not compress this PDF.");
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
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Mode
            <select className={field} value={mode} onChange={(event) => setMode(event.target.value === "smaller" ? "smaller" : "keep")}>
              <option value="keep">Keep text</option>
              <option value="smaller">Smaller</option>
            </select>
          </label>
          {mode === "smaller" ? (
            <div className="flex flex-col gap-2">
              <p className="text-sm">Smaller rebuilds each page as a picture. Text will no longer be selectable.</p>
              <label className="flex flex-col gap-1 text-sm">
                Quality
                <input className={field} type="range" min={0.3} max={0.9} step={0.05} value={quality} onChange={(event) => setQuality(Number(event.target.value))} />
              </label>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((preset) => (
                  <button key={preset.id} type="button" className="min-h-11 rounded-md border border-border px-4 text-sm" onClick={() => setQuality(preset.quality)}>
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm">Keep text cleans the file and leaves the text selectable.</p>
          )}
          <button type="button" className={actionClass} disabled={busy} onClick={() => void run()}>
            Compress
          </button>
        </div>
      ) : null}
      {progress !== null ? (
        <div className="flex flex-col gap-2">
          <ProgressBar value={progress} label="Rebuilding pages" />
          <button type="button" className="min-h-11 w-fit rounded-md border border-border px-4 text-sm" onClick={() => controller?.abort()}>
            Cancel
          </button>
        </div>
      ) : null}
      {result ? (
        <>
          <p className="text-sm">
            {result.usedOriginal ? ALREADY_SMALL_MESSAGE : `Saved ${result.savedPercent}%.`}
          </p>
          <ResultCard
            fileName={result.name}
            beforeBytes={result.before}
            afterBytes={result.bytes.byteLength}
            onDownload={() => downloadBytes(result.bytes, result.name, "application/pdf")}
            onSave={() => void saveToAccount(result.name, result.bytes)}
            onCommit={askToCommit}
            fileBytes={result.bytes}
          />
        </>
      ) : null}
    </div>
  );
}
