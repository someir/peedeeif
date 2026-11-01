import { z } from "zod";

import type { HistoryEntry, HistoryStore } from "@/server/providers/types";

const rowSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  action: z.string(),
  input_names: z.array(z.string()),
  document_id: z.string().nullable(),
  created_at: z.string(),
});

export interface HistoryQuery {
  list(userId: string): Promise<unknown>;
  insert(row: z.infer<typeof rowSchema>): Promise<void>;
  remove(userId: string, id: string): Promise<void>;
}

function toEntry(row: z.infer<typeof rowSchema>): HistoryEntry {
  return {
    id: row.id,
    userId: row.user_id,
    action: row.action,
    inputNames: row.input_names,
    documentId: row.document_id,
    createdAt: row.created_at,
  };
}

export function liveHistory(query: HistoryQuery): HistoryStore {
  return {
    async list(userId) {
      return z.array(rowSchema).parse(await query.list(userId)).map(toEntry);
    },
    async add(userId, action, inputNames, documentId) {
      const row = {
        id: crypto.randomUUID(),
        user_id: userId,
        action,
        input_names: [...inputNames],
        document_id: documentId,
        created_at: new Date().toISOString(),
      };
      await query.insert(row);
      return toEntry(row);
    },
    async delete(userId, id) {
      await query.remove(userId, id);
    },
  };
}
