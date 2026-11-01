import Link from "next/link";

import { REPO_URL } from "@/lib/constants";

const LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/open-source", label: "Open source" },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex w-full max-w-[960px] flex-wrap items-center justify-between gap-3 px-4 py-4 text-sm text-muted-foreground">
        <p>Released under the MIT License.</p>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-4">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-sm text-primary hover:text-primary-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {link.label}
            </Link>
          ))}
          <a
            href={REPO_URL}
            className="inline-flex min-h-11 items-center rounded-sm font-mono text-primary hover:text-primary-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            someir/peedeeif
          </a>
        </nav>
      </div>
    </footer>
  );
}
