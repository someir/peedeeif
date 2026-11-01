import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DashboardHome } from "@/components/dashboard/dashboard-home";
import { demoDocuments, demoHistory, localDataRoot } from "@/server/providers/demo/json-store";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

async function signOut(): Promise<void> {
  "use server";
  const jar = await cookies();
  jar.set("peedeeif_demo", "", { path: "/", maxAge: 0 });
  redirect("/login");
}

export default async function DashboardPage() {
  const jar = await cookies();
  if (jar.get("peedeeif_demo")?.value !== "1") {
    redirect("/login");
  }
  const root = localDataRoot();
  const [documents, history] = await Promise.all([
    demoDocuments(root).list("demo-user"),
    demoHistory(root).list("demo-user"),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-6 px-4 py-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <div className="flex gap-2">
          <Link className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm" href="/account">
            Account
          </Link>
          <form action={signOut}>
            <button type="submit" className="min-h-11 rounded-md border border-border px-4 text-sm">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <DashboardHome documents={documents} history={history} />
    </main>
  );
}
