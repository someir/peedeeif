"use client";

import { useState } from "react";

import { FileDropzone } from "@/components/tools/file-dropzone";
import { askToCommit } from "@/components/tools/notify";
import { saveToAccount } from "@/components/tools/save-to-account";
import { PageGrid } from "@/components/tools/page-grid";
import { ProgressBar } from "@/components/tools/progress-bar";
import { ResultCard } from "@/components/tools/result-card";
import { usePagePreviews } from "@/components/tools/use-page-previews";
import { useSinglePdf } from "@/components/tools/use-single-pdf";
import { downloadBytes } from "@/lib/files/download";
import { outputName } from "@/lib/files/safe-name";
import { deletePages } from "@/lib/pdf/delete-pages";
import { parsePageRanges } from "@/lib/pdf/ranges";

const actionClass =
  "min-h-11 w-fit rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50";

export function DeletePagesWorkspace() {
  const { file, message, setMessage, addFiles } = useSinglePdf();
  const { previews, progress, cancel } = usePagePreviews(file?.bytes ?? null);
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set());
  const [range, setRange] = useState("");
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

  async function remove() {
    if (!file) {
      return;
    }
    const pages = range.trim().length > 0 ? parsePageRanges(range, file.pageCount) : { ok: true as const, pages: [...selected] };
    if (!pages.ok) {
      setMessage(pages.message);
      return;
    }
    if (pages.pages.length === 0) {
      setMessage("Select at least one page, or type a range.");
      return;
    }
    setBusy(true);
    setMessage(null);
    const deleted = await deletePages(file.bytes, pages.pages);
    setBusy(false);
    if (!deleted.ok) {
      setMessage(deleted.message);
      setResult(null);
      return;
    }
    setResult({
      name: outputName(file.name, "delete-pages"),
      bytes: deleted.bytes,
      before: file.bytes.byteLength,
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <FileDropzone
        accept="pdf"
        multiple={false}
        onFiles={(chosen) => {
          setSelected(new Set());
          setRange("");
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
          <PageGrid pageCount={file.pageCount} selected={selected} onToggle={toggle} previews={previews} />
          <label className="flex flex-col gap-1 text-sm">
            Or type pages
            <input
              value={range}
              onChange={(event) => setRange(event.target.value)}
              placeholder="1-3,5"
              className="min-h-11 rounded-md border border-border bg-card px-3 text-sm"
            />
          </label>
          <button type="button" className={actionClass} disabled={busy} onClick={() => void remove()}>
            Delete pages
          </button>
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
