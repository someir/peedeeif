import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">That page is not here</h1>
      <p className="text-sm text-muted-foreground">The address does not match a tool or a page in this app.</p>
      <Link href="/" className="min-h-11 w-fit text-sm text-primary underline">
        Back to the tools
      </Link>
    </main>
  );
}
