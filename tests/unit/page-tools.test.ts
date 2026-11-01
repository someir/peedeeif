import { inflateSync } from "node:zlib";

import { PDFDocument } from "pdf-lib";

import { corruptPdf, labeledPdf } from "@/lib/pdf/__fixtures__/samples";
import { deletePages } from "@/lib/pdf/delete-pages";
import { inspectMetadata, metadataLines, readMetadata, removeMetadata } from "@/lib/pdf/metadata";
import { addPageNumbers, needsCanvasText } from "@/lib/pdf/page-numbers";
import { rotatePages } from "@/lib/pdf/rotate";
import { addImageWatermark, addTextWatermark } from "@/lib/pdf/watermark";

async function open(bytes: Uint8Array): Promise<PDFDocument> {
  return PDFDocument.load(bytes);
}

function decodedStreams(bytes: Uint8Array): string {
  const text = Buffer.from(bytes).toString("latin1");
  const parts: string[] = [];
  const pattern = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  for (const match of text.matchAll(pattern)) {
    const raw = Buffer.from(match[1] ?? "", "latin1");
    try {
      parts.push(inflateSync(raw).toString("latin1"));
    } catch {
      parts.push(match[1] ?? "");
    }
  }
  return parts
    .join("\n")
    .replace(/<([0-9A-Fa-f]+)>/g, (_full, hex: string) => {
      if (hex.length % 2 !== 0) {
        return _full;
      }
      let out = "";
      for (let index = 0; index < hex.length; index += 2) {
        out += String.fromCharCode(Number.parseInt(hex.slice(index, index + 2), 16));
      }
      return out;
    });
}

describe("rotatePages", () => {
  it("turns the chosen page 90 degrees right", async () => {
    const source = await labeledPdf(["A", "B"]);
    const bytes = await rotatePages(source, "right", [1]);
    const document = await open(bytes);
    expect(document.getPage(0).getRotation().angle).toBe(90);
    expect(document.getPage(1).getRotation().angle).toBe(0);
  });

  it("turns every page upside down", async () => {
    const source = await labeledPdf(["A", "B"]);
    const bytes = await rotatePages(source, "half", [1, 2]);
    const document = await open(bytes);
    expect(document.getPages().map((page) => page.getRotation().angle)).toEqual([180, 180]);
  });

  it("leaves pages alone when none are selected", async () => {
    const source = await labeledPdf(["A"]);
    const bytes = await rotatePages(source, "left", []);
    const document = await open(bytes);
    expect(document.getPage(0).getRotation().angle).toBe(0);
  });

  it("rejects a page number past the end", async () => {
    const source = await labeledPdf(["A"]);
    await expect(rotatePages(source, "left", [4])).rejects.toThrow(/outside/);
  });

  it("rejects a corrupt file", async () => {
    await expect(rotatePages(corruptPdf(), "right", [1])).rejects.toThrow();
  });
});

describe("deletePages", () => {
  it("drops the selected pages", async () => {
    const source = await labeledPdf(["A", "B", "C"]);
    const result = await deletePages(source, [2]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect((await open(result.bytes)).getPageCount()).toBe(2);
    }
  });

  it("refuses to delete every page", async () => {
    const source = await labeledPdf(["A", "B"]);
    const result = await deletePages(source, [1, 2]);
    expect(result).toEqual({ ok: false, message: "At least one page has to stay." });
  });

  it("refuses a request that includes every page even with duplicates", async () => {
    const source = await labeledPdf(["Only"]);
    const result = await deletePages(source, [1, 1]);
    expect(result.ok).toBe(false);
  });

  it("rejects a page outside the file", async () => {
    const source = await labeledPdf(["A", "B"]);
    const result = await deletePages(source, [9]);
    expect(result).toEqual({ ok: false, message: "That page is outside this PDF." });
  });
});

