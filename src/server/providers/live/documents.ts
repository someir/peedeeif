import { createHash } from "node:crypto";

import { z } from "zod";

import type { DocumentStore, SavedDocument } from "@/server/providers/types";

const rowSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  name: z.string(),
  size_bytes: z.number(),
  checksum: z.string(),
  storage_path: z.string(),
  created_at: z.string(),
});

export interface DocumentQuery {
  list(userId: string): Promise<unknown>;
  insert(row: Record<string, string | number>): Promise<void>;
  update(userId: string, id: string, name: string): Promise<void>;
  remove(userId: string, id: string): Promise<void>;
  download(storagePath: string): Promise<Uint8Array>;
  upload(storagePath: string, bytes: Uint8Array): Promise<void>;
}

function toDocument(row: z.infer<typeof rowSchema>): SavedDocument {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    size: row.size_bytes,
    checksum: row.checksum,
    storagePath: row.storage_path,
    createdAt: row.created_at,
  };
}

export function liveDocuments(query: DocumentQuery): DocumentStore {
  return {
    async list(userId) {
      return z.array(rowSchema).parse(await query.list(userId)).map(toDocument);
    },
    async save(userId, name, bytes) {
      const id = crypto.randomUUID();
      const storagePath = `${userId}/${id}.pdf`;
      await query.upload(storagePath, bytes);
      const row = {
        id,
        user_id: userId,
        name,
        size_bytes: bytes.byteLength,
        checksum: createHash("sha256").update(bytes).digest("hex"),
        storage_path: storagePath,
        created_at: new Date().toISOString(),
      };
      await query.insert(row);
      return toDocument(rowSchema.parse(row));
    },
    async read(userId, id) {
      const documents = await this.list(userId);
      const document = documents.find((item) => item.id === id);
      if (!document || !document.storagePath.startsWith(`${userId}/`)) {
        throw new Error("That document was not found.");
      }
      return query.download(document.storagePath);
    },
    async rename(userId, id, name) {
      await query.update(userId, id, name);
    },
    async delete(userId, id) {
      await query.remove(userId, id);
    },
  };
}
