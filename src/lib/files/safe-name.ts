const UNSAFE = /[\\/:*?"<>|]/g;

export function safeFileName(name: string): string {
  const cleaned = name.replace(UNSAFE, "-").replace(/\s+/g, " ").trim();
  const withoutDots = cleaned.replace(/^\.+/, "");
  const limited = withoutDots.slice(0, 120);
  return limited.length > 0 ? limited : "document.pdf";
}

export function outputName(original: string, action: string): string {
  const base = safeFileName(original).replace(/\.pdf$/i, "");
  const suffix = action
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const actionName = suffix.length > 0 ? suffix : "download";
  return `${base}-${actionName}.pdf`;
}

export function downloadName(original: string, action: string, extension: string): string {
  const pdfName = outputName(original, action);
  const ext = extension.toLowerCase().replace(/[^a-z0-9]/g, "");
  return pdfName.replace(/\.pdf$/i, `.${ext.length > 0 ? ext : "bin"}`);
}
