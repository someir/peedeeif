import { PdfToImageWorkspace } from "@/components/tools/pdf-to-image-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";
import { toolMetadata } from "@/lib/tool-metadata";

export const metadata = toolMetadata("pdf-to-image");

export default function PdfToImagePage() {
  return (
    <ToolShell tool={getTool("pdf-to-image")}>
      <PdfToImageWorkspace />
    </ToolShell>
  );
}
