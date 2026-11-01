import { PdfToTextWorkspace } from "@/components/tools/pdf-to-text-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";
import { toolMetadata } from "@/lib/tool-metadata";

export const metadata = toolMetadata("pdf-to-text");

export default function PdfToTextPage() {
  return (
    <ToolShell tool={getTool("pdf-to-text")}>
      <PdfToTextWorkspace />
    </ToolShell>
  );
}
