import { Combine, PenLine, Scissors, Shrink, type LucideIcon } from "lucide-react";

import type { Tool, ToolId } from "@/types/tool";

export const REPO_URL = "https://github.com/someir/peedeeif";

export const TOOLS: readonly Tool[] = [
  {
    id: "merge",
    name: "Merge PDF",
    description: "Combine two or more PDFs into one file, in the order you choose.",
    href: "/tools/merge",
  },
  {
    id: "split",
    name: "Split PDF",
    description: "Keep the pages you choose, or save every page as its own file.",
    href: "/tools/split",
  },
  {
    id: "compress",
    name: "Compress PDF",
    description: "Shrink an image-heavy PDF and compare the size before and after.",
    href: "/tools/compress",
  },
  {
    id: "sign",
    name: "Sign & Commit",
    description:
      "Place a visual signature on a page, then store a copy in your GitHub repository.",
    href: "/tools/sign",
  },
];

export const TOOL_ICONS: Record<ToolId, LucideIcon> = {
  merge: Combine,
  split: Scissors,
  compress: Shrink,
  sign: PenLine,
};
