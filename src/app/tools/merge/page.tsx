import { MergeWorkspace } from "@/components/tools/merge-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";
import { toolMetadata } from "@/lib/tool-metadata";

export const metadata = toolMetadata("merge");

export default function MergePage() {
  return (
    <ToolShell tool={getTool("merge")}>
      <MergeWorkspace />
    </ToolShell>
  );
}
