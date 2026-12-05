import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { portfolioConfig } from '../../config/portfolio.config';

interface LoadingScreenProps {
  onComplete: () => void;
  prefersReducedMotion: boolean;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  onComplete,
  prefersReducedMotion,
}) => {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' || prefersReducedMotion) {
      setProgress(100);
      setVisible(false);
      onComplete();
      return;
    }

    let current = 0;
    const interval = window.setInterval(() => {
      current = Math.min(100, current + 20);
      setProgress(current);
      if (current >= 100) {
        window.clearInterval(interval);
        window.setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 160);
      }
    }, 95);

    return () => {
      window.clearInterval(interval);
    };
  }, [onComplete, prefersReducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#040714] px-6"
          role="status"
          aria-label="Loading portfolio"
        >
          <div className="w-full max-w-sm space-y-5">
            <div className="flex items-baseline justify-between">
              <span className="font-display text-sm font-semibold tracking-[0.2em] text-cyan-300">
                {portfolioConfig.profile.name}
              </span>
              <span className="font-mono-tabular text-xs text-slate-400">
                {progress}%
              </span>
            </div>

            <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800/90">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-purple-500 to-fuchsia-500 transition-[width] duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="text-xs text-slate-400 tracking-wide">
              {portfolioConfig.profile.tagline}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
