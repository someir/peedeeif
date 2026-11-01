import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p className="max-w-prose text-base">
        Recent activity and saved documents, searchable by file name, showing
        only your own items.
      </p>
      <p className="w-fit rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground">
        Coming in Stage 4
      </p>
    </main>
  );
}
