import {
  Combine,
  Eraser,
  FileImage,
  FileText,
  Hash,
  Image,
  PenLine,
  RotateCw,
  Scissors,
  Shrink,
  Stamp,
  Trash2,
  type LucideIcon,
} from "lucide-react";

import type { Tool, ToolGroupId, ToolId } from "@/types/tool";

export const REPO_URL = "https://github.com/someir/peedeeif";

export const GROUP_LABELS: Record<ToolGroupId, string> = {
  organize: "Organize",
  edit: "Edit",
  convert: "Convert",
  optimize: "Optimize",
};

const steps = (one: string, two: string, three: string) =>
  [one, two, three] as const;

const faq = (
  a: [string, string],
  b: [string, string],
  c: [string, string],
) =>
  [
    { question: a[0], answer: a[1] },
    { question: b[0], answer: b[1] },
    { question: c[0], answer: c[1] },
  ] as const;

export const TOOLS: readonly Tool[] = [
  {
    id: "merge",
    name: "Merge PDF",
    description: "Combine two or more PDFs into one file, in the order you choose.",
    href: "/tools/merge",
    group: "organize",
    ready: false,
    howItWorks: steps(
      "Add two or more PDFs.",
      "Drag them into order, or use the move buttons.",
      "Download one PDF with every page.",
    ),
    faq: faq(
      ["Is there a size limit?", "Each file must be 50 MB or smaller, and the set must be 150 MB or smaller."],
      ["Can I remove a file?", "Yes. Remove any file before you merge."],
      ["Where does this run?", "In your browser, on this device."],
    ),
  },
  {
    id: "split",
    name: "Split PDF",
    description: "Keep the pages you choose, or save every page as its own file.",
    href: "/tools/split",
    group: "organize",
    ready: false,
    howItWorks: steps(
      "Add one PDF.",
      "Type ranges such as 1-3,5, pick every N pages, or save each page.",
      "Download a PDF, or a zip when there are several files.",
    ),
    faq: faq(
      ["What does 1-3,5 mean?", "Pages 1, 2, 3 and 5."],
      ["What if a page number is too high?", "You get a plain message and nothing is downloaded."],
      ["Where does this run?", "In your browser, on this device."],
    ),
  },
  {
    id: "rotate",
    name: "Rotate PDF",
    description: "Turn one page or every page left, right, or upside down.",
    href: "/tools/rotate",
    group: "organize",
    ready: false,
    howItWorks: steps(
      "Add one PDF.",
      "Choose 90 degrees left, 90 degrees right, or 180.",
      "Apply it to one page or every page, then download.",
    ),
    faq: faq(
      ["Can I rotate a single page?", "Yes. The thumbnails show the change."],
      ["Does this crop the page?", "No. It only turns the page."],
      ["Where does this run?", "In your browser, on this device."],
    ),
  },
  {
    id: "delete-pages",
    name: "Delete pages",
    description: "Remove the pages you do not want and download the rest.",
    href: "/tools/delete-pages",
    group: "organize",
    ready: false,
    howItWorks: steps(
      "Add one PDF.",
      "Select pages on the grid, or type a range.",
      "Download the PDF without those pages.",
    ),
    faq: faq(
      ["Can I delete every page?", "No. At least one page has to stay."],
      ["Can I type the pages?", "Yes. Ranges work as well as the page grid."],
      ["Where does this run?", "In your browser, on this device."],
    ),
  },
  {
    id: "page-numbers",
    name: "Page numbers",
    description: "Stamp a page number on each page, in the place and style you pick.",
    href: "/tools/page-numbers",
    group: "organize",
    ready: false,
    howItWorks: steps(
      "Add one PDF.",
      "Choose the corner, the format, the start number and the size.",
      "Download the numbered PDF.",
    ),
    faq: faq(
      ["Can I skip the first page?", "Yes."],
      ["Which formats are there?", "1, Page 1, and 1 of N."],
      ["Where does this run?", "In your browser, on this device."],
    ),
  },
  {
    id: "sign",
    name: "Sign PDF",
    description: "Place a visual signature on a page and download the PDF.",
    href: "/tools/sign",
    group: "edit",
    ready: false,
    howItWorks: steps(
      "Add one PDF.",
      "Draw, type or upload a signature and place it on the page.",
      "Download the PDF. Saving or committing a copy uploads it, and asks you first.",
    ),
    faq: faq(
      ["Is this a certified signature?", "No. It is a visual signature drawn onto the page."],
      ["Can I put it on every page?", "Yes. This page, every page, or the last page."],
      ["Does signing upload my file?", "Placing the signature stays in the browser. Save and Commit upload only after you confirm."],
    ),
  },
  {
    id: "watermark",
    name: "Watermark",
    description: "Add text or an image across the pages you choose.",
    href: "/tools/watermark",
    group: "edit",
    ready: false,
    howItWorks: steps(
      "Add one PDF.",
      "Set the text or image, size, opacity, colour and rotation.",
      "Apply it to all pages or a range, then download.",
    ),
    faq: faq(
      ["Can the mark repeat?", "Yes. Choose a single mark or a tiled one."],
      ["Can I use an image?", "Yes. You can watermark with text or an image."],
      ["Where does this run?", "In your browser, on this device."],
    ),
  },
  {
    id: "remove-metadata",
    name: "Remove metadata",
    description: "Clear the document info, XMP, Producer and Creator fields.",
    href: "/tools/remove-metadata",
    group: "edit",
    ready: false,
    howItWorks: steps(
      "Add one PDF.",
      "Read the list of details found in the file.",
      "Download a copy with those details removed.",
    ),
    faq: faq(
      ["What is removed?", "The Info dictionary, the XMP stream, and the Producer and Creator fields."],
      ["Does this change the pages?", "No. The page contents stay as they are."],
      ["Where does this run?", "In your browser, on this device."],
    ),
  },
  {
    id: "image-to-pdf",
    name: "Image to PDF",
    description: "Turn JPG, PNG, WebP, GIF or BMP pictures into one PDF.",
    href: "/tools/image-to-pdf",
    group: "convert",
    ready: false,
    howItWorks: steps(
      "Add one or more images.",
      "Choose the page size, orientation, margin and order.",
      "Download one PDF.",
    ),
    faq: faq(
      ["Which images work?", "JPG, PNG, WebP, GIF and BMP. HEIC is not supported."],
      ["Is there a size limit?", "Each file must be 50 MB or smaller, and the set must be 150 MB or smaller."],
      ["Where does this run?", "In your browser, on this device."],
    ),
  },
  {
    id: "pdf-to-image",
    name: "PDF to image",
    description: "Save pages as PNG or JPG images.",
    href: "/tools/pdf-to-image",
    group: "convert",
    ready: false,
    howItWorks: steps(
      "Add one PDF.",
      "Choose PNG or JPG, a scale from 1x to 3x, and the pages.",
      "Download one image, or a zip when there are several.",
    ),
    faq: faq(
      ["Can I stop a long job?", "Yes. Progress is shown and you can cancel."],
      ["Why is there a size cap?", "Very large canvases are refused so the browser does not run out of memory."],
      ["Where does this run?", "In your browser, on this device."],
    ),
  },
  {
    id: "pdf-to-text",
    name: "PDF to text",
    description: "Copy the text out of a PDF, page by page.",
    href: "/tools/pdf-to-text",
    group: "convert",
    ready: false,
    howItWorks: steps(
      "Add one PDF.",
      "Choose whether to mark each page.",
      "Download a .txt file or copy the text.",
    ),
    faq: faq(
      ["What if the PDF is a scan?", "You will be told it looks scanned. Text recognition is not available."],
      ["Can I copy without downloading?", "Yes. Use Copy."],
      ["Where does this run?", "In your browser, on this device."],
    ),
  },
  {
    id: "compress",
    name: "Compress PDF",
    description: "Shrink a PDF and compare the size before and after.",
    href: "/tools/compress",
    group: "optimize",
    ready: false,
    howItWorks: steps(
      "Add one PDF.",
      "Choose Keep text or Smaller.",
      "Download the smaller file, or keep the original if it did not shrink.",
    ),
    faq: faq(
      ["What is Smaller?", "Pages are rebuilt as images. Text may no longer be selectable."],
      ["What if it does not shrink?", "You are told the file is already well compressed, and the original is offered."],
      ["Where does this run?", "In your browser, on this device."],
    ),
  },
];

export const TOOL_ICONS: Record<ToolId, LucideIcon> = {
  merge: Combine,
  split: Scissors,
  rotate: RotateCw,
  "delete-pages": Trash2,
  "page-numbers": Hash,
  sign: PenLine,
  watermark: Stamp,
  "remove-metadata": Eraser,
  "image-to-pdf": FileImage,
  "pdf-to-image": Image,
  "pdf-to-text": FileText,
  compress: Shrink,
};

export const GROUP_ORDER: readonly ToolGroupId[] = [
  "organize",
  "edit",
  "convert",
  "optimize",
];

export function getTool(id: ToolId): Tool {
  const tool = TOOLS.find((item) => item.id === id);
  if (!tool) {
    throw new Error(`Unknown tool: ${id}`);
  }
  return tool;
}

export function toolsInGroup(group: ToolGroupId): readonly Tool[] {
  return TOOLS.filter((tool) => tool.group === group);
}
