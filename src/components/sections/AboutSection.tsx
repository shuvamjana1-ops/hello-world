import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Award, Cpu, GraduationCap, Shield } from 'lucide-react';
import { portfolioConfig, type StatCounter } from '../../config/portfolio.config';
import { GlassCard } from '../ui/GlassCard';

interface AboutSectionProps {
  reducedMotion: boolean;
}

const AnimatedStat: React.FC<{ stat: StatCounter; reducedMotion: boolean }> = ({
  stat,
  reducedMotion,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  // Avoid awkward 0 -> 2026 count-up for calendar years
  const isYear = stat.value >= 1900;
  const [displayValue, setDisplayValue] = useState(
    isYear || reducedMotion ? stat.value : 0
  );

  useEffect(() => {
    if (!inView || isYear || reducedMotion) {
      if (inView) setDisplayValue(stat.value);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const duration = 900;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayValue(Math.max(1, Math.round(eased * stat.value)));
      if (t < 1) {
        frame = window.requestAnimationFrame(tick);
      } else {
        setDisplayValue(stat.value);
      }
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [inView, isYear, reducedMotion, stat.value]);

  return (
    <div
      ref={ref}
      className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-4"
    >
      <div className="font-display font-mono-tabular text-2xl font-bold text-white sm:text-3xl">
        <span className="bg-gradient-to-r from-cyan-200 to-violet-300 bg-clip-text text-transparent">
          {displayValue}
          {stat.suffix}
        </span>
      </div>
      <div className="mt-1 text-xs text-slate-400">{stat.label}</div>
    </div>
  );
};

/**
 * Section 02 — About
 * Glass panel with authentic biography, interactive dual portrait showcase,
 * and animated stat counters beside the scroll-rotating 3D glass torus.
 */
export const AboutSection: React.FC<AboutSectionProps> = ({ reducedMotion }) => {
  const { profile } = portfolioConfig;
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const activePhoto = profile.photos[activePhotoIndex] ?? profile.photos[0];

  const highlights = [
    {
      icon: GraduationCap,
      title: 'JIS University & Contai Model Institution',
      detail: 'Class 10 (2024) & Class 12 (2024–2026) pass out; now B.Tech 1st Year.',
    },
    {
      icon: Award,
      title: 'Medha Sandhani Quiz Organization',
      detail: 'Serving as Tech Lead overseeing digital rounds and scoring infrastructure.',
    },
    {
      icon: Cpu,
      title: 'Arduino, IoT & Multi-Language Builder',
      detail: 'Hands-on with Python, SQL, C, C++, TypeScript, and Arduino Uno WiFi.',
    },
    {
      icon: Shield,
      title: 'Martial Artist Mindset',
      detail: 'Guided by "Vir bhogya basundhara" — composure and execution under pressure.',
    },
  ];

  return (
    <section
      id="about"
      data-testid="section-about"
      className="relative px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 max-w-2xl"
        >
          <p className="font-mono-tabular text-xs tracking-[0.22em] text-cyan-300 uppercase">
            02 // ABOUT ME
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Engineering with discipline, from microcontrollers to production web apps.
          </h2>
        </motion.div>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Main Biography & Stats Glass Panel */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 24, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <GlassCard brackets className="p-6 sm:p-8">
              <p className="text-base leading-relaxed font-medium text-slate-100 sm:text-lg">
                {profile.aboutLead}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                {profile.aboutBody}
              </p>

              {/* Animated Counters */}
              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {profile.stats.map((stat) => (
                  <AnimatedStat
                    key={stat.id}
                    stat={stat}
                    reducedMotion={reducedMotion}
                  />
                ))}
              </div>

              {/* Structured Core Pillars */}
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {highlights.map(({ icon: Icon, title, detail }) => (
                  <div
                    key={title}
                    className="rounded-xl border border-white/10 bg-white/[0.025] p-4 transition-colors hover:border-cyan-400/35"
                  >
                    <div className="flex items-center gap-2.5 text-cyan-300">
                      <Icon className="h-4 w-4 shrink-0" />
                      <h3 className="font-heading text-sm font-semibold text-white">
                        {title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {detail}
                    </p>
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>

          {/* Interactive Portrait Glass Frame */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 28, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <GlassCard brackets className="overflow-hidden p-4 sm:p-5">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-white/15 bg-[#080D1C]">
                <img
                  src={activePhoto.url}
                  alt={activePhoto.caption}
                  className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05070F] via-[#05070F]/60 to-transparent"
                />
                <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-heading text-xs font-semibold text-white">
                      {profile.name}
                    </p>
                    <p className="font-mono-tabular text-[11px] text-cyan-200/90">
                      {activePhoto.caption}
                    </p>
                  </div>
                  <span className="rounded-md border border-cyan-300/35 bg-[#05070F]/75 px-2 py-0.5 font-mono-tabular text-[10px] text-cyan-300">
                    {activePhotoIndex + 1}/{profile.photos.length}
                  </span>
                </div>
              </div>

              {/* Dual Portrait Switcher */}
              <div className="mt-4 flex items-center justify-between gap-2">
                <div className="flex gap-2">
                  {profile.photos.map((photo, idx) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setActivePhotoIndex(idx)}
                      aria-label={`View portrait ${idx + 1}: ${photo.caption}`}
                      aria-pressed={activePhotoIndex === idx}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                        activePhotoIndex === idx
                          ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-100'
                          : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-white/30'
                      }`}
                    >
                      <img
                        src={photo.url}
                        alt=""
                        className="h-5 w-5 rounded object-cover object-top"
                      />
                      <span>Photo {idx + 1}</span>
                    </button>
                  ))}
                </div>
                <span className="font-mono-tabular text-[10px] tracking-widest text-slate-400 uppercase">
                  {profile.motto}
                </span>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
