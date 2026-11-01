export interface RateLimiter {
  allow(key: string, now: number): boolean;
}

// In-memory only. Each serverless instance has its own map, so this does not
// hold a shared limit. Swap this for a shared store before relying on it live.
export function createMemoryLimiter(limit: number, windowMs: number): RateLimiter {
  const hits = new Map<string, number[]>();
  return {
    allow(key, now) {
      const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return false;
      }
      recent.push(now);
      hits.set(key, recent);
      return true;
    },
  };
}

export const memoryLimiter = createMemoryLimiter(60, 60_000);
