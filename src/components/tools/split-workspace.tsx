"use client";

import { useState } from "react";

import { FileDropzone } from "@/components/tools/file-dropzone";
import { notify } from "@/components/tools/notify";
import { saveToAccount } from "@/components/tools/save-to-account";
import { ResultCard } from "@/components/tools/result-card";
import { downloadBytes } from "@/lib/files/download";
import { loadPdf } from "@/lib/pdf/load";
import { everyNPages, pageGroups, parsePageRanges } from "@/lib/pdf/ranges";
import { extractPageGroups, zipNamedFiles, type NamedFile } from "@/lib/pdf/split";

type SplitMode = "ranges" | "every" | "each";

export function SplitWorkspace() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState<SplitMode>("ranges");
  const [ranges, setRanges] = useState("1-3,5");
  const [every, setEvery] = useState("2");
  const [message, setMessage] = useState<string | null>(null);
  const [result, setResult] = useState<{ name: string; bytes: Uint8Array; mime: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function addFiles(incoming: readonly File[]) {
    const file = incoming[0];
    if (!file) {
      return;
    }
    const data = new Uint8Array(await file.arrayBuffer());
    const loaded = await loadPdf(data);
    if (!loaded.ok) {
      setMessage(loaded.message);
      setBytes(null);
      return;
    }
    setMessage(null);
    setFileName(file.name);
    setBytes(data);
    setPageCount(loaded.pageCount);
    setResult(null);
  }

  function groups(): { ok: true; groups: number[][] } | { ok: false; message: string } {
    if (mode === "each") {
      return { ok: true, groups: pageGroups(Array.from({ length: pageCount }, (_, index) => index + 1), 1) };
    }
    if (mode === "every") {
      const size = Number(every);
      const parsed = everyNPages(pageCount, size);
      if (!parsed.ok) {
        return parsed;
      }
      return { ok: true, groups: pageGroups(parsed.pages, size) };
    }
    const parsed = parsePageRanges(ranges, pageCount);
    if (!parsed.ok) {
      return parsed;
    }
    return { ok: true, groups: [parsed.pages] };
  }

  async function split() {
    if (!bytes || !fileName) {
      setMessage("Choose a PDF.");
      return;
    }
    const planned = groups();
    if (!planned.ok) {
      setMessage(planned.message);
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const files: NamedFile[] = await extractPageGroups(bytes, planned.groups, fileName);
      if (files.length === 1 && files[0]) {
        setResult({ name: files[0].name, bytes: files[0].bytes, mime: "application/pdf" });
      } else {
        setResult({
          name: fileName.replace(/\.pdf$/i, "") + "-split.zip",
          bytes: zipNamedFiles(files),
          mime: "application/zip",
        });
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We could not split this PDF.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <FileDropzone accept="pdf" multiple={false} onFiles={(chosen) => void addFiles(chosen)} />
      {fileName ? <p className="font-mono text-sm">{fileName} · {pageCount} pages</p> : null}
      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-medium">How to split</legend>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="radio" name="split-mode" checked={mode === "ranges"} onChange={() => setMode("ranges")} />
          Page ranges
        </label>
        {mode === "ranges" ? (
          <input
            aria-label="Page ranges"
            value={ranges}
            onChange={(event) => setRanges(event.target.value)}
            className="min-h-11 rounded-md border border-border px-3"
          />
        ) : null}
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="radio" name="split-mode" checked={mode === "every"} onChange={() => setMode("every")} />
          Every N pages
        </label>
        {mode === "every" ? (
          <input
            aria-label="Pages per file"
            inputMode="numeric"
            value={every}
            onChange={(event) => setEvery(event.target.value)}
            className="min-h-11 rounded-md border border-border px-3"
          />
        ) : null}
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="radio" name="split-mode" checked={mode === "each"} onChange={() => setMode("each")} />
          Each page separately
        </label>
      </fieldset>
      {message ? (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
      <button
        type="button"
        className="min-h-11 w-fit rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
        disabled={busy || !bytes}
        onClick={() => void split()}
      >
        Split
      </button>
      {result ? (
        <ResultCard
          fileName={result.name}
          beforeBytes={bytes?.byteLength ?? 0}
          afterBytes={result.bytes.byteLength}
          onDownload={() => downloadBytes(result.bytes, result.name, result.mime)}
          onSave={() => void saveToAccount(result.name, result.bytes)}
          onCommit={() => notify("Sign in to commit this file. Committing uploads it, and only after you confirm.")}
          fileBytes={result.bytes}
        />
      ) : null}
    </div>
  );
}
