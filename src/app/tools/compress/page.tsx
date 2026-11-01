import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compress PDF",
};

export default function CompressPage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Compress PDF</h1>
      <p className="max-w-prose text-base">
        Choose Low, Medium, or High. If the file shrinks, you see the size
        before and after. If it cannot shrink, you are told and offered the
        original.
      </p>
      <p className="w-fit rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground">
        Coming in Stage 6
      </p>
      <p className="text-base">Processed on your device.</p>
    </main>
  );
}
