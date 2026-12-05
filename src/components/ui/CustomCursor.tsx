import React, { useEffect, useRef, useState } from 'react';

interface CustomCursorProps {
  disabled?: boolean;
}

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, [role="button"], [role="tab"], [data-cursor="interactive"]';

/**
 * Custom futuristic cursor: crisp cyan dot + trailing ring that expands
 * and adds a frosted blur over interactive elements. Disabled on touch / reduced motion.
 */
export const CustomCursor: React.FC<CustomCursorProps> = ({ disabled = false }) => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (disabled) {
      setEnabled(false);
      return;
    }
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) {
      setEnabled(false);
      return;
    }
    setEnabled(true);
  }, [disabled]);

  useEffect(() => {
    if (!enabled) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { x: target.x, y: target.y };
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      setVisible(true);

      const hit = (e.target as HTMLElement | null)?.closest(INTERACTIVE_SELECTOR);
      setInteractive(Boolean(hit));
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    const tick = () => {
      ringPos.x += (target.x - ringPos.x) * 0.16;
      ringPos.y += (target.y - ringPos.y) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[90] transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Trailing glass ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 will-change-transform"
      >
        <div
          className={`rounded-full border transition-[width,height,border-color,background-color,box-shadow,transform] duration-200 ${
            interactive
              ? 'h-11 w-11 border-cyan-300/80 bg-cyan-400/12 shadow-[0_0_24px_rgba(34,211,238,0.35)] backdrop-blur-[4px]'
              : 'h-7 w-7 border-white/35 bg-transparent'
          } ${pressed ? 'scale-90' : 'scale-100'}`}
        />
      </div>

      {/* Crisp center dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 will-change-transform"
      >
        <div
          className={`rounded-full transition-[width,height,background-color] duration-150 ${
            interactive
              ? 'h-1.5 w-1.5 bg-violet-300 shadow-[0_0_12px_#8B5CF6]'
              : 'h-2 w-2 bg-cyan-300 shadow-[0_0_10px_#22D3EE]'
          }`}
        />
      </div>
    </div>
  );
};
