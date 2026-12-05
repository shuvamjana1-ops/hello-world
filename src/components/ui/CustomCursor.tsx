import React, { useEffect, useRef, useState } from 'react';

interface CustomCursorProps {
  prefersReducedMotion: boolean;
}

const TRAIL_COUNT = 3;

export const CustomCursor: React.FC<CustomCursorProps> = ({ prefersReducedMotion }) => {
  const reticleRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [enabled, setEnabled] = useState(false);
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  const hoverRef = useRef(false);
  const pressedRef = useRef(false);
  const visibleRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setEnabled(false);
      return;
    }

    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (coarse) {
      setEnabled(false);
      return;
    }

    setEnabled(true);

    let mouseX = -120;
    let mouseY = -120;
    let reticleX = -120;
    let reticleY = -120;
    let currentScale = 1;
    let currentRotation = 0;

    const trailPoints = Array.from({ length: TRAIL_COUNT }, () => ({
      x: -120,
      y: -120,
    }));

    let frameId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;

      const firstMove = !visibleRef.current;
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (firstMove) {
        reticleX = mouseX;
        reticleY = mouseY;
        for (let i = 0; i < TRAIL_COUNT; i++) {
          trailPoints[i].x = mouseX;
          trailPoints[i].y = mouseY;
        }
        visibleRef.current = true;
        setVisible(true);
      }

      if (coreRef.current) {
        const coreScale = pressedRef.current ? 0.72 : hoverRef.current ? 1.15 : 1;
        coreRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) rotate(45deg) scale(${coreScale})`;
      }

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('a, button, input, textarea, select, [role="button"], [role="tab"]')
      );
      if (isInteractive !== hoverRef.current) {
        hoverRef.current = isInteractive;
        setHoverInteractive(isInteractive);
      }
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pressedRef.current = true;
      setPressed(true);
    };

    const onUp = () => {
      pressedRef.current = false;
      setPressed(false);
    };

    const onLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    const tick = () => {
      reticleX += (mouseX - reticleX) * 0.16;
      reticleY += (mouseY - reticleY) * 0.16;

      const targetScale = pressedRef.current
        ? 0.82
        : hoverRef.current
          ? 1.36
          : 1;
      const targetRot = hoverRef.current ? 45 : 0;

      currentScale += (targetScale - currentScale) * 0.2;
      currentRotation += (targetRot - currentRotation) * 0.18;

      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${reticleX}px, ${reticleY}px, 0) translate(-50%, -50%) rotate(${currentRotation.toFixed(2)}deg) scale(${currentScale.toFixed(3)})`;
      }

      if (coreRef.current && visibleRef.current) {
        const coreScale = pressedRef.current ? 0.7 : hoverRef.current ? 1.15 : 1;
        coreRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) rotate(45deg) scale(${coreScale})`;
      }

      // Smooth cascading geometric micro-trail
      let prevX = mouseX;
      let prevY = mouseY;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const pt = trailPoints[i];
        const ease = 0.28 - i * 0.05;
        pt.x += (prevX - pt.x) * ease;
        pt.y += (prevY - pt.y) * ease;
        prevX = pt.x;
        prevY = pt.y;

        const el = trailRefs.current[i];
        if (el) {
          const dist = Math.hypot(mouseX - pt.x, mouseY - pt.y);
          const trailOpacity = visibleRef.current
            ? Math.min(0.65 - i * 0.16, dist / 28)
            : 0;
          el.style.opacity = trailOpacity.toFixed(2);
          el.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -50%) rotate(45deg) scale(${(1 - i * 0.22).toFixed(2)})`;
        }
      }

      frameId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointerleave', onLeave, { passive: true });
    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerleave', onLeave);
      window.cancelAnimationFrame(frameId);
    };
  }, [prefersReducedMotion]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-50 overflow-hidden transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Subtle geometric velocity trail */}
      {Array.from({ length: TRAIL_COUNT }).map((_, idx) => (
        <div
          key={idx}
          ref={(el) => {
            trailRefs.current[idx] = el;
          }}
          className="fixed top-0 left-0 w-1.5 h-1.5 bg-cyan-300/80 will-change-transform"
          style={{ opacity: 0 }}
        />
      ))}

      {/* Precision 4-Corner Optical Viewfinder Frame */}
      <div
        ref={reticleRef}
        className="fixed top-0 left-0 w-9 h-9 will-change-transform"
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          className={`w-full h-full transition-colors duration-150 ${
            pressed
              ? 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.65)]'
              : hoverInteractive
                ? 'text-cyan-300 drop-shadow-[0_0_10px_rgba(34,211,238,0.65)]'
                : 'text-slate-300/80 drop-shadow-[0_0_6px_rgba(34,211,238,0.28)]'
          }`}
        >
          {/* Top-left bracket */}
          <path d="M4 11V4H11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
          {/* Top-right bracket */}
          <path d="M25 4H32V11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
          {/* Bottom-right bracket */}
          <path d="M32 25V32H25" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
          {/* Bottom-left bracket */}
          <path d="M11 32H4V25" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
          {/* Subtle axis ticks on interactive hover */}
          {hoverInteractive && (
            <>
              <line x1="18" y1="1" x2="18" y2="5" stroke="currentColor" strokeWidth="1.4" />
              <line x1="18" y1="31" x2="18" y2="35" stroke="currentColor" strokeWidth="1.4" />
              <line x1="1" y1="18" x2="5" y2="18" stroke="currentColor" strokeWidth="1.4" />
              <line x1="31" y1="18" x2="35" y2="18" stroke="currentColor" strokeWidth="1.4" />
            </>
          )}
        </svg>
      </div>

      {/* Crisp Diamond Center Reticle */}
      <div
        ref={coreRef}
        className={`fixed top-0 left-0 w-2 h-2 border transition-colors duration-150 will-change-transform ${
          pressed
            ? 'bg-white border-white shadow-[0_0_10px_rgba(255,255,255,0.9)]'
            : hoverInteractive
              ? 'bg-cyan-300 border-white shadow-[0_0_10px_rgba(34,211,238,0.9)]'
              : 'bg-cyan-300/95 border-cyan-100/80 shadow-[0_0_8px_rgba(34,211,238,0.7)]'
        }`}
      />
    </div>
  );
};
