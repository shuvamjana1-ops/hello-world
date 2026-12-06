import React, { useEffect, useRef, useState } from 'react';
import {
  resolveSectionRevealStyle,
  shouldTriggerReveal,
} from '../../utils/scrollReveal';

interface SectionRevealProps {
  sectionId: string;
  reducedMotion: boolean;
  /** Render immediately visible on mount (used for above-the-fold Hero) */
  immediate?: boolean;
  delayMs?: number;
  offsetPx?: number;
  children: React.ReactNode;
}

/**
 * IntersectionObserver wrapper for main scroll-journey sections.
 * Triggers a subtle entrance transition as each section enters the viewport,
 * while staying immediately visible with zero motion when reducedMotion is active.
 */
export const SectionReveal: React.FC<SectionRevealProps> = ({
  sectionId,
  reducedMotion,
  immediate = false,
  delayMs = 0,
  offsetPx = 22,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState<boolean>(reducedMotion || immediate);

  useEffect(() => {
    if (reducedMotion || immediate) {
      setRevealed(true);
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (shouldTriggerReveal(entry, 0.05)) {
            setRevealed(true);
            observer.unobserve(entry.target);
            break;
          }
        }
      },
      {
        root: null,
        rootMargin: '0px 0px -6% 0px',
        threshold: [0.05, 0.14],
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [reducedMotion, immediate]);

  const revealStyle = resolveSectionRevealStyle({
    isVisible: revealed,
    reducedMotion,
    delayMs,
    offsetPx,
  });

  return (
    <div
      ref={containerRef}
      data-section-reveal={sectionId}
      data-revealed={revealed || reducedMotion ? 'true' : 'false'}
      style={revealStyle}
    >
      {children}
    </div>
  );
};
