export async function yieldBetweenPages(
  pageCount: number,
  signal: AbortSignal,
  visit: (pageNumber: number) => Promise<void> | void,
): Promise<void> {
  for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
    if (signal.aborted) {
      throw new DOMException("The operation was cancelled.", "AbortError");
    }
    await visit(pageNumber);
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 0);
    });
  }
}
