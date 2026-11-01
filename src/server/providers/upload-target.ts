import { randomUUID } from "node:crypto";

import { z } from "zod";

import type { UploadTarget, UploadTicket } from "@/server/providers/types";

const fileName = z.string().min(1).max(120);

function storagePath(userId: string, name: string): string {
  const safe = fileName.parse(name).replace(/[^a-zA-Z0-9._-]/g, "-");
  return `${userId}/${randomUUID()}-${safe}`;
}

export function demoUploadTarget(): UploadTarget {
  return {
    async createTicket(userId, name): Promise<UploadTicket> {
      const path = storagePath(userId, name);
      return { path, url: `/api/demo-upload?path=${encodeURIComponent(path)}` };
    },
  };
}

export function liveUploadTarget(sign: (path: string) => Promise<string>): UploadTarget {
  return {
    async createTicket(userId, name): Promise<UploadTicket> {
      const path = storagePath(userId, name);
      return { path, url: await sign(path) };
    },
  };
}
