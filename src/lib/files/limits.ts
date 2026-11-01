export const MAX_FILE_BYTES = 50 * 1024 * 1024;
export const MAX_COMBINED_BYTES = 150 * 1024 * 1024;

export function fileTooLarge(bytes: number): boolean {
  return bytes > MAX_FILE_BYTES;
}

export function combinedTooLarge(bytes: number): boolean {
  return bytes > MAX_COMBINED_BYTES;
}

export const FILE_TOO_LARGE_MESSAGE = "Files must be 50 MB or smaller.";
export const COMBINED_TOO_LARGE_MESSAGE =
  "These files together must be 150 MB or smaller.";
export const NOT_A_PDF_MESSAGE = "This is not a PDF.";
