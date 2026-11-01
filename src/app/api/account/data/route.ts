import { cookies } from "next/headers";

import { getAppMode } from "@/lib/mode";
import { demoDocuments, demoHistory, localDataRoot } from "@/server/providers/demo/json-store";

export const runtime = "nodejs";

export async function DELETE(): Promise<Response> {
  if (getAppMode() !== "demo") {
    return Response.json({ error: "Not available." }, { status: 404 });
  }
  const jar = await cookies();
  if (jar.get("peedeeif_demo")?.value !== "1") {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }
  const root = localDataRoot();
  const documents = demoDocuments(root);
  const history = demoHistory(root);
  for (const document of await documents.list("demo-user")) {
    await documents.delete("demo-user", document.id);
  }
  for (const entry of await history.list("demo-user")) {
    await history.delete("demo-user", entry.id);
  }
  return Response.json({ ok: true });
}
