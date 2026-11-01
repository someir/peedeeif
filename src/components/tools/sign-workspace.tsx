"use client";

import { useState, type PointerEvent } from "react";

import { FileDropzone } from "@/components/tools/file-dropzone";
import { askToCommit, notifyError } from "@/components/tools/notify";
import { saveToAccount } from "@/components/tools/save-to-account";
import { ResultCard } from "@/components/tools/result-card";
import { SignatureSource } from "@/components/tools/signature-source";
import { useSinglePdf } from "@/components/tools/use-single-pdf";
import { downloadBytes } from "@/lib/files/download";
import { outputName } from "@/lib/files/safe-name";
import { embedSignature } from "@/lib/pdf/sign";

const field = "min-h-11 rounded-md border border-border bg-card px-3 text-sm";
const actionClass =
  "min-h-11 w-fit rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50";

type Target = "this" | "all" | "last";

export function SignWorkspace() {
  const { file, message, setMessage, addFiles } = useSinglePdf();
  const [png, setPng] = useState<Uint8Array | null>(null);
  const [target, setTarget] = useState<Target>("this");
  const [pageNumber, setPageNumber] = useState(1);
  const [x, setX] = useState(48);
  const [y, setY] = useState(48);
  const [width, setWidth] = useState(140);
  const [height, setHeight] = useState(48);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ name: string; bytes: Uint8Array; before: number } | null>(null);

  function nudge(dx: number, dy: number) {
    setX((value) => Math.max(0, value + dx));
    setY((value) => Math.max(0, value + dy));
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (event.buttons !== 1 && event.type !== "pointerdown") {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const nextX = ((event.clientX - rect.left) / rect.width) * 500;
    const nextY = (1 - (event.clientY - rect.top) / rect.height) * 700;
    setX(Math.max(0, Math.round(nextX)));
    setY(Math.max(0, Math.round(nextY)));
  }

  async function apply() {
    if (!file || !png) {
      setMessage("Draw, type or upload a signature first.");
      return;
    }
    const pages =
      target === "all"
        ? Array.from({ length: file.pageCount }, (_, index) => index + 1)
        : target === "last"
          ? [file.pageCount]
          : [pageNumber];
    setBusy(true);
    setMessage(null);
    try {
      const bytes = await embedSignature(file.bytes, png, { pages, x, y, width, height });
      setResult({ name: outputName(file.name, "sign"), bytes, before: file.bytes.byteLength });
    } catch (error) {
      setResult(null);
      notifyError(error instanceof Error ? error.message : "We could not sign this PDF.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm">This adds a visual signature. It is not a certified digital signature.</p>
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
      <SignatureSource onPng={setPng} />
      {file ? (
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Apply to
            <select className={field} value={target} onChange={(event) => setTarget(event.target.value === "all" || event.target.value === "last" ? event.target.value : "this")}>
              <option value="this">This page</option>
              <option value="all">All pages</option>
              <option value="last">Last page</option>
            </select>
          </label>
          {target === "this" ? (
            <label className="flex flex-col gap-1 text-sm">
              Page
              <input className={field} type="number" min={1} max={file.pageCount} value={pageNumber} onChange={(event) => setPageNumber(Number(event.target.value))} />
            </label>
          ) : null}
          <p className="text-sm text-muted-foreground">Drag the mark, or use the buttons. Position is in points from the bottom left.</p>
          <div
            className="relative h-48 w-full rounded-md border border-border bg-card"
            onPointerDown={drag}
            onPointerMove={drag}
          >
            <span
              className="absolute border border-primary bg-muted"
              style={{ left: `${Math.min(80, (x / 500) * 100)}%`, bottom: `${Math.min(80, (y / 700) * 100)}%`, width: 72, height: 28 }}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={field} onClick={() => nudge(-8, 0)}>Move left</button>
            <button type="button" className={field} onClick={() => nudge(8, 0)}>Move right</button>
            <button type="button" className={field} onClick={() => nudge(0, 8)}>Move up</button>
            <button type="button" className={field} onClick={() => nudge(0, -8)}>Move down</button>
            <button type="button" className={field} onClick={() => { setWidth((value) => value + 8); setHeight((value) => value + 4); }}>Larger</button>
            <button type="button" className={field} onClick={() => { setWidth((value) => Math.max(16, value - 8)); setHeight((value) => Math.max(8, value - 4)); }}>Smaller</button>
          </div>
          <button type="button" className={actionClass} disabled={busy} onClick={() => void apply()}>
            Place signature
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
