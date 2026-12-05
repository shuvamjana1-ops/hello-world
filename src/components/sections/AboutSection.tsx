import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Code2, Cpu, MapPin, Shield } from 'lucide-react';
import { portfolioConfig, type StatCounter } from '../../config/portfolio.config';

interface AboutSectionProps {
  prefersReducedMotion: boolean;
}

const PILLAR_ICONS = [Cpu, Code2, Shield];

const AnimatedCounterCard: React.FC<{
  stat: StatCounter;
  prefersReducedMotion: boolean;
}> = ({ stat, prefersReducedMotion }) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const isYear = stat.value >= 1900;
  const [count, setCount] = useState(
    prefersReducedMotion || isYear ? stat.value : 0
  );

  useEffect(() => {
    if (!isInView) return;
    if (prefersReducedMotion || isYear) {
      setCount(stat.value);
      return;
    }

    const duration = 550;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * stat.value));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isInView, prefersReducedMotion, isYear, stat.value]);

  return (
    <div
      ref={ref}
      className="hud-glass rounded-xl p-5 hud-brackets flex flex-col justify-between"
    >
      <div className="font-display font-mono-tabular text-3xl sm:text-4xl font-bold text-white">
        {count}
        <span className="text-cyan-300">{stat.suffix}</span>
      </div>
      <div className="mt-2 text-xs sm:text-sm font-medium text-slate-400">
        {stat.label}
      </div>
    </div>
  );
};

export const AboutSection: React.FC<AboutSectionProps> = ({
  prefersReducedMotion,
}) => {
  return (
    <section
      id="about"
      className="relative z-10 py-24 px-6 mx-auto max-w-6xl"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.18 }}
        transition={{ duration: 0.5 }}
        className="space-y-10"
      >
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-[0.2em] text-cyan-300 uppercase">
            01. Profile &amp; Craft
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
            About Me
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Editorial Narrative Card */}
          <div className="lg:col-span-7 hud-glass hud-brackets rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                <span>{portfolioConfig.profile.location}</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="text-cyan-300">{portfolioConfig.profile.role}</span>
              </div>

              <p className="text-lg sm:text-xl font-medium text-white leading-relaxed">
                {portfolioConfig.profile.aboutLead}
              </p>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {portfolioConfig.profile.aboutBody}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-700/60 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-slate-400">
              <span>Python &amp; SQL</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span>C &amp; C++</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span>Arduino &amp; IoT Systems</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span>Martial Artist</span>
            </div>
          </div>

          {/* 3 Architectural Focus Pillars */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {portfolioConfig.profile.pillars.map((pillar, index) => {
              const Icon = PILLAR_ICONS[index % PILLAR_ICONS.length];
              return (
                <div
                  key={pillar.title}
                  className="hud-glass rounded-xl p-5 flex items-start gap-4 hover:border-cyan-400/40 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg border border-slate-600/60 bg-[#070d20] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 text-cyan-300" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-sm font-bold text-white tracking-wide">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {pillar.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4 Tabular Counter Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {portfolioConfig.profile.stats.map((stat) => (
            <AnimatedCounterCard
              key={stat.id}
              stat={stat}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </motion.div>
    </section>
  );
};
