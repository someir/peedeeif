export type ToolId =
  | "merge"
  | "split"
  | "rotate"
  | "delete-pages"
  | "page-numbers"
  | "sign"
  | "watermark"
  | "remove-metadata"
  | "image-to-pdf"
  | "pdf-to-image"
  | "pdf-to-text"
  | "compress";

export type ToolGroupId = "organize" | "edit" | "convert" | "optimize";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface Tool {
  id: ToolId;
  name: string;
  description: string;
  href: string;
  group: ToolGroupId;
  ready: boolean;
  howItWorks: readonly [string, string, string];
  faq: readonly [FaqItem, FaqItem, FaqItem];
}
