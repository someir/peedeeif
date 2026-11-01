import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Merge PDF",
};

export default function MergePage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Merge PDF</h1>
      <p className="max-w-prose text-base">
        Drop two or more PDFs, reorder them, and download one PDF whose page
        count equals the total of the inputs.
      </p>
      <p className="w-fit rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground">
        Coming in Stage 5
      </p>
      <p className="text-base">Processed on your device.</p>
    </main>
  );
}
