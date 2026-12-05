import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Command,
  Cpu,
  Expand,
  Eye,
  MessageSquare,
  Mic,
  Navigation,
  Radio,
  SunMoon,
  Terminal,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  getSkyboxOverrideLabel,
  type SkyboxOverrideMode,
} from '../../utils/skyboxPalette';
import {
  THEME_PRESETS,
  type ThemePresetId,
} from '../../utils/terminalEngine';
import { synthAudio } from '../../utils/synthAudio';

interface SceneDockProps {
  themePreset: ThemePresetId;
  onSelectTheme: (preset: ThemePresetId) => void;
  explodedCrystal: boolean;
  onToggleExplode: () => void;
  warpMode: boolean;
  onToggleWarp: () => void;
  xrayMode: boolean;
  onToggleXray: () => void;
  autoTourActive: boolean;
  onToggleAutoTour: () => void;
  voiceListening: boolean;
  onToggleVoice: () => void;
  onPulseCore: () => void;
  skyboxOverride: SkyboxOverrideMode;
  onCycleSkybox: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenTechLab: () => void;
  onOpenCommandPalette: () => void;
  onOpenTerminal: () => void;
  onOpenChat: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const PRESET_LIST: ThemePresetId[] = ['cyan', 'amber', 'emerald', 'aurora'];

/**
 * Collapsible bottom-center glassmorphic 3D Studio Control Dock.
 * Hidden by default into a compact bottom-left Controls pill.
 */
export const SceneDock: React.FC<SceneDockProps> = ({
  themePreset,
  onSelectTheme,
  explodedCrystal,
  onToggleExplode,
  warpMode,
  onToggleWarp,
  xrayMode,
  onToggleXray,
  autoTourActive,
  onToggleAutoTour,
  voiceListening,
  onToggleVoice,
  onPulseCore,
  skyboxOverride,
  onCycleSkybox,
  soundEnabled,
  onToggleSound,
  onOpenTechLab,
  onOpenCommandPalette,
  onOpenTerminal,
  onOpenChat,
  collapsed,
  onToggleCollapse,
}) => {
  const [spectrumBars, setSpectrumBars] = useState<number[]>([0.2, 0.4, 0.3, 0.5, 0.25]);

  useEffect(() => {
    if (!soundEnabled || collapsed) return;
    const id = window.setInterval(() => {
      setSpectrumBars(synthAudio.getSpectrumBars(5));
    }, 120);
    return () => window.clearInterval(id);
  }, [soundEnabled, collapsed]);

  return (
    <div
      data-testid="scene-dock-wrapper"
      className={`fixed z-40 flex max-w-[96vw] flex-col ${
        collapsed
          ? 'bottom-4 left-4 items-start sm:left-6'
          : 'bottom-3 left-1/2 -translate-x-1/2 items-center'
      }`}
    >
      {/* Collapse / Expand Tab */}
      <button
        type="button"
        data-testid="scene-dock-toggle"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Show 3D scene controls' : 'Hide 3D scene controls'}
        className={
          collapsed
            ? 'inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#080d1c]/88 px-3 py-1.5 font-mono-tabular text-[10px] tracking-[0.16em] text-slate-300 uppercase backdrop-blur-md transition-all hover:border-cyan-300/55 hover:text-white cursor-pointer'
            : 'mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[#0A0F1F]/95 px-3 py-1 font-mono-tabular text-[10px] tracking-[0.14em] text-slate-300 uppercase transition-colors hover:border-cyan-300/45 hover:text-white cursor-pointer'
        }
      >
        {collapsed ? (
          <>
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_#22D3EE]" />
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
          className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-[#080d1c]/94 px-2.5 py-2 shadow-[0_18px_48px_-12px_rgba(0,0,0,0.88)] xl:flex-nowrap xl:gap-2 xl:px-3.5"
        >
          {/* Theme Palette Swatches */}
          <div
            className="flex items-center gap-1 pr-1 sm:border-r sm:border-white/12 sm:pr-2"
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

          {/* 3D Futuristic Controls: Explode, Warp, X-Ray, Pulse */}
          <div className="flex items-center gap-1 sm:border-r sm:border-white/12 sm:pr-2">
            <button
              type="button"
              data-testid="explode-crystal-btn"
              aria-pressed={explodedCrystal}
              onClick={onToggleExplode}
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                explodedCrystal
                  ? 'border-cyan-300/70 bg-cyan-400/20 text-cyan-100'
                  : 'border-white/12 bg-white/[0.04] text-slate-200 hover:border-cyan-300/45 hover:text-white'
              }`}
            >
              <Expand className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{explodedCrystal ? 'Assemble' : 'Explode'}</span>
            </button>

            <button
              type="button"
              data-testid="dock-warp-btn"
              aria-pressed={warpMode}
              onClick={onToggleWarp}
              title="Hyperdrive Warp Speed (W)"
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                warpMode
                  ? 'border-cyan-300/70 bg-cyan-400/22 text-cyan-100'
                  : 'border-white/12 bg-white/[0.04] text-slate-200 hover:border-cyan-300/45 hover:text-white'
              }`}
            >
              <Zap className="h-3.5 w-3.5 text-cyan-300" />
              <span>Warp</span>
            </button>

            <button
              type="button"
              data-testid="dock-xray-btn"
              aria-pressed={xrayMode}
              onClick={onToggleXray}
              title="Holographic X-Ray Blueprint (X)"
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                xrayMode
                  ? 'border-violet-300/70 bg-violet-500/25 text-violet-100'
                  : 'border-white/12 bg-white/[0.04] text-slate-200 hover:border-violet-400/45 hover:text-white'
              }`}
            >
              <Eye className="h-3.5 w-3.5 text-violet-300" />
              <span>X-Ray</span>
            </button>

            <button
              type="button"
              data-testid="pulse-core-btn"
              onClick={onPulseCore}
              aria-label="Trigger 3D Crystal Pulse"
              title="Pulse Core & Meteor Burst (P)"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.04] px-2 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-violet-400/50 hover:bg-violet-500/15 hover:text-white cursor-pointer"
            >
              <Radio className="h-3.5 w-3.5 text-violet-300" />
              <span className="hidden md:inline">Pulse</span>
            </button>

            <button
              type="button"
              data-testid="dock-sky-btn"
              aria-pressed={skyboxOverride !== 'auto'}
              onClick={onCycleSkybox}
              title={`Celestial Skybox: ${getSkyboxOverrideLabel(skyboxOverride)} (S)`}
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                skyboxOverride !== 'auto'
                  ? 'border-amber-300/70 bg-amber-400/18 text-amber-100'
                  : 'border-white/12 bg-white/[0.04] text-slate-200 hover:border-amber-300/45 hover:text-white'
              }`}
            >
              <SunMoon className="h-3.5 w-3.5 text-amber-300" />
              <span className="hidden md:inline">Sky</span>
            </button>
          </div>

          {/* Futuristic Modules: Tech Lab, Autopilot Tour, Search, Terminal, AI Chat, Voice, Sound + Spectrum */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              data-testid="dock-tech-lab-btn"
              onClick={onOpenTechLab}
              title="ASTRA-X Rover & SENTINEL 1.0 Lab (L)"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-cyan-400/35 bg-cyan-400/12 px-2 py-1.5 text-xs font-medium text-cyan-100 transition-colors hover:border-cyan-300/70 hover:bg-cyan-400/22 cursor-pointer"
            >
              <Cpu className="h-3.5 w-3.5 text-cyan-300" />
              <span>Lab</span>
            </button>

            <button
              type="button"
              data-testid="dock-tour-btn"
              aria-pressed={autoTourActive}
              onClick={onToggleAutoTour}
              title="Cinematic Autopilot Tour (T)"
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                autoTourActive
                  ? 'border-emerald-300/70 bg-emerald-500/20 text-emerald-100'
                  : 'border-white/12 bg-white/[0.04] text-slate-200 hover:border-emerald-300/50 hover:text-white'
              }`}
            >
              <Navigation className="h-3.5 w-3.5 text-emerald-300" />
              <span>{autoTourActive ? 'Stop' : 'Tour'}</span>
            </button>

            <button
              type="button"
              data-testid="open-command-palette-btn"
              onClick={onOpenCommandPalette}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.04] px-2 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-300/50 hover:text-white cursor-pointer"
            >
              <Command className="h-3.5 w-3.5 text-cyan-300" />
              <span className="hidden md:inline">⌘K</span>
            </button>

            <button
              type="button"
              data-testid="open-terminal-btn"
              onClick={onOpenTerminal}
              aria-label="Open ShuvamOS Terminal"
              title="Terminal (`)"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.04] px-2 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-300/50 hover:text-white cursor-pointer"
            >
              <Terminal className="h-3.5 w-3.5 text-cyan-300" />
              <span className="hidden lg:inline">CLI</span>
            </button>

