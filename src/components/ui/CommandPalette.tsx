import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Copy,
  Download,
  Expand,
  FolderGit2,
  MessageSquare,
  Palette,
  Search,
  Sparkles,
  Terminal,
  Volume2,
  X,
} from 'lucide-react';
import { portfolioConfig } from '../../config/portfolio.config';
import {
  THEME_PRESETS,
  filterCommandItems,
  type CommandPaletteEntry,
  type ThemePresetId,
} from '../../utils/terminalEngine';
import { GlassCard } from './GlassCard';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
  onOpenProject: (projectId: string) => void;
  onSelectTheme: (preset: ThemePresetId) => void;
  onToggleExplode: () => void;
  onToggleWarp: () => void;
  onToggleXray: () => void;
  onToggleZeroGravity: () => void;
  onCycleCrystalForm: () => void;
  onToggleAutoTour: () => void;
  onToggleSound: () => void;
  onDownloadResume: () => void;
  onOpenTechLab: () => void;
  onOpenHoloId: () => void;
  onOpenAchievements: () => void;
  onOpenTerminal: () => void;
  onOpenChat: () => void;
  onCopyEmail: () => void;
  onOverdrive: () => void;
}

/**
 * Spotlight-style Cmd+K / Ctrl+K Command Palette with keyboard navigation
 * across all sections, real GitHub projects, 3D theme presets, and futuristic tools.
 */
