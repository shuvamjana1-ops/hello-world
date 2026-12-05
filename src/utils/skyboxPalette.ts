import type { ThemePresetId } from './terminalEngine';

export type SkyboxMoodId =
  | 'deep-space'
  | 'astral-indigo'
  | 'nebula-violet'
  | 'golden-horizon'
  | 'celestial-dusk'
  | 'starlight-horizon';

export type SkyboxOverrideMode = 'auto' | SkyboxMoodId;

export interface SkyboxKeyframe {
  id: string;
  moodId: SkyboxMoodId;
  label: string;
  shortLabel: string;
  stop: number; // 0..1
  zenith: string;
  horizon: string;
  nadir: string;
  glow: string;
  eclipseRim: string;
  auroraColor: string;
  fog: string;
  hemiSky: string;
  sunDir: [number, number, number];
}

export interface InterpolatedSkyboxState {
  moodId: SkyboxMoodId;
  label: string;
  shortLabel: string;
  zenith: string;
  horizon: string;
  nadir: string;
  glow: string;
  glowRgb: string;
  eclipseRim: string;
  auroraColor: string;
  fog: string;
  hemiSky: string;
  sunDir: [number, number, number];
  glowIntensity: number;
}

/**
 * Six restrained dark-celestial skybox keyframes synced to the 6 scroll sections.
 * Keeps deep-midnight foreground legibility while shifting atmospheric mood:
 * Hero (Deep Space Blues) -> About (Astral Indigo) -> Skills (Nebula Violet) ->
 * Projects (Golden Horizon Hues) -> Experience (Celestial Dusk) -> Contact (Starlight Horizon).
 */
export const SKYBOX_KEYFRAMES: SkyboxKeyframe[] = [
  {
    id: 'hero',
    moodId: 'deep-space',
    label: 'Deep Space Blues',
    shortLabel: 'Deep Space',
    stop: 0.0,
    zenith: '#02040b',
    horizon: '#081733',
    nadir: '#03050c',
    glow: '#2563eb',
    eclipseRim: '#38bdf8',
    auroraColor: '#0ea5e9',
    fog: '#040814',
    hemiSky: '#60a5fa',
    sunDir: [0.44, 0.2, -0.87],
  },
  {
    id: 'about',
    moodId: 'astral-indigo',
    label: 'Astral Indigo',
    shortLabel: 'Astral Indigo',
    stop: 0.15,
    zenith: '#030612',
    horizon: '#0d1b3f',
    nadir: '#03060e',
    glow: '#38bdf8',
    eclipseRim: '#818cf8',
    auroraColor: '#38bdf8',
    fog: '#050a18',
    hemiSky: '#7dd3fc',
    sunDir: [0.22, 0.24, -0.94],
  },
  {
    id: 'skills',
    moodId: 'nebula-violet',
    label: 'Nebula Violet',
    shortLabel: 'Nebula Violet',
    stop: 0.29,
    zenith: '#050410',
    horizon: '#1a0f38',
    nadir: '#04040c',
    glow: '#8b5cf6',
    eclipseRim: '#c084fc',
    auroraColor: '#a855f7',
    fog: '#090616',
    hemiSky: '#a78bfa',
    sunDir: [-0.24, 0.22, -0.94],
  },
  {
    id: 'projects',
    moodId: 'golden-horizon',
    label: 'Golden Horizon',
    shortLabel: 'Golden Horizon',
    stop: 0.48,
    zenith: '#07050a',
    horizon: '#2d1a08',
    nadir: '#050408',
    glow: '#f59e0b',
    eclipseRim: '#fde68a',
    auroraColor: '#f59e0b',
    fog: '#0d0906',
    hemiSky: '#fbbf24',
    sunDir: [0.32, 0.15, -0.93],
  },
  {
    id: 'experience',
    moodId: 'celestial-dusk',
    label: 'Celestial Dusk',
    shortLabel: 'Celestial Dusk',
    stop: 0.8,
    zenith: '#07040f',
    horizon: '#240d23',
    nadir: '#05040b',
    glow: '#ec4899',
    eclipseRim: '#f472b6',
    auroraColor: '#d946ef',
    fog: '#0b0611',
    hemiSky: '#e879f9',
    sunDir: [-0.3, 0.18, -0.93],
  },
  {
    id: 'contact',
    moodId: 'starlight-horizon',
    label: 'Starlight Horizon',
    shortLabel: 'Starlight',
    stop: 1.0,
    zenith: '#02060d',
    horizon: '#081f2e',
    nadir: '#02050a',
    glow: '#06b6d4',
    eclipseRim: '#67e8f9',
    auroraColor: '#22d3ee',
    fog: '#040b14',
    hemiSky: '#22d3ee',
    sunDir: [0.08, 0.23, -0.97],
  },
];

const SKYBOX_OVERRIDE_ORDER: SkyboxOverrideMode[] = [
  'auto',
  'deep-space',
  'nebula-violet',
  'golden-horizon',
  'celestial-dusk',
  'starlight-horizon',
];

export function getNextSkyboxOverride(current: SkyboxOverrideMode): SkyboxOverrideMode {
  const idx = SKYBOX_OVERRIDE_ORDER.indexOf(current);
  return SKYBOX_OVERRIDE_ORDER[(idx + 1) % SKYBOX_OVERRIDE_ORDER.length];
}

