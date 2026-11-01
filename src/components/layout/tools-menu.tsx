"use client";

import Link from "next/link";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { GROUP_LABELS, GROUP_ORDER, toolsInGroup } from "@/lib/constants";

export function ToolsMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="min-h-11 rounded-sm px-3 text-sm font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
        Tools
      </DropdownMenuTrigger>
      <DropdownMenuContent className="max-h-[70vh] w-64">
        {GROUP_ORDER.map((group) => (
          <DropdownMenuGroup key={group}>
            <DropdownMenuLabel>{GROUP_LABELS[group]}</DropdownMenuLabel>
            {toolsInGroup(group).map((tool) => (
              <DropdownMenuItem
                key={tool.id}
                render={<Link href={tool.href} />}
                className="min-h-11"
              >
                {tool.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
