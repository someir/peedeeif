export type PageRangeResult =
  | { ok: true; pages: number[] }
  | { ok: false; message: string };

const TOKEN = /^(\d+)(?:-(\d+)?)?$/;

export function parsePageRanges(input: string, pageCount: number): PageRangeResult {
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return { ok: false, message: "Enter at least one page." };
  }
  if (pageCount < 1) {
    return { ok: false, message: "This PDF has no pages." };
  }

  const pages: number[] = [];
  const seen = new Set<number>();

  for (const rawPart of trimmed.split(",")) {
    const part = rawPart.trim();
    const match = TOKEN.exec(part);
    if (!match) {
      return { ok: false, message: `"${part}" is not a page range.` };
    }

    const start = Number(match[1]);
    const hasDash = part.includes("-");
    const end = match[2] !== undefined ? Number(match[2]) : hasDash ? pageCount : start;

    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < 1) {
      return { ok: false, message: `"${part}" is not a page range.` };
    }
    if (start > pageCount || end > pageCount) {
      return { ok: false, message: `Page ${Math.max(start, end)} is outside this PDF.` };
    }
    if (end < start) {
      return { ok: false, message: `"${part}" is not a page range.` };
    }

    for (let page = start; page <= end; page += 1) {
      if (seen.has(page)) {
        return { ok: false, message: `Page ${page} is listed more than once.` };
      }
      seen.add(page);
      pages.push(page);
    }
  }

  return { ok: true, pages };
}

export function everyNPages(pageCount: number, size: number): PageRangeResult {
  if (!Number.isInteger(size) || size < 1) {
    return { ok: false, message: "Enter how many pages belong in each file." };
  }
  if (pageCount < 1) {
    return { ok: false, message: "This PDF has no pages." };
  }

  const groups: number[][] = [];
  for (let start = 1; start <= pageCount; start += size) {
    const group: number[] = [];
    for (let page = start; page < start + size && page <= pageCount; page += 1) {
      group.push(page);
    }
    groups.push(group);
  }

  return { ok: true, pages: groups.flat() };
}

export function pageGroups(pages: readonly number[], size: number): number[][] {
  const groups: number[][] = [];
  for (let index = 0; index < pages.length; index += size) {
    groups.push(pages.slice(index, index + size));
  }
  return groups;
}
