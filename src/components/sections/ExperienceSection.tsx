import React, { useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Briefcase, Calendar, GraduationCap, MapPin, Shield } from 'lucide-react';
import {
  portfolioConfig,
  type TimelineCategory,
} from '../../config/portfolio.config';
import { filterTimelineByType } from '../../utils/portfolioLogic';
import { GlassCard } from '../ui/GlassCard';

interface ExperienceSectionProps {
  reducedMotion: boolean;
}

const TIMELINE_TABS = [
  'All',
  'Education',
  'Work & Leadership',
  'Discipline',
] as const;

const CATEGORY_ICON: Record<
  TimelineCategory,
  React.ComponentType<{ className?: string }>
> = {
  Education: GraduationCap,
  'Work & Leadership': Briefcase,
  Discipline: Shield,
};

/**
 * Section 05 — Experience & Education Timeline
 * Glowing vertical progress spine driven by scroll, with milestone nodes
 * lighting up and glass cards sliding cleanly into view.
 */
export const ExperienceSection: React.FC<ExperienceSectionProps> = ({
  reducedMotion,
}) => {
  const [activeTab, setActiveTab] = useState<string>('All');
  const [focusedId, setFocusedId] = useState<string>(portfolioConfig.experience[0]?.id ?? '');
  const timelineRef = useRef<HTMLDivElement>(null);

  const items = useMemo(
    () => filterTimelineByType(portfolioConfig.experience, activeTab),
    [activeTab]
  );

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 80%'],
  });
  const spineScaleY = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  return (
    <section
      id="experience"
      data-testid="section-experience"
      className="relative px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
    >
      <div className="mx-auto max-w-5xl">
        {/* Header & Filter */}
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
          >
            <p className="font-mono-tabular text-xs tracking-[0.22em] text-violet-300 uppercase">
              05 // CHRONOLOGY
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Education, leadership & engineering journey.
            </h2>
          </motion.div>

          <div
            role="tablist"
            aria-label="Filter timeline entries"
            className="flex flex-wrap gap-2"
          >
            {TIMELINE_TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-violet-400/60 bg-violet-500/18 text-violet-100'
                      : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Glowing Vertical Timeline */}
        <div ref={timelineRef} className="relative pl-8 sm:pl-12">
          {/* Base rail */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-3 w-px bg-white/12 sm:left-4"
          />

          {/* Scroll-driven glowing progress spine */}
          <motion.div
            aria-hidden="true"
            style={
              reducedMotion
                ? { scaleY: 1, transformOrigin: 'top' }
                : { scaleY: spineScaleY, transformOrigin: 'top' }
            }
            className="absolute top-2 bottom-2 left-[11px] w-[3px] rounded-full bg-gradient-to-b from-[#22D3EE] via-[#3B82F6] to-[#8B5CF6] shadow-[0_0_16px_rgba(34,211,238,0.75)] sm:left-[15px]"
          />

          <div className="space-y-7">
            {items.map((item, idx) => {
              const Icon = CATEGORY_ICON[item.category];
              const isFocused = focusedId === item.id;
              return (
                <motion.article
                  key={item.id}
                  onClick={() => setFocusedId(item.id)}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, x: 24, filter: 'blur(5px)' }
                  }
                  whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true, margin: '-70px' }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative cursor-pointer"
                >
                  {/* Illuminated Node */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-7 -left-[27px] flex h-4 w-4 items-center justify-center rounded-full border bg-[#05070F] transition-all duration-300 sm:-left-[39px] ${
                      isFocused
                        ? 'scale-125 border-cyan-200 shadow-[0_0_20px_rgba(34,211,238,1)]'
                        : 'border-cyan-300/70 shadow-[0_0_12px_rgba(34,211,238,0.65)]'
                    }`}
                  >
                    <span
                      className={`rounded-full transition-all ${
                        isFocused ? 'h-2 w-2 bg-cyan-200' : 'h-1.5 w-1.5 bg-cyan-300'
                      }`}
                    />
                  </span>

                  <GlassCard
                    hoverGlow
                    className={`p-6 transition-all duration-300 ${
                      isFocused ? 'ring-1 ring-cyan-400/45' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="inline-flex items-center gap-2 font-mono-tabular text-[11px] tracking-[0.16em] text-cyan-300 uppercase">
                          <Icon className="h-3.5 w-3.5" />
                          <span>{item.category}</span>
                        </div>
                        <h3 className="mt-1.5 font-heading text-xl font-bold text-white">
                          {item.role}
                        </h3>
                        <p className="text-sm font-medium text-violet-200">
                          {item.company}
                        </p>
                      </div>

                      <div className="flex flex-col items-start gap-1 text-xs text-slate-400 sm:items-end">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono-tabular text-cyan-200">
                          <Calendar className="h-3.5 w-3.5" />
                          {item.years}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px]">
                          <MapPin className="h-3 w-3 text-slate-400" />
                          {item.location}
                        </span>
                      </div>
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-slate-300">
                      {item.description}
                    </p>

                    <ul className="mt-4 space-y-1.5 border-t border-white/10 pt-3.5">
                      {item.achievements.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2 text-xs leading-relaxed text-slate-300"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400/80"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </GlassCard>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
