import type { Metadata } from "next";

import { DeletePagesWorkspace } from "@/components/tools/delete-pages-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "Delete pages" };

export default function DeletePagesPage() {
  return (
    <ToolShell tool={getTool("delete-pages")}>
      <DeletePagesWorkspace />
    </ToolShell>
  );
}
