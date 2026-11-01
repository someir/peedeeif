"use client";

import { toast } from "sonner";

export function notify(message: string): void {
  toast(message);
}

export function notifyError(message: string): void {
  toast.error(message);
}
