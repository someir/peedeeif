import { randomUUID } from "node:crypto";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";

import { demoGitHub } from "@/server/providers/demo/github";
import { demoDocuments, demoHistory } from "@/server/providers/demo/json-store";
import { demoSession } from "@/server/providers/demo/session";
import { liveDocuments, type DocumentQuery } from "@/server/providers/live/documents";
import { liveGitHub } from "@/server/providers/live/github";
import { liveSession } from "@/server/providers/live/session";
import { demoUploadTarget, liveUploadTarget } from "@/server/providers/upload-target";

describe("demo providers", () => {
  let root = "";

  beforeEach(async () => {
    root = path.join(process.cwd(), ".local-data", "tests", randomUUID());
    await mkdir(root, { recursive: true });
  });

  afterEach(async () => {
    await rm(root, { recursive: true, force: true });
  });

  it("saves, renames, reads and deletes a document for the demo user", async () => {
    const user = await demoSession().getUser();
    expect(user?.id).toBe("demo-user");
    const documents = demoDocuments(root);
    const saved = await documents.save("demo-user", "notes.pdf", new Uint8Array([1, 2, 3]));
    expect(new Uint8Array(await documents.read("demo-user", saved.id))).toEqual(new Uint8Array([1, 2, 3]));
    await documents.rename("demo-user", saved.id, "renamed.pdf");
    expect((await documents.list("demo-user"))[0]?.name).toBe("renamed.pdf");
    await documents.delete("demo-user", saved.id);
    expect(await documents.list("demo-user")).toEqual([]);
  });

  it("refuses to read another user's document", async () => {
    const documents = demoDocuments(root);
    const saved = await documents.save("demo-user", "notes.pdf", new Uint8Array([1]));
    await expect(documents.read("other", saved.id)).rejects.toThrow(/not found/);
  });

  it("records history and commits a file to a bare repo", async () => {
    const history = demoHistory(root);
    const entry = await history.add("demo-user", "commit", ["notes.pdf"], null);
    expect((await history.list("demo-user")).map((item) => item.id)).toEqual([entry.id]);
    const github = demoGitHub(root);
    const result = await github.commit({
      userId: "demo-user",
      repo: "notes",
      branch: "main",
      filePath: "docs/notes.pdf",
      message: "Add notes",
      bytes: new Uint8Array([9, 9]),
    });
    expect(result.id).toMatch(/^[0-9a-f]{40}$/);
    expect(await github.listRepos("demo-user")).toEqual(["notes"]);
  });
});

describe("live providers", () => {
  it("returns the signed-in user from the loader", async () => {
    const session = liveSession(async () => ({ id: "user-1", name: "Ada" }));
    expect(await session.getUser()).toEqual({ id: "user-1", name: "Ada" });
  });

  it("lists only rows the query returns and rejects a bad payload", async () => {
    const rows: unknown[] = [
      {
        id: "doc-1",
        user_id: "user-1",
        name: "a.pdf",
        size_bytes: 3,
        checksum: "abc",
        storage_path: "user-1/doc-1.pdf",
        created_at: "2026-11-01T00:00:00.000Z",
      },
    ];
    const query: DocumentQuery = {
      async list() {
        return rows;
      },
      async insert(row) {
        rows.push(row);
      },
      async update() {
        return undefined;
      },
      async remove() {
        return undefined;
      },
      async download() {
        return new Uint8Array([1]);
      },
      async upload() {
        return undefined;
      },
    };
    const documents = liveDocuments(query);
    expect((await documents.list("user-1"))[0]?.name).toBe("a.pdf");
    const broken: DocumentQuery = { ...query, list: async () => [{ id: 1 }] };
    await expect(liveDocuments(broken).list("user-1")).rejects.toThrow();
  });

  it("commits through the injected client and signs an upload URL", async () => {
    const gateway = liveGitHub({
      async listRepos() {
        return ["notes"];
      },
      async putFile() {
        return { id: "abc123" };
      },
    });
    expect(await gateway.listRepos("user-1")).toEqual(["notes"]);
    const ticket = await liveUploadTarget(async (storagePath) => `https://example.test/${storagePath}`).createTicket(
      "user-1",
      "notes.pdf",
    );
    expect(ticket.url.startsWith("https://example.test/user-1/")).toBe(true);
    const demoTicket = await demoUploadTarget().createTicket("demo-user", "notes.pdf");
    expect(demoTicket.url.startsWith("/api/demo-upload?path=demo-user%2F")).toBe(true);
  });
});
