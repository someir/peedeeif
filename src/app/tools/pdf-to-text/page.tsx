import type { Metadata } from "next";

import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "PDF to text" };

export default function PdfToTextPage() {
  return <ToolShell tool={getTool("pdf-to-text")} />;
}