export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onNavigate,
  onOpenProject,
  onSelectTheme,
  onToggleExplode,
  onToggleWarp,
  onToggleXray,
  onToggleZeroGravity,
  onCycleCrystalForm,
  onToggleAutoTour,
  onToggleSound,
  onDownloadResume,
  onOpenTechLab,
  onOpenHoloId,
  onOpenAchievements,
  onOpenTerminal,
  onOpenChat,
  onCopyEmail,
  onOverdrive,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allItems = useMemo<CommandPaletteEntry[]>(() => {
    const navItems: CommandPaletteEntry[] = portfolioConfig.sections.map((s) => ({
      id: `nav:${s.id}`,
      label: `Go to ${s.label}`,
      group: 'Navigation',
      keywords: `${s.id} section jump scroll ${s.indexLabel}`,
      shortcut: s.indexLabel,
    }));

    const projectItems: CommandPaletteEntry[] = portfolioConfig.projects.map((p) => ({
      id: `project:${p.id}`,
      label: p.title,
      group: 'Projects',
      keywords: `${p.category} ${p.techStack.join(' ')} ${p.impact} github`,
      shortcut: p.liveDemoUrl ? 'Live' : 'Repo',
    }));

    const themeItems: CommandPaletteEntry[] = (
      Object.keys(THEME_PRESETS) as ThemePresetId[]
    ).map((id) => ({
      id: `theme:${id}`,
      label: `Theme: ${THEME_PRESETS[id].label}`,
      group: 'Themes',
      keywords: `color palette lighting 3d ${id} ${THEME_PRESETS[id].label}`,
    }));

    const actionItems: CommandPaletteEntry[] = [
      {
        id: 'action:lab',
        label: 'Open Live Tech Lab (ASTRA-X Rover & SENTINEL 1.0)',
        group: 'Actions',
        keywords: 'sandbox simulation rover arduino sentinel url threat lab',
        shortcut: 'L',
      },
      {
        id: 'action:holo-id',
        label: 'Open Holographic 3D Developer ID Pass',
        group: 'Actions',
        keywords: 'id card pass badge vcard ist clock holographic',
        shortcut: 'I',
      },
      {
        id: 'action:warp',
        label: 'Toggle Hyperdrive Warp Speed Tunnel',
        group: 'Actions',
        keywords: 'warp speed stars fov hyperdrive tunnel 3d',
        shortcut: 'W',
      },
      {
        id: 'action:xray',
        label: 'Toggle Holographic X-Ray Wireframe Mode',
        group: 'Actions',
        keywords: 'xray wireframe blueprint hologram 3d inspect',
        shortcut: 'X',
      },
      {
        id: 'action:morph',
        label: 'Morph 3D Hero Core Geometry (Crystal / Knot / Helix)',
        group: 'Actions',
        keywords: 'morph shape geometry knot helix crystal 3d',
        shortcut: 'M',
      },
      {
        id: 'action:gravity',
        label: 'Toggle Zero-Gravity 3D Vortex Field',
        group: 'Actions',
        keywords: 'gravity zero-g float vortex shards 3d',
        shortcut: 'G',
      },
      {
        id: 'action:tour',
        label: 'Start / Stop Cinematic Autopilot Tour',
        group: 'Actions',
        keywords: 'autopilot tour scroll cinematic auto',
        shortcut: 'T',
      },
      {
        id: 'action:achievements',
        label: 'Open Mission Control Badges & Shortcuts',
        group: 'Actions',
        keywords: 'badges achievements rank shortcuts mission control',
        shortcut: '?',
      },
      {
        id: 'action:resume',
        label: 'Download Resume (TXT)',
        group: 'Actions',
        keywords: 'cv resume pdf text download',
      },
      {
        id: 'action:chat',
        label: 'Open Gemini Portfolio Assistant',
        group: 'Actions',
        keywords: 'ai chat gemini assistant ask questions bot',
        shortcut: 'C',
      },
      {
        id: 'action:terminal',
        label: 'Open Interactive Terminal',
        group: 'Actions',
        keywords: 'cli shell console shuvamos code',
        shortcut: '`',
      },
      {
        id: 'action:explode',
        label: 'Toggle 3D Hero Crystal Exploded View',
        group: 'Actions',
        keywords: '3d sphere explode assemble inspect crystal',
        shortcut: 'E',
      },
      {
        id: 'action:overdrive',
        label: 'Trigger 3D Crystal Overdrive Pulse',
        group: 'Actions',
        keywords: 'pulse overdrive energy shockwave konami easter egg',
        shortcut: 'P',
      },
      {
        id: 'action:copy-email',
        label: `Copy Email (${portfolioConfig.profile.email})`,
        group: 'Actions',
        keywords: 'contact mail email clipboard',
      },
      {
        id: 'action:sound',
        label: 'Toggle Ambient Cosmic Synth & Chimes',
        group: 'Actions',
        keywords: 'audio sound mute unmute sfx drone',
      },
    ];

    return [...actionItems, ...projectItems, ...navItems, ...themeItems];
  }, []);

  const filtered = useMemo(
    () => filterCommandItems(allItems, query),
    [allItems, query]
  );

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const executeEntry = (entry: CommandPaletteEntry) => {
    const [kind, value] = entry.id.split(':');
    onClose();

    if (kind === 'nav') {
      onNavigate(value);
    } else if (kind === 'project') {
      onOpenProject(value);
    } else if (kind === 'theme') {
      onSelectTheme(value as ThemePresetId);
    } else if (kind === 'action') {
      switch (value) {
        case 'lab':
          onOpenTechLab();
          break;
        case 'holo-id':
          onOpenHoloId();
          break;
        case 'warp':
          onToggleWarp();
          break;
        case 'xray':
          onToggleXray();
          break;
        case 'morph':
          onCycleCrystalForm();
          break;
        case 'gravity':
          onToggleZeroGravity();
          break;
        case 'tour':
          onToggleAutoTour();
          break;
        case 'achievements':
          onOpenAchievements();
          break;
        case 'resume':
          onDownloadResume();
          break;
        case 'chat':
          onOpenChat();
          break;
        case 'terminal':
          onOpenTerminal();
          break;
        case 'explode':
          onToggleExplode();
          break;
        case 'overdrive':
          onOverdrive();
          break;
        case 'copy-email':
          onCopyEmail();
          break;
        case 'sound':
          onToggleSound();
          break;
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      executeEntry(filtered[activeIndex]);
    }
  };

  const renderIcon = (entry: CommandPaletteEntry) => {
    if (entry.group === 'Projects') return <FolderGit2 className="h-4 w-4 text-cyan-300" />;
    if (entry.group === 'Navigation') return <Compass className="h-4 w-4 text-violet-300" />;
    if (entry.group === 'Themes') return <Palette className="h-4 w-4 text-amber-300" />;
    if (entry.id === 'action:resume') return <Download className="h-4 w-4 text-cyan-300" />;
    if (entry.id === 'action:chat') return <MessageSquare className="h-4 w-4 text-cyan-300" />;
    if (entry.id === 'action:terminal') return <Terminal className="h-4 w-4 text-cyan-300" />;
    if (entry.id === 'action:explode') return <Expand className="h-4 w-4 text-violet-300" />;
    if (entry.id === 'action:copy-email') return <Copy className="h-4 w-4 text-cyan-300" />;
    if (entry.id === 'action:sound') return <Volume2 className="h-4 w-4 text-cyan-300" />;
    return <Sparkles className="h-4 w-4 text-violet-300" />;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-testid="command-palette-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-start justify-center bg-[#05070F]/75 px-4 pt-20 backdrop-blur-sm sm:pt-28"
          role="dialog"
          aria-modal="true"
          aria-label="Quick command palette"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="w-full max-w-xl"
          >
            <GlassCard brackets className="overflow-hidden">
              {/* Search Bar */}
              <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
                <Search className="h-4 w-4 shrink-0 text-cyan-300" />
                <input
                  ref={inputRef}
                  data-testid="command-palette-input"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search projects, jump to sections, switch 3D themes..."
                  aria-label="Search commands and projects"
                  className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close command palette"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Results List */}
              <div className="max-h-80 overflow-y-auto p-2">
                {filtered.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-slate-400">
                    No matching projects or commands for &ldquo;{query}&rdquo;.
                  </p>
                ) : (
                  <ul role="listbox" aria-label="Command results" className="space-y-1">
                    {filtered.map((entry, idx) => {
                      const active = idx === activeIndex;
                      return (
                        <li key={entry.id} role="option" aria-selected={active}>
                          <button
                            type="button"
                            data-testid={`cmd-item-${entry.id}`}
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => executeEntry(entry)}
                            className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                              active
                                ? 'bg-cyan-400/15 text-white ring-1 ring-cyan-400/40'
                                : 'text-slate-300 hover:bg-white/[0.05]'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-3">
                              {renderIcon(entry)}
                              <span className="truncate font-medium">
                                {entry.label}
                              </span>
                            </span>

                            <span className="flex shrink-0 items-center gap-2">
                              <span className="font-mono-tabular text-[10px] tracking-wider text-slate-400 uppercase">
                                {entry.shortcut ?? entry.group}
                              </span>
                              {active && (
                                <ArrowRight className="h-3.5 w-3.5 text-cyan-300" />
                              )}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Keyboard Footer Hint */}
              <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 font-mono-tabular text-[11px] text-slate-400">
                <span>↑↓ Navigate · Enter Select</span>
                <span>Esc Close</span>
              </div>
            </GlassCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
