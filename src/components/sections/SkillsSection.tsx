import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Code2, Cpu, Database, Wrench } from 'lucide-react';
import {
  portfolioConfig,
  type SkillGroupName,
  type SkillItem,
} from '../../config/portfolio.config';
import { groupSkillsByCategory } from '../../utils/portfolioLogic';
import { GlassCard } from '../ui/GlassCard';

interface SkillsSectionProps {
  reducedMotion: boolean;
}

const GROUP_ICONS: Record<SkillGroupName, React.ComponentType<{ className?: string }>> = {
  Frontend: Code2,
  Backend: Database,
  'Hardware & IoT': Cpu,
  'Tools & Craft': Wrench,
};

/**
 * Section 03 — Skills
 * Four grouped glass cards (Frontend, Backend, Hardware & IoT, Tools & Craft)
 * containing glowing chips that lift in 3D on hover and inspect live proficiency.
 */
export const SkillsSection: React.FC<SkillsSectionProps> = ({ reducedMotion }) => {
  const grouped = useMemo(
    () => groupSkillsByCategory(portfolioConfig.skills, portfolioConfig.skillGroups),
    []
  );

  const [selectedSkill, setSelectedSkill] = useState<SkillItem>(
    portfolioConfig.skills[0]
  );

  return (
    <section
      id="skills"
      data-testid="section-skills"
      className="relative px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header + Live Inspector Bar */}
        <div className="mb-10 grid items-end gap-6 lg:grid-cols-12">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
          >
            <p className="font-mono-tabular text-xs tracking-[0.22em] text-violet-300 uppercase">
              03 // TECHNICAL MATRIX
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Full-stack software paired with embedded hardware depth.
            </h2>
          </motion.div>

          {/* Live Selected Skill Inspector */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <GlassCard
              data-testid="skill-inspector"
              className="p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="font-mono-tabular text-[10px] tracking-[0.2em] text-cyan-300 uppercase">
                    {selectedSkill.group}
                  </span>
                  <h3 className="font-heading text-base font-semibold text-white">
                    {selectedSkill.name}
                  </h3>
                </div>
                <span className="font-mono-tabular text-lg font-semibold text-cyan-200">
                  {selectedSkill.proficiency}%
                </span>
              </div>

              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={false}
                  animate={{ width: `${selectedSkill.proficiency}%` }}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${selectedSkill.color}, #8B5CF6)`,
                  }}
                />
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                {selectedSkill.summary}
              </p>
            </GlassCard>
          </motion.div>
        </div>

        {/* 4 Grouped Glass Cards */}
        <div className="grid gap-6 md:grid-cols-2">
          {portfolioConfig.skillGroups.map((groupName, groupIdx) => {
            const Icon = GROUP_ICONS[groupName];
            const items = grouped[groupName] ?? [];
            return (
              <motion.div
                key={groupName}
                initial={
                  reducedMotion ? false : { opacity: 0, y: 24, filter: 'blur(5px)' }
                }
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{
                  duration: 0.55,
                  delay: groupIdx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <GlassCard hoverGlow className="h-full p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-300/25 bg-cyan-400/10 text-cyan-300">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="font-heading text-base font-semibold text-white">
                          {groupName}
                        </h3>
                        <p className="font-mono-tabular text-[11px] text-slate-400">
                          {items.length} core competencies
                        </p>
                      </div>
                    </div>
                    <span className="font-mono-tabular text-[11px] text-slate-500">
                      0{groupIdx + 1}
                    </span>
                  </div>

                  {/* Glowing 3D-lift Skill Chips */}
                  <div className="space-y-3">
                    {items.map((skill) => {
                      const isSelected = selectedSkill.id === skill.id;
                      return (
                        <button
                          key={skill.id}
                          type="button"
                          onMouseEnter={() => setSelectedSkill(skill)}
                          onFocus={() => setSelectedSkill(skill)}
                          onClick={() => setSelectedSkill(skill)}
                          data-testid={`skill-chip-${skill.id}`}
                          className={`group w-full rounded-xl border p-3.5 text-left transition-all duration-200 cursor-pointer will-change-transform ${
                            isSelected
                              ? 'border-cyan-300/60 bg-cyan-400/12 shadow-[0_12px_28px_-12px_rgba(34,211,238,0.45)] -translate-y-0.5'
                              : 'border-white/10 bg-white/[0.03] hover:-translate-y-1 hover:border-violet-400/45 hover:bg-white/[0.06] hover:shadow-[0_14px_26px_-14px_rgba(139,92,246,0.5)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2.5 text-sm font-medium text-white">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{
                                  backgroundColor: skill.color,
                                  boxShadow: `0 0 10px ${skill.color}`,
                                }}
                              />
                              {skill.name}
                            </span>
                            <span className="font-mono-tabular text-xs text-cyan-200">
                              {skill.proficiency}%
                            </span>
                          </div>

                          <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full transition-[width] duration-300"
                              style={{
                                width: `${skill.proficiency}%`,
                                background: `linear-gradient(90deg, ${skill.color}, #8B5CF6)`,
                              }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
