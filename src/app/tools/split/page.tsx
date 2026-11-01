import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Split PDF",
};

export default function SplitPage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Split PDF</h1>
      <p className="max-w-prose text-base">
        Enter pages such as 1-3, 5, or save every page as its own file.
      </p>
      <p className="w-fit rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground">
        Coming in Stage 5
      </p>
      <p className="text-base">Processed on your device.</p>
    </main>
  );
}
