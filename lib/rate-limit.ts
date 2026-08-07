interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as unknown as {
  civisenseRateLimits?: Map<string, RateLimitEntry>;
};

const entries = globalForRateLimit.civisenseRateLimits ?? new Map<string, RateLimitEntry>();
globalForRateLimit.civisenseRateLimits = entries;

export function consumeRateLimit(
  key: string,
  options: { limit: number; windowMs: number },
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const current = entries.get(key);

  if (!current || current.resetAt <= now) {
    entries.set(key, { count: 1, resetAt: now + options.windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= options.limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1_000)),
    };
  }

  current.count += 1;
  entries.set(key, current);
  return { allowed: true, retryAfterSeconds: 0 };
}
