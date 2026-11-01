import type { Metadata } from "next";

import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "PDF to image" };

export default function PdfToImagePage() {
  return <ToolShell tool={getTool("pdf-to-image")} />;
}
