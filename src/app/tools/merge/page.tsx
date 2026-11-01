import type { Metadata } from "next";

import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "Merge PDF" };

export default function MergePage() {
  return <ToolShell tool={getTool("merge")} />;
}
