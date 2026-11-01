import type { Metadata } from "next";

import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "Page numbers" };

export default function PageNumbersPage() {
  return <ToolShell tool={getTool("page-numbers")} />;
}
