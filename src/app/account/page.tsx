import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { DeleteDataButton } from "@/components/account/delete-data-button";
import { RepoPanel } from "@/components/account/repo-panel";
import { demoGitHub } from "@/server/providers/demo/github";
import { localDataRoot } from "@/server/providers/demo/json-store";

export const metadata: Metadata = { title: "Account" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const jar = await cookies();
  if (jar.get("peedeeif_demo")?.value !== "1") {
    redirect("/login");
  }
  const repos = await demoGitHub(localDataRoot()).listRepos("demo-user");

  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-6 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Account</h1>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Connected repositories</h2>
        {repos.length === 0 ? (
          <p className="text-sm text-muted-foreground">No repositories yet. Connect one below, then commit from a tool.</p>
        ) : (
          <ul className="flex flex-col gap-1 text-sm">
            {repos.map((repo) => (
              <li key={repo} className="font-mono">
                {repo}
              </li>
            ))}
          </ul>
        )}
      </section>
      <RepoPanel repos={repos} />
      <DeleteDataButton />
      <p className="text-sm text-muted-foreground">This removes saved files and history on this computer after you confirm.</p>
    </main>
  );
}
