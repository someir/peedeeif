import { cookies } from "next/headers";
import { z } from "zod";

import { getAppMode } from "@/lib/mode";
import { demoGitHub } from "@/server/providers/demo/github";
import { localDataRoot } from "@/server/providers/demo/json-store";

export const runtime = "nodejs";

async function allowed(): Promise<boolean> {
  if (getAppMode() !== "demo") {
    return false;
  }
  const jar = await cookies();
  return jar.get("peedeeif_demo")?.value === "1";
}

export async function GET(): Promise<Response> {
  if (!(await allowed())) {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }
  const repos = await demoGitHub(localDataRoot()).listRepos("demo-user");
  return Response.json({ repos });
}

export async function POST(request: Request): Promise<Response> {
  if (!(await allowed())) {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }
  const parsed = z.object({ repo: z.string().regex(/^[A-Za-z0-9._-]+$/) }).safeParse(await request.json());
  if (!parsed.success) {
    return Response.json({ error: "Use letters, numbers, dots or dashes in the repository name." }, { status: 400 });
  }
  await demoGitHub(localDataRoot()).connectRepo("demo-user", parsed.data.repo);
  return Response.json({ ok: true });
}
