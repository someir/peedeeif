import type { Metadata } from "next";

import { getTool } from "@/lib/constants";
import type { ToolId } from "@/types/tool";

export function toolMetadata(id: ToolId): Metadata {
  const tool = getTool(id);
  return { title: tool.name, description: tool.description };
}
