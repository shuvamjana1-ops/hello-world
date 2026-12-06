/**
 * Server-side security helpers for API error sanitization and per-IP rate limiting.
 */

export interface SafeErrorResponse {
  status: number;
  message: string;
}

/**
 * Maps upstream API errors to safe, generic client messages so raw stack traces,
 * internal hostnames, or credentials are never reflected to the browser.
 */
export function classifySafeApiError(err: unknown): SafeErrorResponse {
  const raw = err instanceof Error ? err.message : String(err);

  if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(raw)) {
    return {
      status: 503,
      message: 'The Q&A service is temporarily unavailable. Please try again later.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(raw)) {
    return {
      status: 429,
      message: 'Too many requests right now. Please wait a moment and try again.',
    };
  }
  if (/NOT_FOUND|404/i.test(raw)) {
    return {
      status: 503,
      message: 'The Q&A service is currently unavailable. Please try again shortly.',
    };
  }
  return {
    status: 500,
    message: 'Unable to complete the request right now. Please try again.',
  };
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec: number;
}

/**
 * Lightweight bounded in-memory sliding-window rate limiter keyed by client IP.
 */
export function createSlidingWindowRateLimiter(options: {
  maxRequests: number;
  windowMs: number;
  maxTrackedClients?: number;
}) {
  const { maxRequests, windowMs, maxTrackedClients = 2000 } = options;
  const buckets = new Map<string, number[]>();

  return function checkLimit(clientKey: string, now = Date.now()): RateLimitResult {
    const key = (clientKey || 'unknown').slice(0, 128);
    const cutoff = now - windowMs;

    // Periodic pruning to keep memory strictly bounded under high unique-IP traffic
    if (buckets.size >= maxTrackedClients) {
      for (const [k, timestamps] of buckets) {
        const recent = timestamps.filter((t) => t > cutoff);
        if (recent.length === 0) {
          buckets.delete(k);
        } else {
          buckets.set(k, recent);
        }
      }
      if (buckets.size >= maxTrackedClients) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey !== undefined) {
          buckets.delete(oldestKey);
        }
      }
    }

    const existing = (buckets.get(key) ?? []).filter((t) => t > cutoff);

    if (existing.length >= maxRequests) {
      const oldestInWindow = existing[0] ?? now;
      const retryAfterSec = Math.max(
        1,
        Math.ceil((oldestInWindow + windowMs - now) / 1000)
      );
      buckets.set(key, existing);
      return { allowed: false, retryAfterSec };
    }

    existing.push(now);
    buckets.set(key, existing);
    return { allowed: true, retryAfterSec: 0 };
  };
}
