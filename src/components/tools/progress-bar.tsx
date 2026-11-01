"use client";

import { Progress } from "@/components/ui/progress";

export function ProgressBar({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  const bounded = Math.min(100, Math.max(0, value));

  return (
    <div className="flex w-full flex-col gap-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <Progress value={bounded} aria-label={label} />
    </div>
  );
}
