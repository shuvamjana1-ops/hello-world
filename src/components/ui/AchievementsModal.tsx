import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, CheckCircle2, Keyboard, Lock, X } from 'lucide-react';
import type { AchievementBadge } from '../../utils/futuristicFeatures';
import { GlassCard } from './GlassCard';

interface AchievementsModalProps {
  open: boolean;
  onClose: () => void;
  badges: AchievementBadge[];
  unlockedCount: number;
  totalCount: number;
  completionPct: number;
  explorerRank: string;
  onTriggerShortcut: (shortcutId: string) => void;
}

const SHORTCUT_ITEMS = [
  { id: 'warp', key: 'W', label: 'Hyperdrive Warp' },
  { id: 'xray', key: 'X', label: 'X-Ray Blueprint' },
  { id: 'morph', key: 'M', label: 'Morph 3D Core' },
  { id: 'gravity', key: 'G', label: 'Zero-G Vortex' },
  { id: 'lab', key: 'L', label: 'Engineering Lab' },
  { id: 'tour', key: 'T', label: 'Autopilot Tour' },
  { id: 'id_card', key: 'I', label: 'Holographic ID' },
  { id: 'voice', key: 'V', label: 'Voice Command' },
  { id: 'explode', key: 'E', label: 'Explode 3D' },
  { id: 'pulse', key: 'P', label: 'Pulse Shockwave' },
  { id: 'terminal', key: '`', label: 'ShuvamOS CLI' },
  { id: 'chat', key: 'C', label: 'Portfolio Q&A' },
];

/**
 * Interactive Mission Control Overlay showing unlocked explorer badges
 * and clickable futuristic keyboard shortcuts.
 */
export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  open,
  onClose,
  badges,
  unlockedCount,
  totalCount,
  completionPct,
  explorerRank,
  onTriggerShortcut,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          data-testid="achievements-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[96] flex items-center justify-center bg-[#05070F]/84 p-4 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Mission Control Achievements and Shortcuts"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl"
          >
            <GlassCard brackets className="max-h-[90vh] overflow-y-auto p-5 sm:p-6">
              {/* Header */}
              <div className="mb-4 flex items-center justify-between gap-4 border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/35 bg-cyan-400/12 text-cyan-300">
                    <Award className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-mono-tabular text-[10px] tracking-[0.2em] text-cyan-300 uppercase">
                      MISSION CONTROL · {explorerRank}
                    </p>
                    <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                      Explorer Badges &amp; Quick Controls ({unlockedCount}/{totalCount})
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="close-achievements-btn"
                  onClick={onClose}
                  aria-label="Close Mission Control"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-slate-200 hover:border-cyan-300/50 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Overall Progress Bar */}
              <div className="mb-5">
                <div className="mb-1.5 flex items-center justify-between font-mono-tabular text-[11px] text-slate-300">
                  <span>EXPLORATION PROGRESS</span>
                  <span className="text-cyan-200">{completionPct}% COMPLETE</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#22D3EE] via-[#3B82F6] to-[#8B5CF6] transition-[width] duration-300"
                    style={{ width: `${Math.max(4, completionPct)}%` }}
                  />
                </div>
              </div>

              {/* Achievements Grid */}
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {badges.map((badge) => (
                  <div
                    key={badge.id}
                    data-testid={`badge-${badge.id}`}
                    data-unlocked={badge.unlocked ? 'true' : 'false'}
                    className={`rounded-xl border p-3 transition-colors ${
                      badge.unlocked
                        ? 'border-cyan-400/45 bg-cyan-400/10'
                        : 'border-white/10 bg-white/[0.02] opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading text-xs font-semibold text-white">
                        {badge.title}
                      </span>
                      {badge.unlocked ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      )}
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-300">
                      {badge.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Clickable Keyboard Shortcut Launcher */}
              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="mb-2.5 flex items-center gap-2 font-mono-tabular text-[10px] tracking-[0.2em] text-violet-300 uppercase">
                  <Keyboard className="h-3.5 w-3.5" />
                  <span>INTERACTIVE SHORTCUT LAUNCHER (CLICK ANY ACTION OR PRESS KEY)</span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                  {SHORTCUT_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onTriggerShortcut(item.id);
                      }}
                      className="flex items-center justify-between rounded-lg border border-white/12 bg-white/[0.03] px-3 py-2 text-left text-xs text-slate-200 transition-colors hover:border-cyan-300/50 hover:bg-cyan-400/12 hover:text-white cursor-pointer"
                    >
                      <span className="truncate">{item.label}</span>
                      <kbd className="rounded border border-white/15 bg-white/[0.07] px-1.5 py-0.5 font-mono-tabular text-[10px] text-cyan-200">
                        {item.key}
                      </kbd>
                    </button>
                  ))}
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
