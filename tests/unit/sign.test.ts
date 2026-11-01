import { inflateSync } from "node:zlib";

import { labeledPdf } from "@/lib/pdf/__fixtures__/samples";
import { embedSignature } from "@/lib/pdf/sign";

const TINY_PNG = Uint8Array.from(
  Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  ),
);

function decoded(bytes: Uint8Array): string {
  const text = Buffer.from(bytes).toString("latin1");
  const parts: string[] = [];
  for (const match of text.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)) {
    const raw = Buffer.from(match[1] ?? "", "latin1");
    try {
      parts.push(inflateSync(raw).toString("latin1"));
    } catch {
      parts.push(match[1] ?? "");
    }
  }
  return parts.join("\n");
}

describe("embedSignature", () => {
  it("places the image on the chosen page at the given size", async () => {
    const source = await labeledPdf(["A", "B"]);
    const bytes = await embedSignature(source, TINY_PNG, {
      pages: [2],
      x: 12,
      y: 34,
      width: 80,
      height: 24,
    });
    const text = decoded(bytes);
    expect(text).toContain("12 34 cm");
    expect(text).toContain("80 0 0 24 0 0 cm");
    const pageChunks = text.split("\n/Type /Page\n");
    expect(pageChunks[1] ?? "").not.toContain("/Image-");
    expect(pageChunks[2] ?? "").toContain("/Image-");
  });

  it("rejects an empty signature", async () => {
    const source = await labeledPdf(["A"]);
    await expect(
      embedSignature(source, new Uint8Array(), { pages: [1], x: 0, y: 0, width: 10, height: 10 }),
    ).rejects.toThrow(/empty/);
  });

  it("rejects a page outside the file", async () => {
    const source = await labeledPdf(["A"]);
    await expect(
      embedSignature(source, TINY_PNG, { pages: [3], x: 0, y: 0, width: 10, height: 10 }),
    ).rejects.toThrow(/outside/);
  });

  it("rejects a zero size", async () => {
    const source = await labeledPdf(["A"]);
    await expect(
      embedSignature(source, TINY_PNG, { pages: [1], x: 0, y: 0, width: 0, height: 10 }),
    ).rejects.toThrow(/greater than 0/);
  });
});
