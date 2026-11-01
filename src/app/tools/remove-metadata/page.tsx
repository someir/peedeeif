import { MetadataWorkspace } from "@/components/tools/metadata-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";
import { toolMetadata } from "@/lib/tool-metadata";

export const metadata = toolMetadata("remove-metadata");

export default function RemoveMetadataPage() {
  return (
    <ToolShell tool={getTool("remove-metadata")}>
      <MetadataWorkspace />
    </ToolShell>
  );
}
