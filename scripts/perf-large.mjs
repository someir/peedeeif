import { performance } from "node:perf_hooks";

import { PDFDocument, PDFName, PDFRawStream } from "pdf-lib";

const width = 3600;
const height = 3600;

function megabytes(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function bulky() {
  const rgb = new Uint8Array(width * height * 3);
  rgb.fill(80);
  const document = await PDFDocument.create();
  const page = document.addPage([width, height]);
  const dict = document.context.obj({
    Type: "XObject",
    Subtype: "Image",
    Width: width,
    Height: height,
    ColorSpace: "DeviceRGB",
    BitsPerComponent: 8,
  });
  page.node.set(
    PDFName.of("Resources"),
    document.context.obj({ XObject: { Im0: document.context.register(PDFRawStream.of(dict, rgb)) } }),
  );
  page.node.set(
    PDFName.of("Contents"),
    document.context.register(document.context.stream(`q ${width} 0 0 ${height} 0 0 cm /Im0 Do Q`)),
  );
  return document.save({ useObjectStreams: false });
}

const started = performance.now();
const source = await bulky();
const built = performance.now();
const small = await PDFDocument.create();
small.addPage([300, 400]);
const extra = await small.save();
const merged = await PDFDocument.create();
const first = await PDFDocument.load(source);
const second = await PDFDocument.load(extra);
const copied = await merged.copyPages(first, first.getPageIndices());
copied.forEach((page) => merged.addPage(page));
const copiedExtra = await merged.copyPages(second, second.getPageIndices());
copiedExtra.forEach((page) => merged.addPage(page));
const mergedBytes = await merged.save();
const mergeDone = performance.now();
const again = await PDFDocument.load(source);
const compressed = await PDFDocument.create();
const pages = await compressed.copyPages(again, again.getPageIndices());
pages.forEach((page) => compressed.addPage(page));
const compressedBytes = await compressed.save({ useObjectStreams: true });
const compressDone = performance.now();
const memory = process.memoryUsage();

console.log(
  JSON.stringify({
    source: megabytes(source.byteLength),
    buildMs: Math.round(built - started),
    mergeMs: Math.round(mergeDone - built),
    merged: megabytes(mergedBytes.byteLength),
    compressMs: Math.round(compressDone - mergeDone),
    compressed: megabytes(compressedBytes.byteLength),
    heap: megabytes(memory.heapUsed),
    rss: megabytes(memory.rss),
    imageEdge: width,
    canvasEdgeCap: 4096,
    canvasPixelCap: 16_000_000,
    imagePixels: width * height,
  }),
);
