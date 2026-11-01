import Link from "next/link";

import { ToolsMenu } from "@/components/layout/tools-menu";

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex w-full max-w-[960px] flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="rounded-sm text-lg font-semibold tracking-tight text-foreground lowercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          peedeeif
        </Link>
        <nav aria-label="Main" className="flex flex-wrap items-center gap-2">
          <ToolsMenu />
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center rounded-sm px-3 text-sm font-medium text-primary hover:text-primary-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Dashboard
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-sm px-3 text-sm font-medium text-primary hover:text-primary-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Sign in
          </Link>
        </nav>
      </div>
    </header>
  );
}
