import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Cpu,
  CreditCard,
  GraduationCap,
  MapPin,
  Maximize2,
  Shield,
  X,
} from 'lucide-react';
import { portfolioConfig, type StatCounter } from '../../config/portfolio.config';
import { GlassCard } from '../ui/GlassCard';

interface AboutSectionProps {
  reducedMotion: boolean;
  onOpenHoloId?: () => void;
}

const AnimatedStat: React.FC<{ stat: StatCounter; reducedMotion: boolean }> = ({
  stat,
  reducedMotion,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.1 });

  return (
    <motion.div
      ref={ref}
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={inView || reducedMotion ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="min-w-0"
    >
      <div className="font-display font-mono-tabular text-2xl leading-none font-bold tracking-tight sm:text-[26px]">
        <span className="bg-gradient-to-r from-white via-cyan-200 to-violet-300 bg-clip-text text-transparent">
          {stat.value}
          {stat.suffix}
        </span>
      </div>
      <div className="mt-1.5 text-xs leading-snug text-slate-400">
        {stat.label}
      </div>
    </motion.div>
  );
};

/**
 * Section 02 — About
 * Balanced two-tier Bento layout:
 * - Row 1: Equal-height editorial biography + unboxed metrics paired with interactive 3D-tilt dual portrait card.
 * - Row 2: Four equal-height single-elevation pillar cards sized for crisp legibility across desktop and mobile.
 */
