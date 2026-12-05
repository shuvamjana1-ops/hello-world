import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Cpu,
  Download,
  Expand,
  Eye,
  MapPin,
  Orbit,
  Radio,
  RotateCcw,
  Shapes,
  Zap,
} from 'lucide-react';
import { portfolioConfig } from '../../config/portfolio.config';
import { buildResumePlainText } from '../../utils/portfolioLogic';
import { CRYSTAL_FORMS, type CrystalFormId } from '../../utils/futuristicFeatures';
import { MagneticButton } from '../ui/MagneticButton';

interface HeroSectionProps {
  onNavigate: (sectionId: string) => void;
  reducedMotion: boolean;
  crystalOrbitRef?: React.MutableRefObject<{ x: number; y: number }>;
  explodedCrystal?: boolean;
  warpMode?: boolean;
  xrayMode?: boolean;
  zeroGravity?: boolean;
  crystalForm?: CrystalFormId;
  onPulseCore?: () => void;
  onToggleExplode?: () => void;
  onToggleWarp?: () => void;
  onToggleXray?: () => void;
  onToggleZeroGravity?: () => void;
  onCycleCrystalForm?: () => void;
  onOpenTechLab?: () => void;
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%';
const SPECIALTY_ROTATION = [
  'Arduino Uno WiFi & Rover Telemetry',
  'Explainable Threat Intelligence',
  'Hindi Voice PWAs & Civic Tech',
  'Python · SQL · C · C++ · TypeScript',
];

/**
 * Section 01 — Hero
 * Asymmetric glass-and-type stage: left column showcases staggered display typography,
 * interactive motto scramble, and magnetic glass CTAs; right side is an interactive
 * drag-to-orbit & click-to-pulse viewport over the 3D Refractive Glass Crystal.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  reducedMotion,
  crystalOrbitRef,
  explodedCrystal = false,
  warpMode = false,
  xrayMode = false,
  zeroGravity = false,
  crystalForm = 'crystal',
  onPulseCore,
  onToggleExplode,
  onToggleWarp,
  onToggleXray,
  onToggleZeroGravity,
  onCycleCrystalForm,
  onOpenTechLab,
}) => {
  const { profile } = portfolioConfig;
  const [downloaded, setDownloaded] = useState(false);
  const [mottoText, setMottoText] = useState(profile.motto);
  const [specialtyIdx, setSpecialtyIdx] = useState(0);
  const [draggingCrystal, setDraggingCrystal] = useState(false);
  const [orbitActive, setOrbitActive] = useState(false);

  const dragOriginRef = useRef<{
    pointerX: number;
    pointerY: number;
    startOrbitX: number;
    startOrbitY: number;
    movedDist: number;
  } | null>(null);
  const scrambleTimerRef = useRef<number | null>(null);

  const nameWords = profile.name.split(' ');

  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setSpecialtyIdx((prev) => (prev + 1) % SPECIALTY_ROTATION.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      if (scrambleTimerRef.current) {
        window.clearInterval(scrambleTimerRef.current);
      }
    };
  }, []);

  const triggerMottoDecode = () => {
    if (reducedMotion) return;
    if (scrambleTimerRef.current) {
      window.clearInterval(scrambleTimerRef.current);
    }
    const target = profile.motto;
    let tick = 0;
    scrambleTimerRef.current = window.setInterval(() => {
      tick += 1;
      const resolvedCount = Math.floor(tick / 1.5);
      const next = target
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || idx < resolvedCount) return ch;
          return SCRAMBLE_CHARS[(idx * 7 + tick) % SCRAMBLE_CHARS.length];
        })
        .join('');
      setMottoText(next);
      if (resolvedCount >= target.length) {
        if (scrambleTimerRef.current) window.clearInterval(scrambleTimerRef.current);
        setMottoText(target);
      }
    }, 28);
  };

  const handleDownloadResume = () => {
    const content = buildResumePlainText(portfolioConfig);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Shuvam_Jana_Resume.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 3000);
  };

  const handleCrystalPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingCrystal(true);
    dragOriginRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startOrbitX: crystalOrbitRef?.current.x ?? 0,
      startOrbitY: crystalOrbitRef?.current.y ?? 0,
      movedDist: 0,
    };
  };

  const handleCrystalPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOriginRef.current || !crystalOrbitRef) return;
    const dx = e.clientX - dragOriginRef.current.pointerX;
    const dy = e.clientY - dragOriginRef.current.pointerY;
    dragOriginRef.current.movedDist = Math.hypot(dx, dy);

    crystalOrbitRef.current.x = dragOriginRef.current.startOrbitX + dx * 0.011;
    crystalOrbitRef.current.y = Math.max(
      -0.9,
      Math.min(0.9, dragOriginRef.current.startOrbitY + dy * 0.008)
    );
    if (!orbitActive && dragOriginRef.current.movedDist > 6) {
      setOrbitActive(true);
    }
  };

  const handleCrystalPointerUp = () => {
    if (!dragOriginRef.current) return;
    const wasTap = dragOriginRef.current.movedDist < 6;
    dragOriginRef.current = null;
    setDraggingCrystal(false);
    if (wasTap) {
      onPulseCore?.();
    }
  };

  const handleResetOrbit = () => {
    if (crystalOrbitRef) {
      crystalOrbitRef.current = { x: 0, y: 0 };
    }
    setOrbitActive(false);
    onPulseCore?.();
  };

  return (
    <section
      id="hero"
      data-testid="section-hero"
      className="relative flex min-h-screen items-center px-5 pt-28 pb-32 sm:px-8 sm:pb-24 lg:px-12"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-12">
        {/* Left Content Column */}
        <div className="relative z-10 lg:col-span-6">
          {/* Restraint HUD Kicker */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono-tabular text-[11px] tracking-[0.22em] text-cyan-300/90 uppercase"
          >
            <span>01 // PORTFOLIO</span>
            <span className="h-px w-8 bg-cyan-400/40" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <MapPin className="h-3.5 w-3.5 text-cyan-300" />
              {profile.location}
            </span>
          </motion.div>

          {/* Staggered Display Name */}
          <h1 className="font-display text-5xl leading-[1.02] font-bold tracking-[-0.03em] text-white sm:text-6xl lg:text-7xl">
            {nameWords.map((word, index) => (
              <span key={word} className="mr-4 inline-block overflow-hidden align-bottom">
                <motion.span
                  className={`inline-block ${
                    index === 1
                      ? 'hero-liquid-shimmer bg-gradient-to-r from-white via-cyan-200 via-50% to-violet-300 bg-clip-text text-transparent'
                      : 'text-white'
                  }`}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, y: 42, filter: 'blur(8px)' }
                  }
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.72,
                    delay: 0.08 + index * 0.14,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          {/* Role, Live Specialty Flipper & Interactive Motto */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 space-y-3"
          >
            <p className="font-heading text-lg font-medium text-cyan-200 sm:text-xl">
              {profile.role}
            </p>
            <div className="flex h-6 items-center gap-2 overflow-hidden font-mono-tabular text-xs text-violet-300">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_#8B5CF6]" />
              <AnimatePresence mode="wait">
                <motion.span
                  key={specialtyIdx}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  {SPECIALTY_ROTATION[specialtyIdx]}
                </motion.span>
              </AnimatePresence>
            </div>
            <p className="max-w-lg text-base leading-relaxed text-slate-300 sm:text-lg">
              <button
                type="button"
                data-testid="hero-motto-decode"
                onMouseEnter={triggerMottoDecode}
                onClick={() => {
                  triggerMottoDecode();
                  onPulseCore?.();
                }}
                title="Click to pulse core & decode motto"
                className="inline font-mono-tabular text-cyan-200 transition-colors hover:text-white cursor-pointer text-left"
              >
                {mottoText}
              </button>
              {' — building resilient software & Arduino IoT systems.'}
            </p>
            <p className="max-w-lg text-sm leading-relaxed text-slate-400">
              {profile.heroSummary}
            </p>
          </motion.div>

          {/* Magnetic Glass CTAs */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.44, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <MagneticButton
              variant="primary"
              testId="hero-view-projects-btn"
              onClick={() => onNavigate('projects')}
            >
              <span>View Projects</span>
              <ArrowUpRight className="h-4 w-4" />
            </MagneticButton>

            <MagneticButton
              variant="glass"
              testId="hero-download-resume-btn"
              onClick={handleDownloadResume}
            >
              {downloaded ? (
                <>
                  <Check className="h-4 w-4 text-cyan-300" />
                  <span>Resume Downloaded</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 text-cyan-300" />
                  <span>Download Resume</span>
                </>
              )}
            </MagneticButton>
          </motion.div>

          {/* Compact Authentic Identity Strip */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.62 }}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-xs text-slate-400"
          >
            <span>
              <strong className="font-medium text-slate-200">JIS University</strong> · B.Tech 1st Year
            </span>
            <span>
              <strong className="font-medium text-slate-200">Medha Sandhani</strong> · Tech Lead
            </span>
            <span>
              <strong className="font-medium text-slate-200">GitHub</strong> · 7 Repositories
            </span>
          </motion.div>
        </div>

        {/* Right Side Interactive 3D Crystal Viewport */}
        <div
          data-testid="hero-crystal-stage"
          onPointerDown={handleCrystalPointerDown}
          onPointerMove={handleCrystalPointerMove}
          onPointerUp={handleCrystalPointerUp}
          onPointerCancel={handleCrystalPointerUp}
          onDoubleClick={() => onToggleExplode?.()}
          data-cursor="interactive"
          className={`relative hidden min-h-[430px] select-none flex-col justify-between rounded-3xl border transition-colors duration-300 lg:col-span-6 lg:flex ${
            draggingCrystal
              ? 'border-cyan-400/45 bg-cyan-400/[0.03]'
              : 'border-transparent hover:border-cyan-400/25'
          } p-4 cursor-pointer`}
        >
          {/* Minimal HUD telemetry header */}
          <div className="flex items-center justify-between gap-2 font-mono-tabular text-[10px] tracking-[0.2em] text-slate-400 uppercase">
            <span className="pointer-events-none inline-flex items-center gap-1.5 text-cyan-300/85">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
              {CRYSTAL_FORMS[crystalForm].shortLabel} CORE ·{' '}
              {warpMode ? 'WARP' : xrayMode ? 'X-RAY' : zeroGravity ? 'ZERO-G' : 'LIVE'}
            </span>
            {onOpenTechLab && (
              <button
                type="button"
                data-testid="hero-open-tech-lab-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenTechLab();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-cyan-400/12 px-2.5 py-1 font-mono-tabular text-[10px] tracking-[0.14em] text-cyan-100 uppercase transition-colors hover:border-cyan-300/70 hover:bg-cyan-400/22 cursor-pointer"
              >
                <Cpu className="h-3 w-3 text-cyan-300" />
                <span>Tech Lab</span>
              </button>
            )}
          </div>

          {/* Interactive Micro-Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="pointer-events-none font-mono-tabular text-[10px] tracking-[0.14em] text-slate-500 uppercase">
              DRAG ORBIT · 2X EXPLODE
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="crystal-stage-morph-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onCycleCrystalForm?.();
                }}
                title="Morph 3D geometry (M)"
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#080d1c]/82 px-2 py-1 font-mono-tabular text-[10px] text-cyan-200 transition-colors hover:border-cyan-300/60 hover:bg-cyan-400/15 cursor-pointer"
              >
                <Shapes className="h-3 w-3 text-cyan-300" />
                <span>Morph</span>
              </button>
              <button
                type="button"
                data-testid="crystal-stage-warp-btn"
                aria-pressed={warpMode}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWarp?.();
                }}
                title="Hyperdrive Warp Speed (W)"
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono-tabular text-[10px] transition-colors cursor-pointer ${
                  warpMode
                    ? 'border-cyan-300/70 bg-cyan-400/22 text-cyan-100'
                    : 'border-white/15 bg-[#080d1c]/82 text-slate-300 hover:border-cyan-300/55 hover:text-white'
                }`}
              >
                <Zap className="h-3 w-3 text-cyan-300" />
                <span>Warp</span>
              </button>
              <button
                type="button"
                data-testid="crystal-stage-xray-btn"
                aria-pressed={xrayMode}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleXray?.();
                }}
                title="Holographic X-Ray Blueprint (X)"
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono-tabular text-[10px] transition-colors cursor-pointer ${
                  xrayMode
                    ? 'border-violet-300/70 bg-violet-500/25 text-violet-100'
                    : 'border-white/15 bg-[#080d1c]/82 text-slate-300 hover:border-violet-400/55 hover:text-white'
                }`}
              >
                <Eye className="h-3 w-3 text-violet-300" />
                <span>X-Ray</span>
              </button>
              <button
                type="button"
                data-testid="crystal-stage-zerog-btn"
                aria-pressed={zeroGravity}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleZeroGravity?.();
                }}
                title="Zero-Gravity Vortex Field (G)"
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono-tabular text-[10px] transition-colors cursor-pointer ${
                  zeroGravity
                    ? 'border-emerald-300/70 bg-emerald-500/20 text-emerald-100'
                    : 'border-white/15 bg-[#080d1c]/82 text-slate-300 hover:border-emerald-300/55 hover:text-white'
                }`}
              >
                <Orbit className="h-3 w-3 text-emerald-300" />
                <span>Zero-G</span>
              </button>
              <button
                type="button"
                data-testid="crystal-stage-pulse-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onPulseCore?.();
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#080d1c]/82 px-2 py-1 font-mono-tabular text-[10px] text-cyan-200 transition-colors hover:border-cyan-300/60 hover:bg-cyan-400/15 cursor-pointer"
              >
                <Radio className="h-3 w-3 text-cyan-300" />
                <span>Pulse</span>
              </button>
              <button
                type="button"
                data-testid="crystal-stage-explode-btn"
                aria-pressed={explodedCrystal}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleExplode?.();
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono-tabular text-[10px] transition-colors cursor-pointer ${
                  explodedCrystal
                    ? 'border-cyan-300/60 bg-cyan-400/20 text-cyan-100'
                    : 'border-white/15 bg-[#080d1c]/82 text-slate-300 hover:border-violet-400/55 hover:text-white'
                }`}
              >
                <Expand className="h-3 w-3" />
                <span>{explodedCrystal ? 'Assemble' : 'Explode'}</span>
              </button>
              {orbitActive && (
                <button
                  type="button"
                  data-testid="crystal-stage-reset-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleResetOrbit();
                  }}
                  aria-label="Reset 3D crystal rotation"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-white/15 bg-[#080d1c]/82 text-slate-300 hover:border-cyan-300/60 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Cue */}
      <motion.button
        type="button"
        onClick={() => onNavigate('about')}
        aria-label="Scroll to About section"
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.75 }}
        className="group absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 font-mono-tabular text-[10px] tracking-[0.26em] text-slate-400 uppercase transition-colors hover:text-cyan-300 sm:flex cursor-pointer"
      >
        <span>Scroll</span>
        <span className="flex h-8 w-5 items-start justify-center rounded-full border border-white/25 p-1">
          <ArrowDown className="h-3 w-3 text-cyan-300 transition-transform duration-300 group-hover:translate-y-1" />
        </span>
      </motion.button>
    </section>
  );
};
