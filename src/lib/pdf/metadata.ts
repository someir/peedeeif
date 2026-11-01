import { PDFDict, PDFDocument, PDFName } from "pdf-lib";

export interface MetadataReport {
  title: string;
  author: string;
  subject: string;
  creator: string;
  producer: string;
  keywords: string;
  hasXmp: boolean;
}

function blank(value: string | undefined): string {
  return value ?? "";
}

export function readMetadata(document: PDFDocument): MetadataReport {
  return {
    title: blank(document.getTitle()),
    author: blank(document.getAuthor()),
    subject: blank(document.getSubject()),
    creator: blank(document.getCreator()),
    producer: blank(document.getProducer()),
    keywords: blank(document.getKeywords()),
    hasXmp: document.catalog.has(PDFName.of("Metadata")),
  };
}

export function metadataLines(report: MetadataReport): string[] {
  return [
    `Title: ${report.title}`,
    `Author: ${report.author}`,
    `Subject: ${report.subject}`,
    `Creator: ${report.creator}`,
    `Producer: ${report.producer}`,
    `Keywords: ${report.keywords}`,
    `XMP: ${report.hasXmp ? "present" : "none"}`,
  ];
}

const INFO_KEYS = [
  "Title",
  "Author",
  "Subject",
  "Keywords",
  "Creator",
  "Producer",
  "CreationDate",
  "ModDate",
] as const;

function clearInfo(document: PDFDocument): void {
  const info = document.context.lookup(document.context.trailerInfo.Info);
  if (!(info instanceof PDFDict)) {
    return;
  }
  for (const key of INFO_KEYS) {
    info.delete(PDFName.of(key));
  }
}

export async function inspectMetadata(sourceBytes: Uint8Array): Promise<string[]> {
  const document = await PDFDocument.load(sourceBytes, { updateMetadata: false });
  return metadataLines(readMetadata(document));
}

export async function removeMetadata(
  sourceBytes: Uint8Array,
): Promise<{ bytes: Uint8Array; before: string[]; after: string[] }> {
  const document = await PDFDocument.load(sourceBytes, { updateMetadata: false });
  const before = metadataLines(readMetadata(document));
  clearInfo(document);
  if (document.catalog.has(PDFName.of("Metadata"))) {
    document.catalog.delete(PDFName.of("Metadata"));
  }
  const bytes = await document.save();
  const reloaded = await PDFDocument.load(bytes, { updateMetadata: false });
  return { bytes, before, after: metadataLines(readMetadata(reloaded)) };
}
