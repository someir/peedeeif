import type { Metadata } from "next";

import { REPO_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Open source",
  description: "peedeeif is released under the MIT license.",
};

export default function OpenSourcePage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Open source</h1>
      <p className="text-sm">
        peedeeif is released under the MIT license. You can read, use, and change the code, and you keep the copyright notice.
      </p>
      <p className="text-sm">
        The repository is{" "}
        <a className="text-primary underline" href={REPO_URL}>
          {REPO_URL}
        </a>
        . Issues and small pull requests are welcome. Do not open a pull request that adds a new dependency without agreeing it first.
      </p>
    </main>
  );
}
