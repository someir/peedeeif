"use client";

import { z } from "zod";

import { notify, notifyError } from "@/components/tools/notify";

const ticketSchema = z.object({
  path: z.string().min(1),
  url: z.string().min(1),
});

export async function saveToAccount(name: string, bytes: Uint8Array): Promise<void> {
  const ticketResponse = await fetch("/api/upload-ticket", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (ticketResponse.status === 401) {
    notify("Sign in to save this file. Saving uploads it, and only after you confirm.");
    return;
  }
  if (!ticketResponse.ok) {
    notifyError("We could not start the save.");
    return;
  }
  const body: unknown = await ticketResponse.json();
  const ticket = ticketSchema.safeParse(body);
  if (!ticket.success) {
    notifyError("We could not start the save.");
    return;
  }
  const uploaded = await fetch(ticket.data.url, { method: "PUT", body: new Uint8Array(bytes) });
  if (!uploaded.ok) {
    notifyError("The upload did not finish.");
    return;
  }
  const saved = await fetch("/api/documents", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name, path: ticket.data.path }),
  });
  if (!saved.ok) {
    notifyError("The file uploaded, but it was not added to your account.");
    return;
  }
  notify("Saved to your account.");
}
