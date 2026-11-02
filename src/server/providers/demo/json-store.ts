import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { z } from "zod";

import type { DocumentStore, HistoryEntry, HistoryStore, SavedDocument } from "@/server/providers/types";

interface DemoData {
  documents: SavedDocument[];
  history: HistoryEntry[];
}

const dataSchema = z.object({
  documents: z.array(z.custom<SavedDocument>()).default([]),
  history: z.array(z.custom<HistoryEntry>()).default([]),
});

async function readData(root: string): Promise<DemoData> {
  const target = path.join(root, "db.json");
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return dataSchema.parse(JSON.parse(await readFile(target, "utf8")));
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
  }
  return { documents: [], history: [] };
}

async function writeData(root: string, data: DemoData): Promise<void> {
  await mkdir(root, { recursive: true });
  const target = path.join(root, "db.json");
  const temporary = path.join(root, `db.${randomUUID()}.tmp`);
  await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  try {
    await rename(temporary, target);
  } catch {
    await rm(target, { force: true });
    await rename(temporary, target);
  }
}

function filePath(root: string, storagePath: string): string {
  if (storagePath.includes("..") || path.isAbsolute(storagePath)) {
    throw new Error("That storage path is not allowed.");
  }
  return path.join(root, "files", storagePath);
}

export function demoDocuments(root: string): DocumentStore {
  return {
    async list(userId) {
      const data = await readData(root);
      return data.documents.filter((document) => document.userId === userId);
    },
    async save(userId, name, bytes) {
      const id = randomUUID();
      const storagePath = path.posix.join(userId, `${id}.pdf`);
      const document: SavedDocument = {
        id,
        userId,
        name,
        size: bytes.byteLength,
        checksum: createHash("sha256").update(bytes).digest("hex"),
        storagePath,
        createdAt: new Date().toISOString(),
      };
      await mkdir(path.dirname(filePath(root, storagePath)), { recursive: true });
      await writeFile(filePath(root, storagePath), bytes);
      const data = await readData(root);
      data.documents.push(document);
      await writeData(root, data);
      return document;
    },
    async read(userId, id) {
      const data = await readData(root);
      const document = data.documents.find((item) => item.id === id && item.userId === userId);
      if (!document) {
        throw new Error("That document was not found.");
      }
      return new Uint8Array(await readFile(filePath(root, document.storagePath)));
    },
    async rename(userId, id, name) {
      const data = await readData(root);
      const document = data.documents.find((item) => item.id === id && item.userId === userId);
      if (!document) {
        throw new Error("That document was not found.");
      }
      document.name = name;
      await writeData(root, data);
    },
    async delete(userId, id) {
      const data = await readData(root);
      const document = data.documents.find((item) => item.id === id && item.userId === userId);
      if (!document) {
        throw new Error("That document was not found.");
      }
      await rm(filePath(root, document.storagePath), { force: true });
      data.documents = data.documents.filter((item) => item.id !== id);
      await writeData(root, data);
    },
  };
}

export function demoHistory(root: string): HistoryStore {
  return {
    async list(userId) {
      const data = await readData(root);
      return data.history.filter((entry) => entry.userId === userId);
    },
    async add(userId, action, inputNames, documentId) {
      const entry: HistoryEntry = {
        id: randomUUID(),
        userId,
        action,
        inputNames: [...inputNames],
        documentId,
        createdAt: new Date().toISOString(),
      };
      const data = await readData(root);
      data.history.push(entry);
      await writeData(root, data);
      return entry;
    },
    async delete(userId, id) {
      const data = await readData(root);
      data.history = data.history.filter((entry) => !(entry.id === id && entry.userId === userId));
      await writeData(root, data);
    },
  };
}

export async function rememberUploaded(
  root: string,
  userId: string,
  name: string,
  storagePath: string,
): Promise<SavedDocument> {
  if (!storagePath.startsWith(`${userId}/`) || storagePath.includes("..")) {
    throw new Error("That storage path is not allowed.");
  }
  const full = filePath(root, storagePath);
  const bytes = new Uint8Array(await readFile(full));
  const document: SavedDocument = {
    id: randomUUID(),
    userId,
    name,
    size: bytes.byteLength,
    checksum: createHash("sha256").update(bytes).digest("hex"),
    storagePath,
    createdAt: new Date().toISOString(),
  };
  const data = await readData(root);
  data.documents.push(document);
  await writeData(root, data);
  return document;
}

export function localDataRoot(): string {
  return path.join(process.cwd(), ".local-data");
}
