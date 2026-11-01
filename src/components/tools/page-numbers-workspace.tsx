"use client";

import { useState } from "react";

import { FileDropzone } from "@/components/tools/file-dropzone";
import { askToCommit, notifyError } from "@/components/tools/notify";
import { saveToAccount } from "@/components/tools/save-to-account";
import { ResultCard } from "@/components/tools/result-card";
import { useSinglePdf } from "@/components/tools/use-single-pdf";
import { downloadBytes } from "@/lib/files/download";
import { outputName } from "@/lib/files/safe-name";
import { addPageNumbers, type NumberFormat, type NumberPlace } from "@/lib/pdf/page-numbers";

const field = "min-h-11 rounded-md border border-border bg-card px-3 text-sm";
const actionClass =
  "min-h-11 w-fit rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50";

const PLACES: readonly { id: NumberPlace; label: string }[] = [
  { id: "top-left", label: "Top left" },
  { id: "top-center", label: "Top center" },
  { id: "top-right", label: "Top right" },
  { id: "bottom-left", label: "Bottom left" },
  { id: "bottom-center", label: "Bottom center" },
  { id: "bottom-right", label: "Bottom right" },
];

export function PageNumbersWorkspace() {
  const { file, message, setMessage, addFiles } = useSinglePdf();
  const [format, setFormat] = useState<NumberFormat>("number");
  const [place, setPlace] = useState<NumberPlace>("bottom-center");
  const [start, setStart] = useState(1);
  const [skipFirst, setSkipFirst] = useState(false);
  const [fontSize, setFontSize] = useState(12);
  const [margin, setMargin] = useState(24);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ name: string; bytes: Uint8Array; before: number } | null>(null);

  async function apply() {
    if (!file) {
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const bytes = await addPageNumbers(file.bytes, { format, place, start, skipFirst, fontSize, margin });
      setResult({ name: outputName(file.name, "page-numbers"), bytes, before: file.bytes.byteLength });
    } catch (error) {
      setResult(null);
      notifyError(error instanceof Error ? error.message : "We could not number these pages.");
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
          <label className="flex flex-col gap-1 text-sm">
            Format
            <select className={field} value={format} onChange={(event) => setFormat(event.target.value as NumberFormat)}>
              <option value="number">1</option>
              <option value="page">Page 1</option>
              <option value="of">1 of N</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Position
            <select className={field} value={place} onChange={(event) => setPlace(event.target.value as NumberPlace)}>
              {PLACES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Start number
            <input className={field} type="number" min={1} value={start} onChange={(event) => setStart(Number(event.target.value))} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Font size
            <input className={field} type="number" min={1} value={fontSize} onChange={(event) => setFontSize(Number(event.target.value))} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Margin
            <input className={field} type="number" min={0} value={margin} onChange={(event) => setMargin(Number(event.target.value))} />
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={skipFirst} onChange={(event) => setSkipFirst(event.target.checked)} />
            Skip the first page
          </label>
          <button type="button" className={actionClass} disabled={busy} onClick={() => void apply()}>
            Add page numbers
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
