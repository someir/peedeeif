import type { Metadata } from "next";

import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "Image to PDF" };

export default function ImageToPdfPage() {
  return <ToolShell tool={getTool("image-to-pdf")} />;
}
