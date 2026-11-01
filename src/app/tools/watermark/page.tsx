import { ToolShell } from "@/components/tools/tool-shell";
import { WatermarkWorkspace } from "@/components/tools/watermark-workspace";
import { getTool } from "@/lib/constants";
import { toolMetadata } from "@/lib/tool-metadata";

export const metadata = toolMetadata("watermark");

export default function WatermarkPage() {
  return (
    <ToolShell tool={getTool("watermark")}>
      <WatermarkWorkspace />
    </ToolShell>
  );
}
