import { PageNumbersWorkspace } from "@/components/tools/page-numbers-workspace";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";
import { toolMetadata } from "@/lib/tool-metadata";

export const metadata = toolMetadata("page-numbers");

export default function PageNumbersPage() {
  return (
    <ToolShell tool={getTool("page-numbers")}>
      <PageNumbersWorkspace />
    </ToolShell>
  );
}
