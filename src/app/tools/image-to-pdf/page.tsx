import { ImageToPdfWorkspace } from "@/components/tools/image-to-pdf-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";
import { toolMetadata } from "@/lib/tool-metadata";

export const metadata = toolMetadata("image-to-pdf");

export default function ImageToPdfPage() {
  return (
    <ToolShell tool={getTool("image-to-pdf")}>
      <ImageToPdfWorkspace />
    </ToolShell>
  );
}
