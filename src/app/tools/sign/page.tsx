import type { Metadata } from "next";

import { SignWorkspace } from "@/components/tools/sign-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "Sign PDF" };

export default function SignPage() {
  return (
    <ToolShell tool={getTool("sign")}>
      <SignWorkspace />
    </ToolShell>
  );
}