            <button
              type="button"
              data-testid="open-ai-chat-btn"
              onClick={onOpenChat}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-violet-400/35 bg-violet-500/14 px-2 py-1.5 text-xs font-medium text-violet-100 transition-colors hover:border-violet-300/70 hover:bg-violet-500/24 cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5 text-violet-300" />
              <span>AI</span>
            </button>

            <button
              type="button"
              data-testid="dock-voice-btn"
              aria-pressed={voiceListening}
              aria-label={voiceListening ? 'Stop voice command listener' : 'Start voice command navigation'}
              title="Voice Command (V)"
              onClick={onToggleVoice}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                voiceListening
                  ? 'border-rose-400/75 bg-rose-500/20 text-rose-200'
                  : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-cyan-300/50 hover:text-white'
              }`}
            >
              <Mic className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              data-testid="toggle-sound-btn"
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute ambient synth audio' : 'Enable cosmic ambient synth audio'}
              title={soundEnabled ? 'Mute ambient synth' : 'Enable ambient space drone & chimes'}
              onClick={onToggleSound}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2 transition-colors cursor-pointer ${
                soundEnabled
                  ? 'border-cyan-300/60 bg-cyan-400/18 text-cyan-200'
                  : 'border-white/12 bg-white/[0.04] text-slate-400 hover:border-white/30 hover:text-white'
              }`}
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span
                    aria-hidden="true"
                    data-testid="audio-spectrum-bars"
                    className="flex h-3.5 items-end gap-[2px]"
                  >
                    {spectrumBars.map((val, i) => (
                      <span
                        key={i}
                        className="w-[2px] rounded-full bg-cyan-300 transition-[height] duration-100"
                        style={{ height: `${Math.max(25, Math.round(val * 100))}%` }}
                      />
                    ))}
                  </span>
                </>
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
