import type { Metadata } from "next";

import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/constants";

export const metadata: Metadata = { title: "Remove metadata" };

export default function RemoveMetadataPage() {
  return <ToolShell tool={getTool("remove-metadata")} />;
}
