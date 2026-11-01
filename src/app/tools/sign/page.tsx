import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign & Commit",
};

export default function SignPage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Sign & Commit</h1>
      <p className="max-w-prose text-base">
        Draw, type, or upload a signature, place it on a page, and download a
        signed PDF. This is a visual signature, not a legally certified digital
        one.
      </p>
      <p className="w-fit rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground">
        Coming in Stage 6
      </p>
      <p className="max-w-prose text-base">
        Placing a signature happens in your browser. Saving a copy to your
        account or GitHub uploads that file, and the app will say so before you
        confirm.
      </p>
    </main>
  );
}
