"use client";

import { useEffect, useRef, useState } from "react";

import { renderPagePreviews } from "@/lib/pdf/render/thumbnails";

export function usePagePreviews(bytes: Uint8Array | null): {
  previews: string[] | undefined;
  progress: number | null;
  cancel: () => void;
} {
  const [previews, setPreviews] = useState<string[] | undefined>(undefined);
  const [progress, setProgress] = useState<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!bytes) {
      setPreviews(undefined);
      setProgress(null);
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    setProgress(0);
    setPreviews(undefined);
    void renderPagePreviews(bytes, controller.signal, setProgress)
      .then((urls) => {
        if (!controller.signal.aborted) {
          setPreviews(urls);
          setProgress(null);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setPreviews(undefined);
          setProgress(null);
        }
      });
    return () => controller.abort();
  }, [bytes]);

  return {
    previews,
    progress,
    cancel: () => abortRef.current?.abort(),
  };
}
