import { SignWorkspace } from "@/components/tools/sign-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";
import { toolMetadata } from "@/lib/tool-metadata";

export const metadata = toolMetadata("sign");

export default function SignPage() {
  return (
    <ToolShell tool={getTool("sign")}>
      <SignWorkspace />
    </ToolShell>
  );
}
