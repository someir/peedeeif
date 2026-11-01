import { readdir, rm, stat } from "node:fs/promises";
import path from "node:path";

import { getAppMode } from "@/lib/mode";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function GET(request: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization");
  if (!secret || header !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (getAppMode() !== "demo") {
    return Response.json({ ok: true, removed: 0 });
  }

  const root = path.join(process.cwd(), ".local-data", "temp");
  let removed = 0;
  let names: string[] = [];
  try {
    names = await readdir(root);
  } catch {
    names = [];
  }
  const cutoff = Date.now() - DAY_MS;
  for (const name of names) {
    if (name.includes("..") || name.includes("/") || name.includes("\\")) {
      continue;
    }
    const full = path.join(root, name);
    const info = await stat(full);
    if (info.mtimeMs < cutoff) {
      await rm(full, { force: true });
      removed += 1;
    }
  }
  return Response.json({ ok: true, removed });
}
