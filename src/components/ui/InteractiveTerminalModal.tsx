import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CornerDownLeft, Terminal, X } from 'lucide-react';
import {
  executeTerminalCommand,
  type ThemePresetId,
} from '../../utils/terminalEngine';
import { GlassCard } from './GlassCard';

import type { CrystalFormId } from '../../utils/futuristicFeatures';

interface InteractiveTerminalModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
  onOpenProject: (projectId: string) => void;
  onSelectTheme: (preset: ThemePresetId) => void;
  onToggleExplode: () => void;
  onToggleWarp: () => void;
  onToggleXray: () => void;
  onMorphCrystal: (form?: CrystalFormId) => void;
  onToggleZeroGravity: () => void;
  onToggleAutoTour: () => void;
  onOpenTechLab: () => void;
  onOpenHoloId: () => void;
  onDownloadResume: () => void;
  onOpenChat: () => void;
  onOverdrive: () => void;
}

interface TerminalEntry {
  id: number;
  command?: string;
  lines: string[];
}

const INITIAL_BANNER: TerminalEntry[] = [
  {
    id: 0,
    lines: [
      'Shuvam Jana Interactive Console — JIS University B.Tech · Contai, India',
      'Type "help" to inspect projects, skills, education, or control the 3D scene.',
    ],
  },
];

const QUICK_COMMANDS = [
  'whoami',
  'lab',
  'warp',
  'xray',
  'morph',
  'id',
  'projects',
  'theme amber',
];

/**
 * Interactive Developer Terminal modal wired directly to authentic portfolio data
 * and live 3D scene controls (theme presets, exploded crystal, warp, x-ray, lab, tour).
 */
export const InteractiveTerminalModal: React.FC<InteractiveTerminalModalProps> = ({
  open,
  onClose,
  onNavigate,
  onOpenProject,
  onSelectTheme,
  onToggleExplode,
  onToggleWarp,
  onToggleXray,
  onMorphCrystal,
  onToggleZeroGravity,
  onToggleAutoTour,
  onOpenTechLab,
  onOpenHoloId,
  onDownloadResume,
  onOpenChat,
  onOverdrive,
}) => {
  const [entries, setEntries] = useState<TerminalEntry[]>(INITIAL_BANNER);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const runCommand = (raw: string) => {
    const cmdText = raw.trim();
    if (!cmdText) return;

    const result = executeTerminalCommand(cmdText);
    setHistory((prev) => [cmdText, ...prev.slice(0, 24)]);
    setHistoryCursor(-1);
    setInput('');

    if (result.action.type === 'clear') {
      setEntries(INITIAL_BANNER);
      return;
    }

    setEntries((prev) => [
      ...prev,
      {
        id: nextIdRef.current++,
        command: cmdText,
        lines: result.lines,
      },
    ]);

    switch (result.action.type) {
      case 'theme':
        if (result.action.payload) {
          onSelectTheme(result.action.payload as ThemePresetId);
        }
        break;
      case 'explode':
        onToggleExplode();
        break;
      case 'resume':
        onDownloadResume();
        break;
      case 'navigate':
        if (result.action.payload) {
          onClose();
          onNavigate(result.action.payload);
        }
        break;
      case 'open_project':
        if (result.action.payload) {
          onClose();
          onOpenProject(result.action.payload);
        }
        break;
      case 'chat':
        onClose();
        onOpenChat();
        break;
      case 'overdrive':
        onOverdrive();
        break;
      case 'warp':
        onToggleWarp();
        break;
      case 'xray':
        onToggleXray();
        break;
      case 'morph':
        onMorphCrystal(result.action.payload as CrystalFormId | undefined);
        break;
      case 'gravity':
        onToggleZeroGravity();
        break;
      case 'tour':
        onClose();
        onToggleAutoTour();
        break;
      case 'lab':
        onClose();
        onOpenTechLab();
        break;
      case 'id_card':
        onClose();
        onOpenHoloId();
        break;
      default:
        break;
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCommand(input);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(history.length - 1, historyCursor + 1);
      setHistoryCursor(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyCursor <= 0) {
        setHistoryCursor(-1);
        setInput('');
      } else {
        const nextIdx = historyCursor - 1;
        setHistoryCursor(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-testid="interactive-terminal-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-[#05070F]/80 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Shuvam Jana interactive terminal"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl"
          >
            <GlassCard brackets className="overflow-hidden">
              {/* Terminal Title Bar */}
              <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Terminal className="h-4 w-4 text-cyan-300" />
                  <span className="font-mono-tabular text-xs font-medium text-slate-100">
                    shuvam@portfolio:~
                  </span>
                </div>

                <button
                  type="button"
                  data-testid="close-terminal-btn"
                  onClick={onClose}
                  aria-label="Close interactive terminal"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 bg-white/[0.05] text-slate-300 hover:border-cyan-300/45 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Scrollable Output */}
              <div
                ref={scrollRef}
                data-testid="terminal-output"
                className="h-72 space-y-3 overflow-y-auto px-4 py-4 font-mono-tabular text-xs leading-relaxed text-slate-200 sm:h-80"
              >
                {entries.map((entry) => (
                  <div key={entry.id} className="space-y-1">
                    {entry.command && (
                      <div className="flex items-center gap-2 text-cyan-300">
                        <span className="text-violet-300">$</span>
                        <span>{entry.command}</span>
                      </div>
                    )}
                    {entry.lines.map((line, i) => (
                      <div
                        key={i}
                        className="whitespace-pre-wrap text-slate-300"
                      >
                        {line}
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Quick Command Buttons */}
              <div className="flex flex-wrap items-center gap-1.5 border-t border-white/10 bg-white/[0.02] px-4 py-2.5">
                <span className="mr-1 font-mono-tabular text-[10px] text-slate-400">
                  Quick:
                </span>
                {QUICK_COMMANDS.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    data-testid={`quick-cmd-${cmd.replace(/\s+/g, '-')}`}
                    onClick={() => runCommand(cmd)}
                    className="rounded-md border border-white/12 bg-white/[0.04] px-2 py-1 font-mono-tabular text-[11px] text-cyan-200 transition-colors hover:border-cyan-300/50 hover:bg-cyan-400/15 cursor-pointer"
                  >
                    {cmd}
                  </button>
                ))}
              </div>

              {/* Command Input */}
              <form
                onSubmit={handleFormSubmit}
                className="flex items-center gap-2 border-t border-white/10 px-4 py-3"
              >
                <span className="font-mono-tabular text-xs text-violet-300">$</span>
                <input
                  ref={inputRef}
                  data-testid="terminal-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder='Type a command (e.g. "whoami", "projects", "theme amber")'
                  aria-label="Terminal command input"
                  className="w-full bg-transparent font-mono-tabular text-xs text-white placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Run command"
                  className="inline-flex items-center gap-1 rounded-lg border border-cyan-300/40 bg-cyan-400/15 px-2.5 py-1 font-mono-tabular text-[11px] text-cyan-100 hover:bg-cyan-400/25 cursor-pointer"
                >
                  <span>Run</span>
                  <CornerDownLeft className="h-3 w-3" />
                </button>
              </form>
            </GlassCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
