"use client";

import { useState } from "react";

import { FileDropzone } from "@/components/tools/file-dropzone";
import { FileList, type ListedFile } from "@/components/tools/file-list";
import { notify } from "@/components/tools/notify";
import { saveToAccount } from "@/components/tools/save-to-account";
import { ResultCard } from "@/components/tools/result-card";
import { downloadBytes } from "@/lib/files/download";
import { outputName } from "@/lib/files/safe-name";
import { loadPdf } from "@/lib/pdf/load";
import { mergePdfs } from "@/lib/pdf/merge";

interface HeldFile extends ListedFile {
  bytes: Uint8Array;
}

function moveItem<T>(items: readonly T[], index: number, direction: -1 | 1): T[] {
  const next = index + direction;
  if (next < 0 || next >= items.length) {
    return [...items];
  }
  const copy = [...items];
  const current = copy[index];
  const target = copy[next];
  if (current === undefined || target === undefined) {
    return copy;
  }
  copy[index] = target;
  copy[next] = current;
  return copy;
}

export function MergeWorkspace() {
  const [files, setFiles] = useState<HeldFile[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [result, setResult] = useState<{ name: string; bytes: Uint8Array; before: number } | null>(null);
  const [busy, setBusy] = useState(false);

  async function addFiles(incoming: readonly File[]) {
    const next = [...files];
    for (const file of incoming) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const loaded = await loadPdf(bytes);
      if (!loaded.ok) {
        setMessage(loaded.message);
        return;
      }
      next.push({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        bytes,
      });
    }
    setMessage(null);
    setFiles(next);
  }

  async function merge() {
    setBusy(true);
    setMessage(null);
    const before = files.reduce((sum, file) => sum + file.bytes.byteLength, 0);
    const merged = await mergePdfs(files.map((file) => file.bytes));
    setBusy(false);
    if (!merged.ok) {
      setMessage(merged.message);
      setResult(null);
      return;
    }
    const firstName = files[0]?.name ?? "document.pdf";
    setResult({ name: outputName(firstName, "merge"), bytes: merged.bytes, before });
  }

  return (
    <div className="flex flex-col gap-4">
      <FileDropzone accept="pdf" multiple onFiles={(chosen) => void addFiles(chosen)} />
      <FileList
        files={files}
        onMove={(index, direction) => setFiles((current) => moveItem(current, index, direction))}
        onRemove={(index) => setFiles((current) => current.filter((_, item) => item !== index))}
      />
      {message ? (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
      <button
        type="button"
        className="min-h-11 w-fit rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
        disabled={busy || files.length < 2}
        onClick={() => void merge()}
      >
        Merge
      </button>
      {result ? (
        <ResultCard
          fileName={result.name}
          beforeBytes={result.before}
          afterBytes={result.bytes.byteLength}
          onDownload={() => downloadBytes(result.bytes, result.name, "application/pdf")}
          onSave={() => void saveToAccount(result.name, result.bytes)}
          onCommit={() => notify("Sign in to commit this file. Committing uploads it, and only after you confirm.")}
          fileBytes={result.bytes}
        />
      ) : null}
    </div>
  );
}
