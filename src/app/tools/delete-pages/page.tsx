import { DeletePagesWorkspace } from "@/components/tools/delete-pages-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";
import { toolMetadata } from "@/lib/tool-metadata";

export const metadata = toolMetadata("delete-pages");

export default function DeletePagesPage() {
  return (
    <ToolShell tool={getTool("delete-pages")}>
      <DeletePagesWorkspace />
    </ToolShell>
  );
}
