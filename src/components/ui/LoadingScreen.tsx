import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { portfolioConfig } from '../../config/portfolio.config';

interface LoadingScreenProps {
  onComplete: () => void;
  reducedMotion: boolean;
}

/**
 * Minimal, sound-free midnight loading progress overlay.
 * Skips immediately if ?autostart=1 is present or reduced motion is preferred.
 */
export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  onComplete,
  reducedMotion,
}) => {
  const skipImmediate =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('autostart') === '1' ||
      reducedMotion);

  const [progress, setProgress] = useState(skipImmediate ? 100 : 0);
  const [visible, setVisible] = useState(!skipImmediate);

  useEffect(() => {
    if (skipImmediate) {
      onComplete();
      return;
    }

    let frame = 0;
    const start = performance.now();
    const duration = 850;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        frame = window.requestAnimationFrame(step);
      } else {
        window.setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 140);
      }
    };

    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [skipImmediate, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          data-testid="loading-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#05070F] px-6"
          aria-live="polite"
          aria-label="Loading portfolio"
        >
          <div className="w-full max-w-xs space-y-5">
            <div className="flex items-baseline justify-between">
              <span className="font-display text-xs tracking-[0.28em] text-slate-200 uppercase">
                {portfolioConfig.profile.brandMark}
              </span>
              <span className="font-mono-tabular text-xs text-cyan-300">
                {String(progress).padStart(3, '0')}%
              </span>
            </div>

            <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#22D3EE] via-[#3B82F6] to-[#8B5CF6] transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono-tabular tracking-wider text-slate-400">
              <span>INITIALIZING SCENE</span>
              <span>WEBGL · 3D</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
