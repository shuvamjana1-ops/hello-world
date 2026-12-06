/**
 * Pure presentation & state helpers for IntersectionObserver section entrance animations.
 */

export interface SectionRevealStyle {
  opacity: number;
  transform: string;
  transition: string;
  willChange?: string;
}

export interface ResolveRevealParams {
  isVisible: boolean;
  reducedMotion: boolean;
  delayMs?: number;
  offsetPx?: number;
}

/**
 * Resolves subtle entrance styles for a scroll-journey section while strictly
 * honoring the user's reduced-motion preference.
 */
export function resolveSectionRevealStyle({
  isVisible,
  reducedMotion,
  delayMs = 0,
  offsetPx = 24,
}: ResolveRevealParams): SectionRevealStyle {
  if (reducedMotion) {
    return {
      opacity: 1,
      transform: 'none',
      transition: 'none',
    };
  }

  const clampedDelay = Math.max(0, Math.min(400, Math.round(delayMs)));
  const clampedOffset = Math.max(8, Math.min(48, Math.round(offsetPx)));

  return {
    opacity: isVisible ? 1 : 0,
    transform: isVisible
      ? 'translate3d(0, 0, 0) scale(1)'
      : `translate3d(0, ${clampedOffset}px, 0) scale(0.992)`,
    transition: `opacity 680ms cubic-bezier(0.16, 1, 0.3, 1) ${clampedDelay}ms, transform 760ms cubic-bezier(0.16, 1, 0.3, 1) ${clampedDelay}ms`,
    willChange: isVisible ? 'auto' : 'opacity, transform',
  };
}

/**
 * Determines whether an IntersectionObserver entry should mark a section visible.
 */
export function shouldTriggerReveal(
  entry: { isIntersecting: boolean; intersectionRatio?: number },
  minRatio = 0.08
): boolean {
  if (!entry.isIntersecting) return false;
  if (typeof entry.intersectionRatio === 'number') {
    return entry.intersectionRatio >= minRatio || entry.intersectionRatio === 0;
  }
  return true;
}
