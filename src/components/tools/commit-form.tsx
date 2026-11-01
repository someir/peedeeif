"use client";

import { useState } from "react";

import { notify, notifyError } from "@/components/tools/notify";
import { FILE_TOO_LARGE_MESSAGE, MAX_FILE_BYTES } from "@/lib/files/limits";

const field = "min-h-11 rounded-md border border-border bg-card px-3 text-sm";

export function CommitForm({ name, bytes }: { name: string; bytes: Uint8Array }) {
  const [open, setOpen] = useState(false);
  const [repo, setRepo] = useState("");
  const [branch, setBranch] = useState("main");
  const [folder, setFolder] = useState("");
  const [fileName, setFileName] = useState(name);
  const [message, setMessage] = useState(`Update ${name}`);
  const [commitId, setCommitId] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const [busy, setBusy] = useState(false);

  async function send(overwrite: boolean, nextName = fileName) {
    if (bytes.byteLength > MAX_FILE_BYTES) {
      notifyError(FILE_TOO_LARGE_MESSAGE);
      return;
    }
    setBusy(true);
    const ticketResponse = await fetch("/api/upload-ticket", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: nextName }),
    });
    if (ticketResponse.status === 401) {
      notify("Sign in to commit this file. Committing uploads it, and only after you confirm.");
      setBusy(false);
      return;
    }
    const ticketBody: unknown = await ticketResponse.json();
    const path = typeof ticketBody === "object" && ticketBody && "path" in ticketBody ? String(ticketBody.path) : "";
    const url = typeof ticketBody === "object" && ticketBody && "url" in ticketBody ? String(ticketBody.url) : "";
    if (!path || !url) {
      notifyError("We could not start the commit.");
      setBusy(false);
      return;
    }
    const uploaded = await fetch(url, { method: "PUT", body: new Uint8Array(bytes) });
    if (!uploaded.ok) {
      notifyError("The upload did not finish.");
      setBusy(false);
      return;
    }
    const folderPath = folder.trim().replace(/^\/|\/$/g, "");
    const filePath = folderPath.length > 0 ? `${folderPath}/${nextName}` : nextName;
    const response = await fetch("/api/github/commit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        storagePath: path,
        repo,
        branch,
        filePath,
        message,
        overwrite,
      }),
    });
    const result: unknown = await response.json();
    setBusy(false);
    if (!response.ok) {
      const error = typeof result === "object" && result && "error" in result ? String(result.error) : "The commit failed.";
      notifyError(error);
      return;
    }
    const id = typeof result === "object" && result && "id" in result ? String(result.id) : "";
    const wasConflict = typeof result === "object" && result && "conflict" in result && result.conflict === true;
    if (wasConflict) {
      setConflict(true);
      setCommitId(id);
      return;
    }
    setConflict(false);
    setCommitId(id);
  }

  if (!open) {
    return (
      <button type="button" className="min-h-11 rounded-md border border-border px-4 text-sm" onClick={() => setOpen(true)}>
        Commit to GitHub
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 text-sm">
        Repository
        <input className={field} value={repo} onChange={(event) => setRepo(event.target.value)} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Branch
        <input className={field} value={branch} onChange={(event) => setBranch(event.target.value)} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Folder
        <input className={field} value={folder} onChange={(event) => setFolder(event.target.value)} placeholder="docs" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        File name
        <input className={field} value={fileName} onChange={(event) => setFileName(event.target.value)} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Commit message
        <input className={field} value={message} onChange={(event) => setMessage(event.target.value)} />
      </label>
      <button type="button" className="min-h-11 w-fit rounded-md bg-primary px-4 text-sm text-primary-foreground" disabled={busy} onClick={() => void send(false)}>
        Commit
      </button>
      {conflict ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm">This file changed on GitHub since you last pulled it.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={field} onClick={() => void send(false, fileName.replace(/\.pdf$/i, "-copy.pdf"))}>
              Save as new file
            </button>
            <button type="button" className={field} onClick={() => void send(true)}>
              Overwrite
            </button>
          </div>
        </div>
      ) : null}
      {commitId && !conflict ? (
        <p className="font-mono text-sm">
          {commitId.slice(0, 7)} {commitId}
        </p>
      ) : null}
    </div>
  );
}
