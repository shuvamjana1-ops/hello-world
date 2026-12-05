import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  Command,
  Expand,
  Radio,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  THEME_PRESETS,
  type ThemePresetId,
} from '../../utils/terminalEngine';

interface SceneDockProps {
  themePreset: ThemePresetId;
  onSelectTheme: (preset: ThemePresetId) => void;
  explodedCrystal: boolean;
  onToggleExplode: () => void;
  onPulseCore: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenCommandPalette: () => void;
  onOpenTerminal: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  liteMode: boolean;
}

const PRESET_LIST: ThemePresetId[] = ['cyan', 'amber', 'emerald', 'aurora'];

/**
 * Collapsible bottom-center glassmorphic 3D Studio Control Dock.
 * Keeps the central 3D viewport unobstructed while giving live control over
 * atmospheric theme lighting, Hero Crystal exploded view, core pulse, synth audio,
 * Command Palette (Cmd+K), and the interactive ShuvamOS Developer Terminal.
 */
export const SceneDock: React.FC<SceneDockProps> = ({
  themePreset,
  onSelectTheme,
  explodedCrystal,
  onToggleExplode,
  onPulseCore,
  soundEnabled,
  onToggleSound,
  onOpenCommandPalette,
  onOpenTerminal,
  collapsed,
  onToggleCollapse,
  liteMode,
}) => {
  return (
    <div
      data-testid="scene-dock-wrapper"
      className="fixed bottom-3 left-1/2 z-40 flex max-w-[95vw] -translate-x-1/2 flex-col items-center"
    >
      {/* Collapse / Expand Tab */}
      <button
        type="button"
        data-testid="scene-dock-toggle"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Show 3D scene controls' : 'Hide 3D scene controls'}
        className="mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[#0A0F1F]/90 px-3 py-1 font-mono-tabular text-[10px] tracking-[0.14em] text-slate-300 uppercase transition-colors hover:border-cyan-300/45 hover:text-white cursor-pointer"
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3 w-3 text-cyan-300" />
            <span>Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3 w-3 text-cyan-300" />
            <span>Hide</span>
          </>
        )}
      </button>

      {!collapsed && (
        <div
          data-testid="scene-dock"
          role="toolbar"
          aria-label="Interactive 3D scene and portfolio controls"
          className="glass-panel glass-noise flex flex-wrap items-center justify-center gap-1.5 rounded-2xl px-2.5 py-2 sm:flex-nowrap sm:gap-2 sm:px-3.5"
        >
          {/* Theme Palette Swatches */}
          <div
            className="flex items-center gap-1.5 pr-1 sm:border-r sm:border-white/12 sm:pr-2.5"
            role="group"
            aria-label="3D lighting theme presets"
          >
            {PRESET_LIST.map((id) => {
              const preset = THEME_PRESETS[id];
              const active = themePreset === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`theme-preset-${id}`}
                  aria-label={`Switch theme to ${preset.label}`}
                  aria-pressed={active}
                  title={preset.label}
                  onClick={() => onSelectTheme(id)}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-transform cursor-pointer ${
                    active
                      ? 'scale-105 border-white/80 bg-white/15 shadow-[0_0_12px_rgba(255,255,255,0.28)]'
                      : 'border-white/15 bg-white/[0.04] hover:scale-105 hover:border-white/40'
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full"
                    style={{
                      background: `linear-gradient(135deg, ${preset.primary}, ${preset.secondary})`,
                    }}
                  />
                </button>
              );
            })}
          </div>

          {/* 3D Crystal Controls */}
          {!liteMode && (
            <div className="flex items-center gap-1.5 sm:border-r sm:border-white/12 sm:pr-2.5">
              <button
                type="button"
                data-testid="explode-crystal-btn"
                aria-pressed={explodedCrystal}
                onClick={onToggleExplode}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  explodedCrystal
                    ? 'border-cyan-300/70 bg-cyan-400/20 text-cyan-100'
                    : 'border-white/12 bg-white/[0.04] text-slate-200 hover:border-cyan-300/45 hover:text-white'
                }`}
              >
                <Expand className="h-3.5 w-3.5" />
                <span>{explodedCrystal ? 'Assemble 3D' : 'Explode 3D'}</span>
              </button>

              <button
                type="button"
                data-testid="pulse-core-btn"
                onClick={onPulseCore}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-violet-400/50 hover:bg-violet-500/15 hover:text-white cursor-pointer"
              >
                <Radio className="h-3.5 w-3.5 text-violet-300" />
                <span className="hidden sm:inline">Pulse</span>
              </button>
            </div>
          )}

          {/* Command Palette, Terminal & Sound */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="open-command-palette-btn"
              onClick={onOpenCommandPalette}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-300/50 hover:text-white cursor-pointer"
            >
              <Command className="h-3.5 w-3.5 text-cyan-300" />
              <span>Search</span>
              <kbd className="hidden rounded border border-white/15 bg-white/[0.06] px-1 py-0.5 font-mono-tabular text-[10px] text-slate-400 md:inline">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              data-testid="open-terminal-btn"
              onClick={onOpenTerminal}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-300/50 hover:text-white cursor-pointer"
            >
              <Terminal className="h-3.5 w-3.5 text-cyan-300" />
              <span>Terminal</span>
            </button>

            <button
              type="button"
              data-testid="toggle-sound-btn"
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute interface audio' : 'Enable synth interface audio'}
              title={soundEnabled ? 'Mute synth chimes' : 'Enable subtle synth chimes'}
              onClick={onToggleSound}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                soundEnabled
                  ? 'border-cyan-300/60 bg-cyan-400/18 text-cyan-200'
                  : 'border-white/12 bg-white/[0.04] text-slate-400 hover:border-white/30 hover:text-white'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
