import { RotateWorkspace } from "@/components/tools/rotate-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";
import { toolMetadata } from "@/lib/tool-metadata";

export const metadata = toolMetadata("rotate");

export default function RotatePage() {
  return (
    <ToolShell tool={getTool("rotate")}>
      <RotateWorkspace />
    </ToolShell>
  );
}
