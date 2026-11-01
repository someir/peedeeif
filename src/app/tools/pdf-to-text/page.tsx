import type { Metadata } from "next";

import { PdfToTextWorkspace } from "@/components/tools/pdf-to-text-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "PDF to text" };

export default function PdfToTextPage() {
  return (
    <ToolShell tool={getTool("pdf-to-text")}>
      <PdfToTextWorkspace />
    </ToolShell>
  );
}
