import { createMemoryLimiter } from "@/server/rate-limit";

describe("memory rate limiter", () => {
  it("allows requests inside the window", () => {
    const limiter = createMemoryLimiter(2, 1000);
    expect(limiter.allow("local", 0)).toBe(true);
    expect(limiter.allow("local", 10)).toBe(true);
  });

  it("refuses the next request after the limit", () => {
    const limiter = createMemoryLimiter(1, 1000);
    expect(limiter.allow("local", 0)).toBe(true);
    expect(limiter.allow("local", 10)).toBe(false);
  });

  it("keeps a separate count for another key", () => {
    const limiter = createMemoryLimiter(1, 1000);
    expect(limiter.allow("one", 0)).toBe(true);
    expect(limiter.allow("two", 0)).toBe(true);
  });
});