export const AboutSection: React.FC<AboutSectionProps> = ({
  reducedMotion,
  onOpenHoloId,
}) => {
  const { profile } = portfolioConfig;
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const activePhoto = profile.photos[activePhotoIndex] ?? profile.photos[0];

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight') {
        setActivePhotoIndex((prev) => (prev + 1) % profile.photos.length);
      } else if (e.key === 'ArrowLeft') {
        setActivePhotoIndex(
          (prev) => (prev - 1 + profile.photos.length) % profile.photos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, profile.photos.length]);

  const handlePortraitMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 8,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handlePortraitLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const highlights = [
    {
      index: '01',
      icon: GraduationCap,
      title: 'Academic Foundation',
      detail:
        'B.Tech 1st Year at JIS University; Contai Model Institution alumnus (Class 10 in 2024 & Class 12, 2024–2026).',
    },
    {
      index: '02',
      icon: Award,
      title: 'Technical Leadership',
      detail:
        'Tech Lead at Medha Sandhani Quiz Organization, overseeing digital quiz rounds and live scoring infrastructure.',
    },
    {
      index: '03',
      icon: Cpu,
      title: 'Hardware & Full-Stack',
      detail:
        'Bridging Arduino Uno WiFi and IoT telemetry with production Python, SQL, C, C++, and TypeScript systems.',
    },
    {
      index: '04',
      icon: Shield,
      title: 'Martial Arts Discipline',
      detail:
        'Guided by "Vir bhogya basundhara" — composure, focus, and steady execution under real-world pressure.',
    },
  ];

  return (
    <section
      id="about"
      data-testid="section-about"
      className="relative px-5 py-16 sm:px-8 sm:py-20 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
        >
          <div className="max-w-3xl">
            <p className="font-mono-tabular text-xs tracking-[0.2em] text-cyan-300 uppercase">
              02 · About Me
            </p>
            <h2 className="mt-1.5 font-display text-2xl leading-snug font-bold tracking-tight text-white [text-wrap:balance] sm:text-3xl">
              Engineering with discipline, from microcontrollers to production web apps.
            </h2>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <MapPin className="h-3.5 w-3.5 text-cyan-300" />
              {profile.location}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="font-mono-tabular text-cyan-200/90">
              {profile.motto}
            </span>
          </div>
        </motion.div>

        {/* Row 1: Balanced Equal-Height Split (Biography + Interactive Portrait) */}
        <div className="grid items-stretch gap-5 lg:grid-cols-12">
          {/* Left: Editorial Biography & Clean Unboxed Metrics */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex lg:col-span-7"
          >
            <GlassCard
              brackets
              hoverGlow
              className="flex h-full w-full flex-col p-6 sm:p-7"
            >
              <div className="flex h-full flex-col justify-between gap-5">
                <div>
                  {/* Quiet unboxed identity line */}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                    <span className="font-heading font-semibold text-white">
                      {profile.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span className="text-cyan-200/90">{profile.role}</span>
                  </div>

                  {/* Readable, well-proportioned narrative */}
                  <p className="mt-3.5 max-w-[62ch] text-[15px] leading-relaxed font-medium text-slate-100 sm:text-base">
                    {profile.aboutLead}
                  </p>
                  <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-slate-300">
                    {profile.aboutBody}
                  </p>
                </div>

                {/* Clean hairline divider + unboxed 4-column tabular metrics */}
                <div className="border-t border-white/10 pt-4">
                  <div className="grid grid-cols-2 gap-x-5 gap-y-3.5 sm:grid-cols-4">
                    {profile.stats.map((stat) => (
                      <AnimatedStat
                        key={stat.id}
                        stat={stat}
                        reducedMotion={reducedMotion}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </GlassCard>
          </motion.div>

          {/* Right: Matching-Height 3D-Tilt Portrait Showcase */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex lg:col-span-5"
          >
            <div
              onMouseMove={handlePortraitMove}
              onMouseLeave={handlePortraitLeave}
              style={
                reducedMotion
                  ? undefined
                  : {
                      transform: `perspective(960px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
                      transition: tilt.active
                        ? 'transform 90ms ease-out'
                        : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }
              }
              className="flex w-full will-change-transform"
            >
              <GlassCard
                brackets
                className="relative flex h-full w-full flex-col overflow-hidden p-4 sm:p-5"
              >
                {!reducedMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 rounded-2xl transition-opacity duration-200"
                    style={{
                      opacity: tilt.active ? 1 : 0,
                      background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(var(--sky-glow-rgb, 34, 211, 238), 0.18), transparent 65%)`,
                    }}
                  />
                )}

                <div className="flex h-full flex-col gap-3">
                  {/* Balanced portrait frame — fixed height keeps Row 1 sculpted and matched to Bio card */}
                  <div className="relative h-[260px] w-full overflow-hidden rounded-xl border border-white/12 bg-[#080D1C] sm:h-[300px] lg:h-[280px]">
                    <img
                      src={activePhoto.url}
                      alt={activePhoto.caption}
                      className="h-full w-full object-cover object-[50%_18%] transition-transform duration-500 hover:scale-[1.03]"
                    />

                    <button
                      type="button"
                      data-testid="open-portrait-lightbox"
                      onClick={() => setLightboxOpen(true)}
                      aria-label="Expand portrait gallery"
                      title="Expand portrait"
                      className="absolute top-3 right-3 z-20 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-[#05070F]/80 text-slate-200 transition-colors hover:border-cyan-300/60 hover:text-white cursor-pointer"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </button>

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#05070F]/92 via-[#05070F]/55 to-transparent"
                    />
                    <div className="absolute right-3.5 bottom-3 left-3.5 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-heading text-xs font-semibold text-white">
                          {profile.name}
                        </p>
                        <p className="truncate text-[11px] text-cyan-200/90">
                          {activePhoto.caption}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono-tabular text-[11px] text-cyan-300/90">
                        {activePhotoIndex + 1} / {profile.photos.length}
                      </span>
                    </div>
                  </div>

                  {/* Clean single-line portrait controls & Holo ID */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {profile.photos.map((photo, idx) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => setActivePhotoIndex(idx)}
                          aria-label={`View portrait ${idx + 1}: ${photo.caption}`}
                          aria-pressed={activePhotoIndex === idx}
                          className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            activePhotoIndex === idx
                              ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-100'
                              : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-white/30 hover:text-white'
                          }`}
                        >
                          <img
                            src={photo.url}
                            alt=""
                            className="h-4 w-4 rounded object-cover object-top"
                          />
                          <span>Photo {idx + 1}</span>
                        </button>
                      ))}
                    </div>

                    {onOpenHoloId && (
                      <button
                        type="button"
                        data-testid="open-holo-id-btn"
                        onClick={onOpenHoloId}
                        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-violet-400/45 bg-violet-500/15 px-3 py-1.5 font-mono-tabular text-xs font-medium text-violet-100 transition-colors hover:border-cyan-300/60 hover:bg-cyan-400/15 hover:text-white cursor-pointer"
                      >
                        <CreditCard className="h-3.5 w-3.5 text-cyan-300" />
                        <span>Holo ID</span>
                      </button>
                    )}
                  </div>
                </div>
              </GlassCard>
            </div>
          </motion.div>
        </div>

        {/* Row 2: Four Standalone Equal-Height Pillar Cards */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map(({ index, icon: Icon, title, detail }, idx) => (
            <motion.div
              key={title}
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{
                duration: 0.5,
                delay: idx * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex"
            >
              <GlassCard
                hoverGlow
                className="flex h-full w-full flex-col p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-cyan-300">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-mono-tabular text-[11px] tracking-[0.16em] text-slate-500">
                    {index}
                  </span>
                </div>

                <h3 className="mt-4 font-heading text-[15px] leading-snug font-semibold text-white">
                  {title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-300/90">
                  {detail}
                </p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Interactive Portrait Lightbox Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {lightboxOpen && (
              <motion.div
                data-testid="portrait-lightbox-modal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                onClick={() => setLightboxOpen(false)}
                className="fixed inset-0 z-[94] flex items-center justify-center bg-[#04060d]/88 p-4 sm:p-6"
                role="dialog"
                aria-modal="true"
                aria-label="Shuvam Jana portrait gallery"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.18 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-2xl overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#080d1c]/96 p-4 shadow-2xl sm:p-5"
                >
                  <div className="mb-3 flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <div>
                      <p className="font-mono-tabular text-[10px] tracking-[0.18em] text-cyan-300 uppercase">
                        {profile.name} · {activePhotoIndex + 1}/{profile.photos.length}
                      </p>
                      <h3 className="font-heading text-sm font-semibold text-white">
                        {activePhoto.caption}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setActivePhotoIndex(
                            (prev) => (prev - 1 + profile.photos.length) % profile.photos.length
                          )
                        }
                        aria-label="Previous portrait"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-slate-200 hover:border-cyan-300/50 hover:text-white cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActivePhotoIndex((prev) => (prev + 1) % profile.photos.length)
                        }
                        aria-label="Next portrait"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-slate-200 hover:border-cyan-300/50 hover:text-white cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        data-testid="close-portrait-lightbox"
                        onClick={() => setLightboxOpen(false)}
                        aria-label="Close portrait lightbox"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-slate-200 hover:border-cyan-300/50 hover:text-white cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="relative flex max-h-[68vh] items-center justify-center overflow-hidden rounded-xl border border-white/12 bg-[#05070F]">
                    <img
                      src={activePhoto.url}
                      alt={activePhoto.caption}
                      className="max-h-[66vh] w-auto object-contain"
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-[11px] text-slate-400">
                    <span>JIS University B.Tech · Contai Model Institution</span>
                    <span className="text-cyan-300">{profile.motto}</span>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};