describe("addPageNumbers", () => {
  it("draws a page label into the file", async () => {
    const source = await labeledPdf(["A", "B"]);
    const bytes = await addPageNumbers(source, {
      format: "page",
      place: "bottom-center",
      start: 1,
      skipFirst: false,
      fontSize: 12,
      margin: 24,
    });
    expect(decodedStreams(bytes)).toContain("Page 1");
  });

  it("skips the first page", async () => {
    const source = await labeledPdf(["A", "B"]);
    const bytes = await addPageNumbers(source, {
      format: "number",
      place: "top-left",
      start: 4,
      skipFirst: true,
      fontSize: 12,
      margin: 24,
    });
    const text = decodedStreams(bytes);
    expect(text).toContain("4 Tj");
    expect(text).not.toContain("Page 1");
  });

  it("flags characters a standard font cannot draw", () => {
    expect(needsCanvasText("Page 1")).toBe(false);
    expect(needsCanvasText("第 1 页")).toBe(true);
  });

  it("rejects a font size of zero", async () => {
    const source = await labeledPdf(["A"]);
    await expect(
      addPageNumbers(source, {
        format: "number",
        place: "bottom-left",
        start: 1,
        skipFirst: false,
        fontSize: 0,
        margin: 24,
      }),
    ).rejects.toThrow(/Font size/);
  });

  it("rejects a negative margin", async () => {
    const source = await labeledPdf(["A"]);
    await expect(
      addPageNumbers(source, {
        format: "number",
        place: "bottom-left",
        start: 1,
        skipFirst: false,
        fontSize: 12,
        margin: -1,
      }),
    ).rejects.toThrow(/Margin/);
  });
});

describe("watermark and metadata", () => {
  it("draws watermark text", async () => {
    const source = await labeledPdf(["A"]);
    const bytes = await addTextWatermark(source, {
      text: "DRAFT",
      fontSize: 24,
      opacity: 0.4,
      color: { r: 0.6, g: 0.4, b: 0 },
      rotation: 30,
      tiled: false,
      pages: [1],
    });
    expect(decodedStreams(bytes)).toContain("DRAFT");
  });

  it("clears info fields and reports before and after", async () => {
    const document = await PDFDocument.create();
    document.addPage();
    document.setTitle("Secret title");
    document.setAuthor("Ada");
    document.setProducer("Probe");
    document.setCreator("Probe");
    const source = await document.save();
    const result = await removeMetadata(source);
    expect(result.before.some((line) => line.includes("Secret title"))).toBe(true);
    const reloaded = await PDFDocument.load(result.bytes, { updateMetadata: false });
    const after = readMetadata(reloaded);
    expect(after.title).toBe("");
    expect(after.author).toBe("");
    expect(after.producer).toBe("");
    expect(after.creator).toBe("");
    expect(metadataLines(after).join("\n")).not.toContain("Secret title");
  });

  it("rejects a corrupt file", async () => {
    await expect(removeMetadata(corruptPdf())).rejects.toThrow();
  });

  it("rejects a file that is not a PDF", async () => {
    await expect(inspectMetadata(new Uint8Array([0, 1, 2, 3]))).rejects.toThrow();
  });

  it("refuses a watermark the standard font cannot draw", async () => {
    const source = await labeledPdf(["A"]);
    await expect(
      addTextWatermark(source, {
        text: "草稿",
        fontSize: 18,
        opacity: 0.5,
        color: { r: 0, g: 0, b: 0 },
        rotation: 0,
        tiled: true,
        pages: [1],
      }),
    ).rejects.toThrow(/canvas/);
  });

  it("refuses an empty watermark", async () => {
    const source = await labeledPdf(["A"]);
    await expect(
      addTextWatermark(source, {
        text: "   ",
        fontSize: 18,
        opacity: 0.5,
        color: { r: 0, g: 0, b: 0 },
        rotation: 0,
        tiled: false,
        pages: [1],
      }),
    ).rejects.toThrow(/Enter watermark/);
  });

  it("embeds a PNG watermark", async () => {
    const source = await labeledPdf(["A"]);
    const png = Uint8Array.from(
      Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
        "base64",
      ),
    );
    const bytes = await addImageWatermark(source, png, {
      pages: [1],
      opacity: 0.8,
      width: 40,
      tiled: false,
      kind: "png",
    });
    expect(decodedStreams(bytes)).toContain("/Image");
  });

  it("rejects an empty image", async () => {
    const source = await labeledPdf(["A"]);
    await expect(
      addImageWatermark(source, new Uint8Array(), {
        pages: [1],
        opacity: 1,
        width: 40,
        tiled: false,
        kind: "png",
      }),
    ).rejects.toThrow(/empty/);
  });

  it("rejects a corrupt image", async () => {
    const source = await labeledPdf(["A"]);
    await expect(
      addImageWatermark(source, new Uint8Array([1, 2, 3]), {
        pages: [1],
        opacity: 1,
        width: 40,
        tiled: false,
        kind: "jpg",
      }),
    ).rejects.toThrow(/could not read/i);
  });
});
