"use client";

import { useState } from "react";

import { FileDropzone } from "@/components/tools/file-dropzone";
import { FileList, type ListedFile } from "@/components/tools/file-list";
import { askToCommit } from "@/components/tools/notify";
import { saveToAccount } from "@/components/tools/save-to-account";
import { ResultCard } from "@/components/tools/result-card";
import { downloadBytes } from "@/lib/files/download";
import { outputName } from "@/lib/files/safe-name";
import { imagesToPdf, type ImagePdfOptions } from "@/lib/pdf/image-to-pdf";
import { prepareImage } from "@/lib/pdf/render/prepare-image";

const field = "min-h-11 rounded-md border border-border bg-card px-3 text-sm";
const actionClass =
  "min-h-11 w-fit rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50";

interface HeldImage extends ListedFile {
  bytes: Uint8Array;
  kind: "png" | "jpg";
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

export function ImageToPdfWorkspace() {
  const [files, setFiles] = useState<HeldImage[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState<ImagePdfOptions["pageSize"]>("fit");
  const [orientation, setOrientation] = useState<ImagePdfOptions["orientation"]>("portrait");
  const [margin, setMargin] = useState(24);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ name: string; bytes: Uint8Array; before: number } | null>(null);

  async function addFiles(incoming: readonly File[]) {
    const next = [...files];
    for (const file of incoming) {
      const prepared = await prepareImage(file);
      if (!prepared.ok) {
        setMessage(prepared.message);
        return;
      }
      next.push({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        bytes: prepared.bytes,
        kind: prepared.kind,
      });
    }
    setMessage(null);
    setFiles(next);
  }

  async function build() {
    setBusy(true);
    setMessage(null);
    const before = files.reduce((sum, file) => sum + file.bytes.byteLength, 0);
    const built = await imagesToPdf(
      files.map((file) => ({ bytes: file.bytes, kind: file.kind })),
      { pageSize, orientation, margin },
    );
    setBusy(false);
    if (!built.ok) {
      setMessage(built.message);
      setResult(null);
      return;
    }
    setResult({
      name: outputName(files[0]?.name ?? "images", "image-to-pdf"),
      bytes: built.bytes,
      before,
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <FileDropzone accept="image" multiple onFiles={(chosen) => void addFiles(chosen)} />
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
      {files.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm">
            Page size
            <select className={field} value={pageSize} onChange={(event) => setPageSize(event.target.value === "a4" || event.target.value === "letter" ? event.target.value : "fit")}>
              <option value="fit">Fit to image</option>
              <option value="a4">A4</option>
              <option value="letter">Letter</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Orientation
            <select className={field} value={orientation} onChange={(event) => setOrientation(event.target.value === "landscape" ? "landscape" : "portrait")}>
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Margin
            <input className={field} type="number" min={0} value={margin} onChange={(event) => setMargin(Number(event.target.value))} />
          </label>
          <button type="button" className={actionClass} disabled={busy} onClick={() => void build()}>
            Create PDF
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
