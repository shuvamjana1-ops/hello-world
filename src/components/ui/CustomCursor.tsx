import React, { useEffect, useRef, useState } from 'react';

interface CustomCursorProps {
  disabled?: boolean;
}

type CursorMode = 'default' | 'pointer' | 'text';

const INTERACTIVE_SELECTOR =
  'a, button, select, summary, [role="button"], [role="tab"], [role="option"], [data-cursor="interactive"]';
const TEXT_INPUT_SELECTOR = 'input, textarea, [contenteditable="true"]';
const TRAIL_COUNT = 6;

/**
 * Orbital Spear, Crosshair Flash & Velocity Comet Cursor:
 * - Instant 1:1 sharp cyber-spear vector tip (morphs into glowing serif I-beam over text fields)
 * - Emits a crisp 4-way crosshair spark right at the spear tip on press
 * - Smooth trailing dual-arc orbital halo that flares & locks on over buttons/links
 * - Velocity-reactive 6-node cyan/violet comet motion trail
 */
export const CustomCursor: React.FC<CustomCursorProps> = ({ disabled = false }) => {
  const coreRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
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
    if (enabled) {
      document.documentElement.dataset.customCursor = 'true';
    } else {
      delete document.documentElement.dataset.customCursor;
    }
    return () => {
      delete document.documentElement.dataset.customCursor;
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const prevTarget = { x: target.x, y: target.y };
    const haloPos = { x: target.x, y: target.y };
    const trailPos = Array.from({ length: TRAIL_COUNT }, () => ({
      x: target.x,
      y: target.y,
    }));
    let speedNorm = 0;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      setVisible(true);

      const el = e.target as HTMLElement | null;
      if (el?.closest(TEXT_INPUT_SELECTOR)) {
        setMode('text');
      } else if (el?.closest(INTERACTIVE_SELECTOR)) {
        setMode('pointer');
      } else {
        setMode('default');
      }
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    const tick = () => {
      const dx = target.x - prevTarget.x;
      const dy = target.y - prevTarget.y;
      prevTarget.x = target.x;
      prevTarget.y = target.y;

      const instantSpeed = Math.min(1, Math.hypot(dx, dy) / 28);
      speedNorm += (instantSpeed - speedNorm) * 0.18;

      haloPos.x += (target.x - haloPos.x) * 0.2;
      haloPos.y += (target.y - haloPos.y) * 0.2;

      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
      }
      if (haloRef.current) {
        const stretch = 1 + speedNorm * 0.16;
        haloRef.current.style.transform = `translate3d(${haloPos.x}px, ${haloPos.y}px, 0) translate(-50%, -50%) scale(${stretch.toFixed(3)})`;
      }

      // Cascade velocity-reactive comet trail nodes smoothly behind the spear tip
      let prevX = target.x;
      let prevY = target.y;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const node = trailPos[i];
        const ease = 0.44 - i * 0.05;
        node.x += (prevX - node.x) * ease;
        node.y += (prevY - node.y) * ease;
        prevX = node.x;
        prevY = node.y;

        const el = trailRefs.current[i];
        if (el) {
          const nodeScale = 0.85 + speedNorm * 0.55;
          el.style.transform = `translate3d(${node.x}px, ${node.y}px, 0) translate(-50%, -50%) scale(${nodeScale.toFixed(2)})`;
        }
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
      data-testid="custom-cursor"
      data-cursor-mode={mode}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[120] transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Velocity-Reactive Comet Wake Trail */}
      {Array.from({ length: TRAIL_COUNT }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            trailRefs.current[i] = el;
          }}
          className="fixed top-0 left-0 rounded-full will-change-transform"
          style={{
            width: `${Math.max(2, 5.5 - i * 0.65)}px`,
            height: `${Math.max(2, 5.5 - i * 0.65)}px`,
            opacity: mode === 'text' ? 0 : 0.52 - i * 0.075,
            background: i % 2 === 0 ? '#22D3EE' : '#8B5CF6',
            boxShadow: '0 0 8px rgba(34, 211, 238, 0.5)',
          }}
        />
      ))}

      {/* Trailing Dual-Arc Orbital Halo */}
      <div
        ref={haloRef}
        className="fixed top-0 left-0 will-change-transform"
      >
        <div
          className={`transition-all duration-200 ease-out ${
            mode === 'text'
              ? 'h-5 w-5 scale-50 opacity-0'
              : mode === 'pointer'
                ? 'h-10 w-10 scale-100 opacity-100'
                : 'h-7 w-7 scale-100 opacity-85'
          } ${pressed ? 'scale-125' : ''}`}
        >
          <svg
            viewBox="0 0 40 40"
            className={`h-full w-full overflow-visible ${
              pressed
                ? 'animate-[spin_1.2s_linear_infinite]'
                : mode === 'pointer'
                  ? 'animate-[spin_5s_linear_infinite]'
                  : 'animate-[spin_9s_linear_infinite]'
            }`}
            fill="none"
          >
            {(mode === 'pointer' || pressed) && (
              <circle
                cx="20"
                cy="20"
                r="16"
                fill={pressed ? 'rgba(34, 211, 238, 0.16)' : 'rgba(34, 211, 238, 0.09)'}
              />
            )}
            {/* Upper Cyan Orbital Arc */}
            <path
              d="M 6 20 A 14 14 0 0 1 28 8.3"
              stroke="#22D3EE"
              strokeWidth={mode === 'pointer' || pressed ? '2.1' : '1.5'}
              strokeLinecap="round"
            />
            {/* Lower Violet Orbital Arc */}
            <path
              d="M 34 20 A 14 14 0 0 1 12 31.7"
              stroke="#8B5CF6"
              strokeWidth={mode === 'pointer' || pressed ? '2.1' : '1.5'}
              strokeLinecap="round"
            />
            {/* Cardinal Precision Ticks on Hover / Press */}
            {(mode === 'pointer' || pressed) && (
              <g stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" opacity="0.85">
                <line x1="20" y1="1.5" x2="20" y2="5.5" />
                <line x1="20" y1="34.5" x2="20" y2="38.5" />
                <line x1="1.5" y1="20" x2="5.5" y2="20" />
                <line x1="34.5" y1="20" x2="38.5" y2="20" />
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Instant 1:1 Cyber-Spear Pointer Tip + Press Starburst Crosshair */}
      <div
        ref={coreRef}
        className="fixed top-0 left-0 will-change-transform"
      >
        {mode === 'text' ? (
          <div className="-translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <div className="h-[1.5px] w-2.5 bg-cyan-300 shadow-[0_0_8px_#22D3EE]" />
            <div className="h-4 w-[2px] bg-white shadow-[0_0_10px_#22D3EE]" />
            <div className="h-[1.5px] w-2.5 bg-cyan-300 shadow-[0_0_8px_#22D3EE]" />
          </div>
        ) : (
          <div className="relative">
            {/* Instant tip-anchored 4-way spark flash while pressed */}
            {pressed && (
              <svg
                viewBox="0 0 28 28"
                className="pointer-events-none absolute -top-3.5 -left-3.5 h-7 w-7 overflow-visible"
                fill="none"
              >
                <g stroke="#22D3EE" strokeWidth="1.6" strokeLinecap="round">
                  <line x1="14" y1="2" x2="14" y2="7" />
                  <line x1="14" y1="21" x2="14" y2="26" />
                  <line x1="2" y1="14" x2="7" y2="14" />
                  <line x1="21" y1="14" x2="26" y2="14" />
                </g>
              </svg>
            )}
            <svg
              viewBox="0 0 22 24"
              className={`-translate-x-[2px] -translate-y-[2px] transition-transform duration-150 ${
                mode === 'pointer' ? 'h-6 w-6 scale-110' : 'h-5 w-5 scale-100'
              } ${pressed ? 'scale-90' : ''}`}
              fill="none"
              style={{
                filter:
                  mode === 'pointer' || pressed
                    ? 'drop-shadow(0 0 11px rgba(34, 211, 238, 0.95))'
                    : 'drop-shadow(0 0 6px rgba(34, 211, 238, 0.6))',
              }}
            >
              <defs>
                <linearGradient id="cursor-spear-grad" x1="2" y1="2" x2="18" y2="20" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="55%" stopColor="#22D3EE" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
              </defs>
              <path
                d="M2.5 2.5 L18.5 11.2 L10.8 13.4 L8.4 20.8 Z"
                fill={mode === 'pointer' || pressed ? 'url(#cursor-spear-grad)' : '#05070F'}
                stroke={mode === 'pointer' || pressed ? '#FFFFFF' : '#22D3EE'}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <circle cx="3" cy="3" r="1.4" fill="#FFFFFF" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
};
