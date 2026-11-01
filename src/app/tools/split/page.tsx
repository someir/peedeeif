import { SplitWorkspace } from "@/components/tools/split-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";
import { toolMetadata } from "@/lib/tool-metadata";

export const metadata = toolMetadata("split");

export default function SplitPage() {
  return (
    <ToolShell tool={getTool("split")}>
      <SplitWorkspace />
    </ToolShell>
  );
}
