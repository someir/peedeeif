import { yieldBetweenPages } from "@/lib/pdf/render/yield-pages";

describe("yieldBetweenPages", () => {
  it("visits every page in order", async () => {
    const seen: number[] = [];
    await yieldBetweenPages(3, new AbortController().signal, (page) => {
      seen.push(page);
    });
    expect(seen).toEqual([1, 2, 3]);
  });

  it("stops when the signal is already aborted", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      yieldBetweenPages(2, controller.signal, () => undefined),
    ).rejects.toThrow(/cancelled/);
  });

  it("stops before a later page when aborted during the visit", async () => {
    const controller = new AbortController();
    const seen: number[] = [];
    await expect(
      yieldBetweenPages(3, controller.signal, (page) => {
        seen.push(page);
        if (page === 1) {
          controller.abort();
        }
      }),
    ).rejects.toThrow(/cancelled/);
    expect(seen).toEqual([1]);
  });
});
