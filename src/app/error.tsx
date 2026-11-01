"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="text-sm text-muted-foreground">The page did not finish loading. You can try again.</p>
      <button type="button" className="min-h-11 w-fit rounded-md bg-primary px-4 text-sm text-primary-foreground" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
