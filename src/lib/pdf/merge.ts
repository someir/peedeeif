import { PDFDocument } from "pdf-lib";

import { COMBINED_TOO_LARGE_MESSAGE, MAX_COMBINED_BYTES } from "@/lib/files/limits";

export function combinedSizeError(lengths: readonly number[]): string | null {
  const total = lengths.reduce((sum, length) => sum + length, 0);
  if (total > MAX_COMBINED_BYTES) {
    return COMBINED_TOO_LARGE_MESSAGE;
  }
  return null;
}

export async function mergePdfs(
  inputs: readonly Uint8Array[],
): Promise<{ ok: true; bytes: Uint8Array } | { ok: false; message: string }> {
  if (inputs.length < 2) {
    return { ok: false, message: "Add at least two PDFs." };
  }

  const tooBig = combinedSizeError(inputs.map((input) => input.byteLength));
  if (tooBig) {
    return { ok: false, message: tooBig };
  }

  const output = await PDFDocument.create();
  for (const bytes of inputs) {
    const source = await PDFDocument.load(bytes);
    const copied = await output.copyPages(source, source.getPageIndices());
    for (const page of copied) {
      output.addPage(page);
    }
  }

  return { ok: true, bytes: await output.save() };
}
