import type { Metadata } from "next";

import { ToolShell } from "@/components/tools/tool-shell";
import { WatermarkWorkspace } from "@/components/tools/watermark-workspace";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "Watermark" };

export default function WatermarkPage() {
  return (
    <ToolShell tool={getTool("watermark")}>
      <WatermarkWorkspace />
    </ToolShell>
  );
}
