export default function Loading() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-10" aria-busy="true" aria-live="polite">
      <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
      <div className="h-24 w-full animate-pulse rounded-xl bg-muted" />
      <div className="h-24 w-full animate-pulse rounded-xl bg-muted" />
    </main>
  );
}