export function getSkyboxOverrideLabel(mode: SkyboxOverrideMode): string {
  if (mode === 'auto') return 'Auto (Scroll)';
  const found = SKYBOX_KEYFRAMES.find((k) => k.moodId === mode);
  return found ? found.label : 'Auto (Scroll)';
}

const THEME_SKY_ACCENTS: Record<ThemePresetId, string | null> = {
  cyan: null,
  amber: '#d97706',
  emerald: '#059669',
  aurora: '#c026d3',
};

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function toHexRgb(r: number, g: number, b: number): string {
  const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
  );
}

/**
 * Smoothly blends two hex RGB colors by factor t in [0..1].
 */
export function lerpHexColor(hexA: string, hexB: string, t: number): string {
  const f = Math.max(0, Math.min(1, t));
  const [r1, g1, b1] = parseHexRgb(hexA);
  const [r2, g2, b2] = parseHexRgb(hexB);
  return toHexRgb(r1 + (r2 - r1) * f, g1 + (g2 - g1) * f, b1 + (b2 - b1) * f);
}

function smoothstep(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

/**
 * Evaluates the dynamic celestial skybox palette at normalized scroll progress [0..1],
 * or locks onto a specific mood when skyboxOverride is not 'auto'.
 */
export function interpolateSkyboxPalette(
  scrollProgress: number,
  themePreset: ThemePresetId = 'cyan',
  skyboxOverride: SkyboxOverrideMode = 'auto'
): InterpolatedSkyboxState {
  const lockedFrame =
    skyboxOverride !== 'auto'
      ? SKYBOX_KEYFRAMES.find((k) => k.moodId === skyboxOverride)
      : undefined;

  const clamped = lockedFrame
    ? lockedFrame.stop
    : Math.max(0, Math.min(1, scrollProgress));

  let left = SKYBOX_KEYFRAMES[0];
  let right = SKYBOX_KEYFRAMES[SKYBOX_KEYFRAMES.length - 1];

  if (lockedFrame) {
    left = lockedFrame;
    right = lockedFrame;
  } else {
    for (let i = 0; i < SKYBOX_KEYFRAMES.length - 1; i++) {
      const a = SKYBOX_KEYFRAMES[i];
      const b = SKYBOX_KEYFRAMES[i + 1];
      if (clamped >= a.stop && clamped <= b.stop) {
        left = a;
        right = b;
        break;
      }
    }
  }

  const span = Math.max(0.0001, right.stop - left.stop);
  const rawT = lockedFrame ? 0 : (clamped - left.stop) / span;
  const easedT = smoothstep(rawT);

  const dominant = rawT < 0.5 ? left : right;

  let zenith = lerpHexColor(left.zenith, right.zenith, easedT);
  let horizon = lerpHexColor(left.horizon, right.horizon, easedT);
  const nadir = lerpHexColor(left.nadir, right.nadir, easedT);
  let glow = lerpHexColor(left.glow, right.glow, easedT);
  let eclipseRim = lerpHexColor(left.eclipseRim, right.eclipseRim, easedT);
  let auroraColor = lerpHexColor(left.auroraColor, right.auroraColor, easedT);
  let fog = lerpHexColor(left.fog, right.fog, easedT);
  const hemiSky = lerpHexColor(left.hemiSky, right.hemiSky, easedT);

  const presetAccent = THEME_SKY_ACCENTS[themePreset];
  if (presetAccent) {
    horizon = lerpHexColor(horizon, presetAccent, 0.16);
    glow = lerpHexColor(glow, presetAccent, 0.28);
    eclipseRim = lerpHexColor(eclipseRim, presetAccent, 0.22);
    auroraColor = lerpHexColor(auroraColor, presetAccent, 0.24);
    fog = lerpHexColor(fog, presetAccent, 0.08);
    zenith = lerpHexColor(zenith, presetAccent, 0.05);
  }

  const [gr, gg, gb] = parseHexRgb(glow);
  const glowRgb = `${gr}, ${gg}, ${gb}`;

  const sunX = left.sunDir[0] + (right.sunDir[0] - left.sunDir[0]) * easedT;
  const sunY = left.sunDir[1] + (right.sunDir[1] - left.sunDir[1]) * easedT;
  const sunZ = left.sunDir[2] + (right.sunDir[2] - left.sunDir[2]) * easedT;
  const len = Math.hypot(sunX, sunY, sunZ) || 1;

  // Slightly richer atmospheric horizon warmth around the golden Projects band
  const goldenProximity = Math.max(0, 1 - Math.abs(clamped - 0.52) / 0.24);
  const glowIntensity = Number((0.72 + goldenProximity * 0.34).toFixed(3));

  return {
    moodId: dominant.moodId,
    label: dominant.label,
    shortLabel: dominant.shortLabel,
    zenith,
    horizon,
    nadir,
    glow,
    glowRgb,
    eclipseRim,
    auroraColor,
    fog,
    hemiSky,
    sunDir: [sunX / len, sunY / len, sunZ / len],
    glowIntensity,
  };
}
