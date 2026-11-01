"use client";

export function DeleteDataButton() {
  async function run() {
    if (!window.confirm("Delete all saved files and history on this computer?")) {
      return;
    }
    await fetch("/api/account/data", { method: "DELETE" });
    window.location.assign("/account");
  }

  return (
    <button
      type="button"
      className="min-h-11 rounded-md border border-destructive px-4 text-sm text-destructive"
      onClick={() => void run()}
    >
      Delete all my data
    </button>
  );
}
