import Link from "next/link";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TOOL_ICONS } from "@/lib/constants";
import type { Tool } from "@/types/tool";

export function ToolCard({ tool }: { tool: Tool }) {
  const Icon = TOOL_ICONS[tool.id];

  return (
    <Link
      href={tool.href}
      className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <Card className="h-full transition-colors hover:ring-primary">
        <CardHeader>
          <Icon aria-hidden="true" className="size-6 text-primary" />
          <CardTitle>{tool.name}</CardTitle>
          <CardDescription>{tool.description}</CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}
