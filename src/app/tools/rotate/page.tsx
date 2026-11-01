import type { Metadata } from "next";

import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "Rotate PDF" };

export default function RotatePage() {
  return <ToolShell tool={getTool("rotate")} />;
}
