import { CompressWorkspace } from "@/components/tools/compress-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";
import { toolMetadata } from "@/lib/tool-metadata";

export const metadata = toolMetadata("compress");

export default function CompressPage() {
  return (
    <ToolShell tool={getTool("compress")}>
      <CompressWorkspace />
    </ToolShell>
  );
}
