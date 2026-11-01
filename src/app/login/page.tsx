import type { Metadata } from "next";

import { LoginPanel } from "@/components/auth/login-panel";
import { getAppMode } from "@/lib/mode";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  const mode = getAppMode();
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
      <p className="max-w-prose text-base">
        {mode === "demo"
          ? "Demo mode keeps your files on this computer."
          : "Sign in with GitHub to save files and commit them."}
      </p>
      <LoginPanel mode={mode} />
    </main>
  );
}
