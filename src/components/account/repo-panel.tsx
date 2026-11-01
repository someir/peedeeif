"use client";

import { useState } from "react";

import { notifyError } from "@/components/tools/notify";

interface VersionRow {
  id: string;
  date: string;
  message: string;
  size: number;
}

export function RepoPanel({ repos }: { repos: string[] }) {
  const [name, setName] = useState("");
  const [repo, setRepo] = useState(repos[0] ?? "");
  const [files, setFiles] = useState<string[]>([]);
  const [file, setFile] = useState("");
  const [versions, setVersions] = useState<VersionRow[]>([]);

  async function connect() {
    const response = await fetch("/api/github/repos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ repo: name }),
    });
    if (!response.ok) {
      notifyError("That repository name is not allowed.");
      return;
    }
    window.location.assign("/account");
  }

  async function loadFiles(nextRepo: string) {
    setRepo(nextRepo);
    const response = await fetch(`/api/github/files?repo=${encodeURIComponent(nextRepo)}`);
    const body: unknown = await response.json();
    setFiles(typeof body === "object" && body && "files" in body && Array.isArray(body.files) ? body.files.map(String) : []);
    setVersions([]);
  }

  async function loadVersions(nextFile: string) {
    setFile(nextFile);
    const response = await fetch(
      `/api/github/files?repo=${encodeURIComponent(repo)}&file=${encodeURIComponent(nextFile)}`,
    );
    const body: unknown = await response.json();
    if (typeof body === "object" && body && "versions" in body && Array.isArray(body.versions)) {
      setVersions(
        body.versions.flatMap((row) => {
          if (typeof row !== "object" || !row || !("id" in row)) {
            return [];
          }
          const record = row as Record<string, unknown>;
          return [{
            id: String(record.id),
            date: String(record.date ?? ""),
            message: String(record.message ?? ""),
            size: Number(record.size ?? 0),
          }];
        }),
      );
    }
  }

  async function saveVersion(commit: string) {
    const response = await fetch("/api/github/pull", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ repo, file, commit }),
    });
    if (!response.ok) {
      notifyError("We could not save that version.");
      return;
    }
    window.location.assign("/dashboard");
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">Pull and versions</h2>
      <div className="flex flex-wrap gap-2">
        <label className="flex flex-col gap-1 text-sm">
          New repository
          <input className="min-h-11 rounded-md border border-border px-3" value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <button type="button" className="mt-6 min-h-11 rounded-md bg-primary px-4 text-sm text-primary-foreground" onClick={() => void connect()}>
          Connect
        </button>
      </div>
      {repos.length === 0 ? null : (
        <label className="flex flex-col gap-1 text-sm">
          Repository
          <select className="min-h-11 rounded-md border border-border px-3" value={repo} onChange={(event) => void loadFiles(event.target.value)}>
            <option value="">Choose</option>
            {repos.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
      )}
      {files.map((item) => (
        <button key={item} type="button" className="min-h-11 w-fit font-mono text-sm" onClick={() => void loadVersions(item)}>
          {item}
        </button>
      ))}
      {versions.map((version) => (
        <div key={version.id} className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-mono">{version.id.slice(0, 7)}</span>
          <span>{version.date}</span>
          <span>{version.message}</span>
          <span>{version.size} bytes</span>
          <a className="underline" href={`/api/github/pull?repo=${encodeURIComponent(repo)}&file=${encodeURIComponent(file)}&commit=${version.id}`}>
            Download
          </a>
          <button type="button" className="min-h-11 rounded-md border border-border px-3" onClick={() => void saveVersion(version.id)}>
            Use this version
          </button>
        </div>
      ))}
    </section>
  );
}
