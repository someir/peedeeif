"use client";

import { toast } from "sonner";

export function notify(message: string): void {
  toast(message);
}

export function notifyError(message: string): void {
  toast.error(message);
}

export function askToSave(): void {
  notify("Sign in to save this file. Saving uploads it, and only after you confirm.");
}

export function askToCommit(): void {
  notify("Sign in to commit this file. Committing uploads it, and only after you confirm.");
}
