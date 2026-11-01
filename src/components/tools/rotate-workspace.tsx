"use client";

import { useState } from "react";

import { FileDropzone } from "@/components/tools/file-dropzone";
import { askToCommit, notifyError } from "@/components/tools/notify";
import { saveToAccount } from "@/components/tools/save-to-account";
import { PageGrid } from "@/components/tools/page-grid";
import { ProgressBar } from "@/components/tools/progress-bar";
import { ResultCard } from "@/components/tools/result-card";
import { usePagePreviews } from "@/components/tools/use-page-previews";
import { useSinglePdf } from "@/components/tools/use-single-pdf";
import { downloadBytes } from "@/lib/files/download";
import { outputName } from "@/lib/files/safe-name";
import { rotatePages, type Turn } from "@/lib/pdf/rotate";

const actionClass =
  "min-h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50";

const DELTA: Record<Turn, number> = { left: 270, right: 90, half: 180 };

export function RotateWorkspace() {
  const { file, message, setMessage, addFiles } = useSinglePdf();
  const { previews, progress, cancel } = usePagePreviews(file?.bytes ?? null);
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set());
  const [angles, setAngles] = useState<number[]>([]);
  const [result, setResult] = useState<{ name: string; bytes: Uint8Array; before: number } | null>(null);
  const [busy, setBusy] = useState(false);

  function toggle(pageNumber: number) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(pageNumber)) {
        next.delete(pageNumber);
      } else {
        next.add(pageNumber);
      }
      return next;
    });
  }

  async function turn(direction: Turn) {
    if (!file) {
      return;
    }
    const pages = selected.size === 0 ? Array.from({ length: file.pageCount }, (_, index) => index + 1) : [...selected];
    setBusy(true);
    setMessage(null);
    try {
      const source = result?.bytes ?? file.bytes;
      const bytes = await rotatePages(source, direction, pages);
      setAngles((current) => {
        const base = current.length === file.pageCount ? current : Array.from({ length: file.pageCount }, () => 0);
        return base.map((angle, index) => (pages.includes(index + 1) ? (angle + DELTA[direction]) % 360 : angle));
      });
      setResult({ name: outputName(file.name, "rotate"), bytes, before: file.bytes.byteLength });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "We could not rotate this PDF.");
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
          setSelected(new Set());
          setAngles([]);
          setResult(null);
          void addFiles(chosen);
        }}
      />
      {message ? (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
      {progress !== null ? (
        <div className="flex flex-col gap-2">
          <ProgressBar value={progress} label="Drawing page previews" />
          <button type="button" className="min-h-11 w-fit rounded-md border border-border px-4 text-sm" onClick={cancel}>
            Cancel
          </button>
        </div>
      ) : null}
      {file ? (
        <>
          <PageGrid
            pageCount={file.pageCount}
            selected={selected}
            onToggle={toggle}
            previews={previews}
            rotations={angles}
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="min-h-11 rounded-md border border-border px-4 text-sm" onClick={() => setSelected(new Set(Array.from({ length: file.pageCount }, (_, index) => index + 1)))}>
              All pages
            </button>
            <button type="button" className="min-h-11 rounded-md border border-border px-4 text-sm" onClick={() => setSelected(new Set())}>
              Clear selection
            </button>
          </div>
          <p className="text-sm text-muted-foreground">With no pages selected, the turn applies to every page.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={actionClass} disabled={busy} onClick={() => void turn("left")}>
              Turn left
            </button>
            <button type="button" className={actionClass} disabled={busy} onClick={() => void turn("right")}>
              Turn right
            </button>
            <button type="button" className={actionClass} disabled={busy} onClick={() => void turn("half")}>
              Turn upside down
            </button>
          </div>
        </>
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
