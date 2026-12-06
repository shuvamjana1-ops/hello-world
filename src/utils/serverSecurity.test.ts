import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifySafeApiError,
  createSlidingWindowRateLimiter,
} from './serverSecurity';

test('classifySafeApiError strips raw error strings and never leaks secrets or internal details', () => {
  const leaked = new Error(
    'Upstream failure for key AIzaSySecret1234567890 at https://internal-host.local/v1'
  );
  const res = classifySafeApiError(leaked);
  assert.equal(res.status, 500);
  assert.equal(res.message.includes('AIzaSy'), false);
  assert.equal(res.message.includes('internal-host'), false);

  const authRes = classifySafeApiError(new Error('403 PERMISSION_DENIED: invalid key'));
  assert.equal(authRes.status, 503);
  assert.equal(authRes.message.includes('GEMINI_API_KEY'), false);

  const quotaRes = classifySafeApiError(new Error('429 RESOURCE_EXHAUSTED'));
  assert.equal(quotaRes.status, 429);
});

test('createSlidingWindowRateLimiter enforces per-IP burst cap and resets after window', () => {
  const check = createSlidingWindowRateLimiter({
    maxRequests: 2,
    windowMs: 60_000,
  });

  const t0 = 1_000_000;
  assert.equal(check('203.0.113.10', t0).allowed, true);
  assert.equal(check('203.0.113.10', t0 + 5_000).allowed, true);

  const blocked = check('203.0.113.10', t0 + 10_000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 50);

  // Separate client IP remains unaffected
  assert.equal(check('203.0.113.99', t0 + 10_000).allowed, true);

  // Original IP recovers once sliding window elapses
  assert.equal(check('203.0.113.10', t0 + 61_000).allowed, true);
});
