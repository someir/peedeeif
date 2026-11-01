"use client";

import { ErrorFallback } from "@/components/layout/error-fallback";

export default function ToolError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorFallback reset={reset} />;
}
