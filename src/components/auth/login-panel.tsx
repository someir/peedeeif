"use client";

import { useState } from "react";

export function LoginPanel({ mode }: { mode: "demo" | "live" }) {
  const [message, setMessage] = useState<string | null>(null);

  async function continueDemo() {
    const response = await fetch("/api/demo-login", { method: "POST" });
    if (!response.ok) {
      setMessage("Demo login is not available.");
      return;
    }
    window.location.assign("/dashboard");
  }

  return (
    <div className="flex flex-col gap-3">
      {mode === "demo" ? (
        <button
          type="button"
          className="min-h-11 w-fit rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          onClick={() => void continueDemo()}
        >
          Continue as demo user
        </button>
      ) : (
        <a
          className="inline-flex min-h-11 w-fit items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          href="/api/auth/github"
        >
          Continue with GitHub
        </a>
      )}
      {message ? (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
    </div>
  );
}
