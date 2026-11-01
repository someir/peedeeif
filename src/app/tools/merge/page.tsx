import type { Metadata } from "next";

import { MergeWorkspace } from "@/components/tools/merge-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "Merge PDF" };

export default function MergePage() {
  return (
    <ToolShell tool={getTool("merge")}>
      <MergeWorkspace />
    </ToolShell>
  );
}
