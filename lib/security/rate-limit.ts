import "server-only";

import { headers } from "next/headers";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILURES = 15;
const MAX_TRACKED_CLIENTS = 2_000;

type Bucket = {
  failures: number;
  resetAt: number;
};

// In-memory per server instance. On serverless hosts each warm instance keeps
// its own window, which is enough to slow down casual code guessing without a
// database round trip on every attempt.
const buckets = new Map<string, Bucket>();

function prune(now: number) {
  if (buckets.size <= MAX_TRACKED_CLIENTS) return;

  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }

  // Still too many entries: drop the oldest insertion order.
  for (const key of buckets.keys()) {
    if (buckets.size <= MAX_TRACKED_CLIENTS) break;
    buckets.delete(key);
  }
}

/** IP-ish key for the current request, used to rate limit login attempts. */
export async function getLoginClientKey(): Promise<string> {
  const store = await headers();
  const forwarded = store.get("x-forwarded-for");

  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return store.get("x-real-ip")?.trim() || "local";
}

export function isLoginRateLimited(clientKey: string): {
  limited: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  prune(now);

  const bucket = buckets.get(clientKey);

  if (!bucket || bucket.resetAt <= now) {
    if (bucket) buckets.delete(clientKey);
    return { limited: false, retryAfterSeconds: 0 };
  }

  return {
    limited: bucket.failures >= MAX_FAILURES,
    retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
  };
}

export function recordFailedLogin(clientKey: string): void {
  const now = Date.now();
  const bucket = buckets.get(clientKey);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(clientKey, { failures: 1, resetAt: now + WINDOW_MS });
    return;
  }

  bucket.failures += 1;
}

export function clearLoginFailures(clientKey: string): void {
  buckets.delete(clientKey);
}
