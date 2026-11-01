import type { Metadata } from "next";

import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "Compress PDF" };

export default function CompressPage() {
  return <ToolShell tool={getTool("compress")} />;
}
