"use client";

import { useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";

import {
  FILE_TOO_LARGE_MESSAGE,
  MAX_FILE_BYTES,
  NOT_A_PDF_MESSAGE,
} from "@/lib/files/limits";

const PDF_ACCEPT = { "application/pdf": [".pdf"] };
const IMAGE_ACCEPT = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
  "image/bmp": [".bmp"],
};

export function messageForRejection(code: string | undefined, accept: "pdf" | "image"): string {
  if (code === "file-too-large") {
    return FILE_TOO_LARGE_MESSAGE;
  }
  if (code === "file-invalid-type") {
    return accept === "pdf" ? NOT_A_PDF_MESSAGE : "This image type is not supported. Use JPG, PNG, WebP, GIF or BMP.";
  }
  return "We could not use that file.";
}

export function FileDropzone({
  accept,
  multiple,
  onFiles,
}: {
  accept: "pdf" | "image";
  multiple: boolean;
  onFiles: (files: readonly File[]) => void;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const acceptMap = useMemo(
    () => (accept === "pdf" ? PDF_ACCEPT : IMAGE_ACCEPT),
    [accept],
  );
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: acceptMap,
    multiple,
    maxSize: MAX_FILE_BYTES,
    onDrop: (accepted, rejections) => {
      const first = rejections[0];
      setMessage(first ? messageForRejection(first.errors[0]?.code, accept) : null);
      if (accepted.length > 0) {
        onFiles(accepted);
      }
    },
  });

  return (
    <div className="flex flex-col gap-2">
      <div
        {...getRootProps({ "aria-label": accept === "pdf" ? "Add PDF files" : "Add image files" })}
        className={`flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card px-4 py-8 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isDragActive ? "border-primary bg-muted" : ""}`}
      >
        <input {...getInputProps()} />
        <p className="text-base font-medium">
          {accept === "pdf" ? "Drop PDFs here or choose files" : "Drop images here or choose files"}
        </p>
        <p className="text-sm text-muted-foreground">Up to 50 MB each.</p>
      </div>
      {message ? (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
    </div>
  );
}
