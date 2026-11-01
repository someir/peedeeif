import { zipSync } from "fflate";
import { PDFDocument } from "pdf-lib";

import { outputName } from "@/lib/files/safe-name";

export interface NamedFile {
  name: string;
  bytes: Uint8Array;
}

export async function extractPageGroups(
  sourceBytes: Uint8Array,
  groups: readonly (readonly number[])[],
  baseName: string,
): Promise<NamedFile[]> {
  const source = await PDFDocument.load(sourceBytes);
  const pageCount = source.getPageCount();
  const files: NamedFile[] = [];

  for (const [index, group] of groups.entries()) {
    if (group.length === 0) {
      throw new Error("Choose at least one page.");
    }
    for (const pageNumber of group) {
      if (pageNumber < 1 || pageNumber > pageCount) {
        throw new Error(`Page ${pageNumber} is outside this PDF.`);
      }
    }
    const output = await PDFDocument.create();
    const copied = await output.copyPages(
      source,
      group.map((pageNumber) => pageNumber - 1),
    );
    for (const page of copied) {
      output.addPage(page);
    }
    const name =
      groups.length === 1
        ? outputName(baseName, "split")
        : outputName(baseName, `split-${index + 1}`);
    files.push({ name, bytes: await output.save() });
  }

  return files;
}

export function zipNamedFiles(files: readonly NamedFile[]): Uint8Array {
  const entries: Record<string, Uint8Array> = {};
  for (const file of files) {
    entries[file.name] = file.bytes;
  }
  return zipSync(entries);
}
