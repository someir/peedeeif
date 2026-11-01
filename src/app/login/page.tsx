import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
      <p className="max-w-prose text-base">
        Log in with GitHub, land on the dashboard, and sign out.
      </p>
      <p className="w-fit rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground">
        Coming in Stage 3
      </p>
    </main>
  );
}
