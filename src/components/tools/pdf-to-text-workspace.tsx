"use client";

import { useState } from "react";

import { FileDropzone } from "@/components/tools/file-dropzone";
import { askToCommit, notify, notifyError } from "@/components/tools/notify";
import { saveToAccount } from "@/components/tools/save-to-account";
import { ProgressBar } from "@/components/tools/progress-bar";
import { ResultCard } from "@/components/tools/result-card";
import { useSinglePdf } from "@/components/tools/use-single-pdf";
import { downloadBytes } from "@/lib/files/download";
import { downloadName } from "@/lib/files/safe-name";
import { extractPdfText } from "@/lib/pdf/render/pdf-to-text";

const actionClass =
  "min-h-11 w-fit rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50";

export function PdfToTextWorkspace() {
  const { file, message, setMessage, addFiles } = useSinglePdf();
  const [separators, setSeparators] = useState(true);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [text, setText] = useState<string | null>(null);
  const [controller, setController] = useState<AbortController | null>(null);

  async function extract() {
    if (!file) {
      return;
    }
    const abort = new AbortController();
    setController(abort);
    setBusy(true);
    setProgress(0);
    setMessage(null);
    setText(null);
    try {
      const result = await extractPdfText(file.bytes, separators, abort.signal, setProgress);
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      setText(result.text);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        notifyError(error instanceof Error ? error.message : "We could not read this PDF.");
      }
    } finally {
      setBusy(false);
      setProgress(null);
      setController(null);
    }
  }

  async function copy() {
    if (!text) {
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      notify("Copied.");
    } catch {
      notifyError("Copy failed. Download the text file instead.");
    }
  }

  const bytes = text ? new TextEncoder().encode(text) : null;

  return (
    <div className="flex flex-col gap-4">
      <FileDropzone
        accept="pdf"
        multiple={false}
        onFiles={(chosen) => {
          setText(null);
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
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={separators} onChange={(event) => setSeparators(event.target.checked)} />
            Mark each page
          </label>
          <button type="button" className={actionClass} disabled={busy} onClick={() => void extract()}>
            Extract text
          </button>
        </div>
      ) : null}
      {progress !== null ? (
        <div className="flex flex-col gap-2">
          <ProgressBar value={progress} label="Reading pages" />
          <button type="button" className="min-h-11 w-fit rounded-md border border-border px-4 text-sm" onClick={() => controller?.abort()}>
            Cancel
          </button>
        </div>
      ) : null}
      {text && bytes && file ? (
        <>
          <textarea readOnly value={text} aria-label="Extracted text" className="min-h-40 w-full rounded-md border border-border bg-card p-3 font-mono text-sm" />
          <button type="button" className="min-h-11 w-fit rounded-md border border-border px-4 text-sm" onClick={() => void copy()}>
            Copy
          </button>
          <ResultCard
            fileName={downloadName(file.name, "pdf-to-text", "txt")}
            beforeBytes={file.bytes.byteLength}
            afterBytes={bytes.byteLength}
            onDownload={() => downloadBytes(bytes, downloadName(file.name, "pdf-to-text", "txt"), "text/plain")}
            onSave={() => void saveToAccount(downloadName(file.name, "pdf-to-text", "txt"), bytes)}
            onCommit={askToCommit}
            fileBytes={bytes}
          />
        </>
      ) : null}
    </div>
  );
}
