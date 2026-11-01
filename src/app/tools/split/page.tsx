import type { Metadata } from "next";

import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "Split PDF" };

export default function SplitPage() {
  return <ToolShell tool={getTool("split")} />;
}
