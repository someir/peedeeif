import { formatSize } from "@/lib/files/format-size";
import { combinedTooLarge, fileTooLarge } from "@/lib/files/limits";
import { downloadName, outputName, safeFileName } from "@/lib/files/safe-name";

describe("file helpers", () => {
  it("formats sizes and builds a safe output name", () => {
    expect(formatSize(512)).toBe("512 B");
    expect(formatSize(1536)).toBe("1.5 KB");
    expect(safeFileName("my report.pdf")).toBe("my report.pdf");
    expect(outputName("My File.pdf", "merge")).toBe("My File-merge.pdf");
    expect(downloadName("My File.pdf", "page-1", "png")).toBe("My File-page-1.png");
  });

  it("replaces unsafe characters in a file name", () => {
    expect(safeFileName("../secret?.pdf")).toBe("-secret-.pdf");
  });

  it("rejects an empty name and an oversized file", () => {
    expect(safeFileName("   ")).toBe("document.pdf");
    expect(fileTooLarge(50 * 1024 * 1024)).toBe(false);
    expect(fileTooLarge(50 * 1024 * 1024 + 1)).toBe(true);
    expect(combinedTooLarge(150 * 1024 * 1024 + 1)).toBe(true);
  });
});
