"use client";

import { formatSize } from "@/lib/files/format-size";

export interface ListedFile {
  id: string;
  name: string;
  size: number;
}

export function FileList({
  files,
  onMove,
  onRemove,
}: {
  files: readonly ListedFile[];
  onMove: (index: number, direction: -1 | 1) => void;
  onRemove: (index: number) => void;
}) {
  if (files.length === 0) {
    return null;
  }

  return (
    <ul className="flex flex-col gap-2">
      {files.map((file, index) => (
        <li
          key={file.id}
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2"
        >
          <span className="min-w-0">
            <span className="block truncate font-mono text-sm">{file.name}</span>
            <span className="text-sm text-muted-foreground">{formatSize(file.size)}</span>
          </span>
          <span className="flex flex-wrap gap-2">
            <button
              type="button"
              className="min-h-11 rounded-md border border-border px-3 text-sm"
              onClick={() => onMove(index, -1)}
              disabled={index === 0}
            >
              Move up
            </button>
            <button
              type="button"
              className="min-h-11 rounded-md border border-border px-3 text-sm"
              onClick={() => onMove(index, 1)}
              disabled={index === files.length - 1}
            >
              Move down
            </button>
            <button
              type="button"
              className="min-h-11 rounded-md border border-border px-3 text-sm text-destructive"
              onClick={() => onRemove(index)}
            >
              Remove
            </button>
          </span>
        </li>
      ))}
    </ul>
  );
}
