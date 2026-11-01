"use client";

export function PageGrid({
  pageCount,
  selected,
  onToggle,
  previews,
}: {
  pageCount: number;
  selected: ReadonlySet<number>;
  onToggle: (pageNumber: number) => void;
  previews?: readonly (string | null)[];
}) {
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {pages.map((pageNumber) => {
        const preview = previews?.[pageNumber - 1] ?? null;
        const pressed = selected.has(pageNumber);
        return (
          <li key={pageNumber}>
            <button
              type="button"
              aria-pressed={pressed}
              onClick={() => onToggle(pageNumber)}
              className={`flex min-h-11 w-full flex-col items-center gap-2 rounded-lg border px-2 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${pressed ? "border-primary bg-muted" : "border-border bg-card"}`}
            >
              {preview ? (
                <span
                  aria-hidden="true"
                  className="h-24 w-full bg-contain bg-center bg-no-repeat"
                  style={{ backgroundImage: `url(${preview})` }}
                />
              ) : (
                <span className="flex h-24 w-full items-center justify-center text-muted-foreground">
                  Page {pageNumber}
                </span>
              )}
              <span>Page {pageNumber}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
