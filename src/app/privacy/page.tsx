import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What peedeeif stores, and what stays on your device.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Privacy</h1>
      <p className="text-sm">
        A tool runs in your browser. The file is not uploaded while you merge, split, compress, sign, or convert it. There is no analytics script and no third-party tracker.
      </p>
      <p className="text-sm">
        A visitor who does not sign in has nothing stored. Signing in, saving a file, or committing it is a separate step. You are asked to confirm, and the notice on the result says the file will be uploaded.
      </p>
      <p className="text-sm">
        An account stores the profile, the saved documents, the history, and the repository names you connected. Tokens that have to be kept are encrypted. You can delete all of that data from the account page.
      </p>
      <p className="text-sm">
        The person who runs the database can technically read stored files. That is stated here so it is not a surprise. A PDF is rendered in the browser and is not executed as a program.
      </p>
      <p className="text-sm">
        Demo mode keeps files, history, and repositories on this computer. It does not send them to a hosted account.
      </p>
    </main>
  );
}
