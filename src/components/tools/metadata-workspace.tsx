"use client";

import { useEffect, useState } from "react";

import { FileDropzone } from "@/components/tools/file-dropzone";
import { askToCommit, notifyError } from "@/components/tools/notify";
import { saveToAccount } from "@/components/tools/save-to-account";
import { ResultCard } from "@/components/tools/result-card";
import { useSinglePdf } from "@/components/tools/use-single-pdf";
import { downloadBytes } from "@/lib/files/download";
import { outputName } from "@/lib/files/safe-name";
import { inspectMetadata, removeMetadata } from "@/lib/pdf/metadata";

const actionClass =
  "min-h-11 w-fit rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50";

function FieldList({ title, lines }: { title: string; lines: readonly string[] }) {
  return (
    <section className="flex flex-col gap-1" aria-label={title}>
      <h2 className="text-sm font-medium">{title}</h2>
      <ul className="font-mono text-sm">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  );
}

export function MetadataWorkspace() {
  const { file, message, setMessage, addFiles } = useSinglePdf();
  const [before, setBefore] = useState<string[] | null>(null);
  const [after, setAfter] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ name: string; bytes: Uint8Array; before: number } | null>(null);

  useEffect(() => {
    if (!file) {
      setBefore(null);
      return;
    }
    let cancelled = false;
    void inspectMetadata(file.bytes)
      .then((lines) => {
        if (!cancelled) {
          setBefore(lines);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          notifyError(error instanceof Error ? error.message : "We could not read this PDF.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [file]);

  async function clear() {
    if (!file) {
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const cleared = await removeMetadata(file.bytes);
      setBefore(cleared.before);
      setAfter(cleared.after);
      setResult({
        name: outputName(file.name, "remove-metadata"),
        bytes: cleared.bytes,
        before: file.bytes.byteLength,
      });
    } catch (error) {
      setResult(null);
      notifyError(error instanceof Error ? error.message : "We could not clear this PDF.");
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
          setAfter(null);
          setResult(null);
          void addFiles(chosen);
        }}
      />
      {message ? (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
      {before ? <FieldList title="Found" lines={before} /> : null}
      {file ? (
        <button type="button" className={actionClass} disabled={busy} onClick={() => void clear()}>
          Remove metadata
        </button>
      ) : null}
      {after ? <FieldList title="After" lines={after} /> : null}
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
