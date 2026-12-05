import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Briefcase, Flame, GraduationCap } from 'lucide-react';
import {
  portfolioConfig,
  type TimelineCategory,
} from '../../config/portfolio.config';
import { filterTimelineByType } from '../../utils/portfolioLogic';

interface ExperienceSectionProps {
  prefersReducedMotion: boolean;
}

const TIMELINE_FILTERS: Array<'All' | TimelineCategory> = [
  'All',
  'Education',
  'Work & Leadership',
  'Discipline',
];

function getCategoryIcon(category: TimelineCategory) {
  switch (category) {
    case 'Education':
      return GraduationCap;
    case 'Discipline':
      return Flame;
    case 'Work & Leadership':
    default:
      return Briefcase;
  }
}

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({
  prefersReducedMotion,
}) => {
  const [activeFilter, setActiveFilter] = useState<'All' | TimelineCategory>('All');
  const timelineContainerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineContainerRef,
    offset: ['start 75%', 'end 75%'],
  });

  const spineScaleY = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  const visibleItems = filterTimelineByType(
    portfolioConfig.experience,
    activeFilter
  );

  return (
    <section
      id="experience"
      className="relative z-10 py-24 px-6 mx-auto max-w-6xl"
    >
      <div className="space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] text-cyan-300 uppercase">
              04. Chronological Timeline
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
              Work, Education &amp; Discipline
            </h2>
          </div>

          {/* Interactive Timeline Filter Controls */}
          <div
            role="tablist"
            aria-label="Filter timeline by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#080e22]/90 border border-slate-700/70 self-start md:self-auto"
          >
            {TIMELINE_FILTERS.map((filter) => {
              const active = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-cyan-300 text-[#050814] font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scroll-Reactive Chronological Timeline */}
        <div ref={timelineContainerRef} className="relative pl-8 sm:pl-12">
          {/* Base Architectural Track */}
          <div
            aria-hidden="true"
            className="absolute left-3 sm:left-4.5 top-3 bottom-3 w-[2px] bg-slate-700/60"
          />

          {/* Scroll-Linked Active Progress Fill (GPU scaleY only) */}
          <motion.div
            aria-hidden="true"
            style={
              prefersReducedMotion
                ? undefined
                : { scaleY: spineScaleY, transformOrigin: 'top center' }
            }
            className="absolute left-3 sm:left-4.5 top-3 bottom-3 w-[2px] bg-gradient-to-b from-cyan-300 via-sky-400 to-indigo-400 shadow-[0_0_12px_rgba(34,211,238,0.55)]"
          />

          <div className="space-y-6">
            {visibleItems.map((item, idx) => {
              const Icon = getCategoryIcon(item.category);
              return (
                <motion.article
                  key={item.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="relative"
                >
                  {/* Precision Node Marker */}
                  <div
                    aria-hidden="true"
                    className="absolute -left-[31px] sm:-left-[43px] top-6 h-6 w-6 rounded-full border border-cyan-300/75 bg-[#050814] flex items-center justify-center shadow-[0_0_12px_rgba(34,211,238,0.45)]"
                  >
                    <Icon className="w-3 h-3 text-cyan-300" />
                  </div>

                  <div className="hud-glass hud-brackets rounded-2xl p-6 sm:p-7 space-y-3 hover:border-cyan-400/40 transition-colors">
                    {/* Top Row: Category + Year */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold tracking-wider uppercase text-cyan-300">
                        {item.category}
                      </span>
                      <span className="font-mono-tabular font-medium text-slate-300">
                        {item.years}
                      </span>
                    </div>

                    {/* Title & Organization */}
                    <div className="space-y-1">
                      <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                        {item.role}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-300">
                        <span className="font-medium text-slate-100">
                          {item.company}
                        </span>
                        <span aria-hidden="true" className="text-slate-600">
                          ·
                        </span>
                        <span className="text-slate-400">{item.location}</span>
                      </div>
                    </div>

                    <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                      {item.description}
                    </p>

                    {/* Unboxed Focus Highlights */}
                    <div className="pt-2 border-t border-slate-700/50 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                      {item.focus.map((f, fIdx) => (
                        <React.Fragment key={f}>
                          <span>{f}</span>
                          {fIdx < item.focus.length - 1 && (
                            <span aria-hidden="true" className="text-slate-600">
                              ·
                            </span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
