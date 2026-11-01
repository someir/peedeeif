import { REPO_URL } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex w-full max-w-[960px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-sm text-muted-foreground">
        <p>Released under the MIT License.</p>
        <a
          href={REPO_URL}
          className="rounded-sm font-mono text-primary hover:text-primary-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          someir/peedeeif
        </a>
      </div>
    </footer>
  );
}
