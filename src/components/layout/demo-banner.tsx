import { getAppMode } from "@/lib/mode";

export function DemoBanner() {
  if (getAppMode() !== "demo") {
    return null;
  }

  return (
    <p className="bg-accent px-4 py-2 text-center text-sm font-medium text-accent-foreground">
      Demo mode: your data stays on this computer
    </p>
  );
}
