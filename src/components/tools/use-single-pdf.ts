"use client";

import { useState } from "react";

import { loadPdf } from "@/lib/pdf/load";

export interface HeldPdf {
  name: string;
  bytes: Uint8Array;
  pageCount: number;
}

export function useSinglePdf(): {
  file: HeldPdf | null;
  message: string | null;
  setMessage: (message: string | null) => void;
  addFiles: (incoming: readonly File[]) => Promise<void>;
} {
  const [file, setFile] = useState<HeldPdf | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function addFiles(incoming: readonly File[]) {
    const first = incoming[0];
    if (!first) {
      return;
    }
    const bytes = new Uint8Array(await first.arrayBuffer());
    const loaded = await loadPdf(bytes);
    if (!loaded.ok) {
      setMessage(loaded.message);
      setFile(null);
      return;
    }
    setMessage(null);
    setFile({ name: first.name, bytes, pageCount: loaded.pageCount });
  }

  return { file, message, setMessage, addFiles };
}
