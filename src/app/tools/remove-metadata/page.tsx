import type { Metadata } from "next";

import { MetadataWorkspace } from "@/components/tools/metadata-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "Remove metadata" };

export default function RemoveMetadataPage() {
  return (
    <ToolShell tool={getTool("remove-metadata")}>
      <MetadataWorkspace />
    </ToolShell>
  );
}
