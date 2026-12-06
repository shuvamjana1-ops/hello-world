import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveSectionRevealStyle,
  shouldTriggerReveal,
} from './scrollReveal';

test('resolveSectionRevealStyle keeps sections immediately visible with zero motion when reducedMotion is enabled', () => {
  const hiddenWithReduced = resolveSectionRevealStyle({
    isVisible: false,
    reducedMotion: true,
    delayMs: 120,
    offsetPx: 30,
  });
  assert.equal(hiddenWithReduced.opacity, 1);
  assert.equal(hiddenWithReduced.transform, 'none');
  assert.equal(hiddenWithReduced.transition, 'none');
});

test('resolveSectionRevealStyle returns subtle offset before intersection and settles cleanly once visible', () => {
  const before = resolveSectionRevealStyle({
    isVisible: false,
    reducedMotion: false,
    offsetPx: 24,
  });
  assert.equal(before.opacity, 0);
  assert.ok(before.transform.includes('24px'));
  assert.ok(before.transition.includes('cubic-bezier'));

  const after = resolveSectionRevealStyle({
    isVisible: true,
    reducedMotion: false,
    offsetPx: 24,
  });
  assert.equal(after.opacity, 1);
  assert.equal(after.transform, 'translate3d(0, 0, 0) scale(1)');
  assert.equal(after.willChange, 'auto');
});

test('shouldTriggerReveal evaluates IntersectionObserver entries accurately', () => {
  assert.equal(
    shouldTriggerReveal({ isIntersecting: false, intersectionRatio: 0 }),
    false
  );
  assert.equal(
    shouldTriggerReveal({ isIntersecting: true, intersectionRatio: 0.02 }, 0.1),
    false
  );
  assert.equal(
    shouldTriggerReveal({ isIntersecting: true, intersectionRatio: 0.14 }, 0.1),
    true
  );
});
