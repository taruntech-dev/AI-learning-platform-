/**
 * Server-side in-memory rate limiter & concurrency guard.
 *
 * Prevents burst spam and concurrent requests from bypassing per-user quotas.
 * Note: For multi-instance/serverless deployments, combine with atomic
 * Supabase RPC quota checks (implemented in route handlers).
 *
 * Server-side only.
 */

interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();
const inFlightKeys = new Set<string>();

// Periodically prune stale entries so memory stays bounded
const MAX_BUCKETS = 10_000;

function pruneBuckets(now: number, maxWindowMs: number) {
  if (buckets.size <= MAX_BUCKETS) return;
  for (const [key, entry] of buckets.entries()) {
    const fresh = entry.timestamps.filter((t) => now - t < maxWindowMs);
    if (fresh.length === 0) {
      buckets.delete(key);
    } else {
      entry.timestamps = fresh;
    }
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Sliding-window rate limiter.
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  pruneBuckets(now, Math.max(windowMs, 60_000));

  const entry = buckets.get(key) ?? { timestamps: [] };
  const valid = entry.timestamps.filter((t) => now - t < windowMs);

  if (valid.length >= maxRequests) {
    const oldest = valid[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    entry.timestamps = valid;
    buckets.set(key, entry);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  valid.push(now);
  entry.timestamps = valid;
  buckets.set(key, entry);

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - valid.length),
    retryAfterSeconds: 0,
  };
}

/**
 * Prevents simultaneous in-flight requests for the same key (e.g., user assessment generation).
 * Returns a release function if acquired, or null if another request is already in flight.
 */
export function acquireInFlightLock(key: string): (() => void) | null {
  if (inFlightKeys.has(key)) {
    return null;
  }
  inFlightKeys.add(key);
  let released = false;
  return () => {
    if (!released) {
      released = true;
      inFlightKeys.delete(key);
    }
  };
}

/**
 * Extract best-effort client IP from request headers for public endpoint rate limiting.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
