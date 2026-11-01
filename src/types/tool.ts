export type ToolId = "merge" | "split" | "compress" | "sign";

export interface Tool {
  id: ToolId;
  name: string;
  description: string;
  href: string;
}
