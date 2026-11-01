import { everyNPages, pageGroups, parsePageRanges } from "@/lib/pdf/ranges";

describe("parsePageRanges", () => {
  it("parses ranges, single pages and an open end", () => {
    expect(parsePageRanges("1-3, 5", 8)).toEqual({ ok: true, pages: [1, 2, 3, 5] });
    expect(parsePageRanges("1-3,5,8-", 10)).toEqual({
      ok: true,
      pages: [1, 2, 3, 5, 8, 9, 10],
    });
  });

  it("rejects text that is not a range", () => {
    expect(parsePageRanges("a", 4).ok).toBe(false);
  });

  it("rejects an overlapping page", () => {
    const result = parsePageRanges("1-3,2", 5);
    expect(result).toEqual({ ok: false, message: "Page 2 is listed more than once." });
  });

  it("rejects a page outside the PDF", () => {
    const result = parsePageRanges("9", 5);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toMatch(/outside/);
    }
  });
});

describe("every N pages", () => {
  it("keeps page order in groups of N", () => {
    expect(everyNPages(5, 2)).toEqual({ ok: true, pages: [1, 2, 3, 4, 5] });
    expect(pageGroups([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it("rejects a group size below 1", () => {
    expect(everyNPages(5, 0).ok).toBe(false);
  });
});
