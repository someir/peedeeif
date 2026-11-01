import type { Metadata } from "next";

import { PdfToImageWorkspace } from "@/components/tools/pdf-to-image-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "PDF to image" };

export default function PdfToImagePage() {
  return (
    <ToolShell tool={getTool("pdf-to-image")}>
      <PdfToImageWorkspace />
    </ToolShell>
  );
}
