"use client";

import { CommitForm } from "@/components/tools/commit-form";
import { formatSize } from "@/lib/files/format-size";

export function ResultCard({
  fileName,
  beforeBytes,
  afterBytes,
  onDownload,
  onSave,
  onCommit,
  fileBytes,
}: {
  fileName: string;
  beforeBytes: number;
  afterBytes: number;
  onDownload: () => void;
  onSave: () => void;
  onCommit: () => void;
  fileBytes?: Uint8Array;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4" aria-label="Result">
      <p className="font-mono text-sm">{fileName}</p>
      <p className="text-sm text-muted-foreground">
        {formatSize(beforeBytes)} before, {formatSize(afterBytes)} after
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="min-h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          onClick={onDownload}
        >
          Download
        </button>
        <button
          type="button"
          className="min-h-11 rounded-md border border-border px-4 text-sm"
          onClick={onSave}
        >
          Save to my account
        </button>
        {fileBytes ? (
          <CommitForm name={fileName} bytes={fileBytes} />
        ) : (
          <button type="button" className="min-h-11 rounded-md border border-border px-4 text-sm" onClick={onCommit}>
            Commit to GitHub
          </button>
        )}
      </div>
      <p className="text-sm">
        Save and Commit upload this file. You will be asked to confirm, and to sign in if you have not.
      </p>
    </section>
  );
}
