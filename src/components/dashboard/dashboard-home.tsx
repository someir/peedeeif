"use client";

import { useMemo, useState } from "react";

import type { HistoryEntry, SavedDocument } from "@/server/providers/types";

export function DashboardHome({
  documents,
  history,
}: {
  documents: readonly SavedDocument[];
  history: readonly HistoryEntry[];
}) {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState(documents);
  const shown = useMemo(
    () => items.filter((item) => item.name.toLowerCase().includes(query.trim().toLowerCase())),
    [items, query],
  );

  async function rename(id: string) {
    const name = window.prompt("New file name");
    if (!name) {
      return;
    }
    const response = await fetch("/api/documents", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, name }),
    });
    if (response.ok) {
      setItems((current) => current.map((item) => (item.id === id ? { ...item, name } : item)));
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this saved file?")) {
      return;
    }
    const response = await fetch(`/api/documents?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (response.ok) {
      setItems((current) => current.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Saved documents</h2>
        <input
          className="min-h-11 rounded-md border border-border bg-card px-3 text-sm"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search saved documents"
          placeholder="Search by file name"
        />
        {shown.length === 0 ? (
          <p className="text-sm text-muted-foreground">No saved documents yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {shown.map((document) => (
              <li key={document.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
                <span className="font-mono text-sm">{document.name}</span>
                <span className="flex flex-wrap gap-2">
                  <a className="inline-flex min-h-11 items-center rounded-md border border-border px-3 text-sm" href={`/api/demo-upload?path=${encodeURIComponent(document.storagePath)}`}>
                    Download
                  </a>
                  <button type="button" className="min-h-11 rounded-md border border-border px-3 text-sm" onClick={() => void rename(document.id)}>
                    Rename
                  </button>
                  <button type="button" className="min-h-11 rounded-md border border-border px-3 text-sm" onClick={() => void remove(document.id)}>
                    Delete
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Recent activity</h2>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activity yet.</p>
        ) : (
          <ul className="flex flex-col gap-1 text-sm">
            {history.map((entry) => (
              <li key={entry.id}>
                {entry.action} · {entry.inputNames.join(", ") || "no files"} · {entry.createdAt}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
