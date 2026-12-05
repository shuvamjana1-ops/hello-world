import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Code2,
  Cpu,
  Database,
  LayoutGrid,
  Radar,
  Wrench,
} from 'lucide-react';
import {
  portfolioConfig,
  type SkillGroupName,
  type SkillItem,
} from '../../config/portfolio.config';
import {
  findProjectsBySkill,
  groupSkillsByCategory,
} from '../../utils/portfolioLogic';
import { computeSkillRadarAxes } from '../../utils/futuristicFeatures';
import { GlassCard } from '../ui/GlassCard';

interface SkillsSectionProps {
  reducedMotion: boolean;
  onOpenProject?: (projectId: string) => void;
}

const GROUP_ICONS: Record<SkillGroupName, React.ComponentType<{ className?: string }>> = {
  Frontend: Code2,
  Backend: Database,
  'Hardware & IoT': Cpu,
  'Tools & Craft': Wrench,
};

/**
 * Section 03 — Skills
 * Four grouped glass cards OR an interactive Holographic 4-Axis Radar & Constellation
 * with glowing skill nodes that inspect live proficiency and linked GitHub projects.
 */
export const SkillsSection: React.FC<SkillsSectionProps> = ({
  reducedMotion,
  onOpenProject,
}) => {
  const grouped = useMemo(
    () => groupSkillsByCategory(portfolioConfig.skills, portfolioConfig.skillGroups),
    []
  );

  const radarAxes = useMemo(
    () => computeSkillRadarAxes(portfolioConfig.skills, portfolioConfig.skillGroups),
    []
  );

  const [viewMode, setViewMode] = useState<'cards' | 'radar'>('cards');
  const [selectedSkill, setSelectedSkill] = useState<SkillItem>(
    portfolioConfig.skills[0]
  );

  const matchedProjects = useMemo(
    () => findProjectsBySkill(selectedSkill, portfolioConfig.projects).slice(0, 4),
    [selectedSkill]
  );

  // Compute radar polygon points (4 quadrants: Top, Right, Bottom, Left)
  const radarPolygonPoints = useMemo(() => {
    const cx = 200;
    const cy = 200;
    const maxR = 132;
    return radarAxes
      .map((axis, idx) => {
        const angle = -Math.PI / 2 + (idx * Math.PI) / 2;
        const r = (axis.average / 100) * maxR;
        return `${(cx + Math.cos(angle) * r).toFixed(1)},${(
          cy + Math.sin(angle) * r
        ).toFixed(1)}`;
      })
      .join(' ');
  }, [radarAxes]);

  // Compute individual skill constellation nodes along polar rings
  const constellationNodes = useMemo(() => {
    const cx = 200;
    const cy = 200;
    return portfolioConfig.skills.map((skill, idx) => {
      const groupIdx = portfolioConfig.skillGroups.indexOf(skill.group);
      const groupItems = grouped[skill.group] ?? [];
      const localIdx = groupItems.findIndex((s) => s.id === skill.id);
      const baseAngle = -Math.PI / 2 + (groupIdx * Math.PI) / 2;
      const spread = (localIdx - 1) * 0.34;
      const angle = baseAngle + spread;
      const r = 42 + ((skill.proficiency - 65) / 35) * 96;
      return {
        skill,
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        idx,
      };
    });
  }, [grouped]);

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

            {/* View Switcher: Matrix Cards vs Holographic Radar */}
            <div
              role="tablist"
              aria-label="Skills visualization mode"
              className="mt-5 inline-flex items-center gap-1 rounded-xl border border-white/12 bg-white/[0.04] p-1"
            >
              <button
                type="button"
                role="tab"
                data-testid="skills-view-cards"
                aria-selected={viewMode === 'cards'}
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-cyan-400/20 text-cyan-100 ring-1 ring-cyan-400/45'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Matrix Cards</span>
              </button>
              <button
                type="button"
                role="tab"
                data-testid="skills-view-radar"
                aria-selected={viewMode === 'radar'}
                onClick={() => setViewMode('radar')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'radar'
                    ? 'bg-violet-500/22 text-violet-100 ring-1 ring-violet-400/50'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Radar className="h-3.5 w-3.5" />
                <span>Holographic Radar</span>
              </button>
            </div>
          </motion.div>

          {/* Live Selected Skill Inspector */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <GlassCard hoverGlow data-testid="skill-inspector" className="p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <span className="font-mono-tabular text-[10px] tracking-[0.2em] text-cyan-300 uppercase">
                    {selectedSkill.group}
                  </span>
                  <h3 className="font-heading text-base font-semibold text-white">
                    {selectedSkill.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {selectedSkill.summary}
                  </p>
                </div>

                {/* Animated Radial Proficiency Arc Gauge */}
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                  <svg
                    viewBox="0 0 64 64"
                    className="h-full w-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      fill="none"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="4.5"
                    />
                    <motion.circle
                      cx="32"
                      cy="32"
                      r="26"
                      fill="none"
                      stroke={selectedSkill.color}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 26}
                      initial={false}
                      animate={{
                        strokeDashoffset:
                          2 * Math.PI * 26 * (1 - selectedSkill.proficiency / 100),
                      }}
                      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </svg>
                  <span className="absolute font-mono-tabular text-xs font-semibold text-cyan-100">
                    {selectedSkill.proficiency}%
                  </span>
                </div>
              </div>

              {matchedProjects.length > 0 && onOpenProject && (
                <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3">
                  <span className="mr-1 font-mono-tabular text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                    Shipped in:
                  </span>
                  {matchedProjects.map((project) => (
                    <button
                      key={project.id}
                      type="button"
                      data-testid={`skill-project-link-${project.id}`}
                      onClick={() => onOpenProject(project.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-cyan-400/35 bg-cyan-400/10 px-2 py-0.5 font-mono-tabular text-[11px] text-cyan-100 transition-colors hover:border-cyan-300 hover:bg-cyan-400/20 cursor-pointer"
                    >
                      <span>{project.title}</span>
                      <ArrowUpRight className="h-3 w-3 text-cyan-300" />
                    </button>
                  ))}
                </div>
              )}
            </GlassCard>
          </motion.div>
        </div>

        {viewMode === 'radar' ? (
          <GlassCard
            brackets
            data-testid="skills-radar-panel"
            className="p-6"
          >
            <div className="grid items-center gap-8 lg:grid-cols-12">
              {/* Interactive SVG Holographic Radar & Node Constellation */}
              <div className="flex items-center justify-center lg:col-span-6">
                <svg
                  viewBox="0 0 400 400"
                  className="h-auto w-full max-w-[380px]"
                  role="img"
                  aria-label="Interactive holographic skill proficiency radar"
                >
                  <defs>
                    <radialGradient id="radar-fill" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.34" />
                      <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.12" />
                    </radialGradient>
                  </defs>

                  {/* Concentric polar web */}
                  {[34, 68, 102, 136].map((r) => (
                    <circle
                      key={r}
                      cx="200"
                      cy="200"
                      r={r}
                      fill="none"
                      stroke="rgba(34,211,238,0.16)"
                      strokeWidth="1"
                      strokeDasharray={r === 136 ? undefined : '4 4'}
                    />
                  ))}
                  <line x1="200" y1="54" x2="200" y2="346" stroke="rgba(255,255,255,0.12)" />
                  <line x1="54" y1="200" x2="346" y2="200" stroke="rgba(255,255,255,0.12)" />

                  {/* Axis Labels */}
                  <text x="200" y="34" textAnchor="middle" fill="#67e8f9" fontSize="11" fontFamily="monospace">
                    FRONTEND ({radarAxes[0]?.average}%)
                  </text>
                  <text x="366" y="204" textAnchor="middle" fill="#c4b5fd" fontSize="11" fontFamily="monospace" transform="rotate(90 366 200)">
                    BACKEND ({radarAxes[1]?.average}%)
                  </text>
                  <text x="200" y="376" textAnchor="middle" fill="#67e8f9" fontSize="11" fontFamily="monospace">
                    HARDWARE &amp; IOT ({radarAxes[2]?.average}%)
                  </text>
                  <text x="34" y="204" textAnchor="middle" fill="#c4b5fd" fontSize="11" fontFamily="monospace" transform="rotate(-90 34 200)">
                    TOOLS &amp; CRAFT ({radarAxes[3]?.average}%)
                  </text>

                  {/* 4-Axis Area Polygon */}
                  <polygon
                    points={radarPolygonPoints}
                    fill="url(#radar-fill)"
                    stroke="#22D3EE"
                    strokeWidth="2"
                  />

                  {/* Interactive Skill Constellation Nodes */}
                  {constellationNodes.map(({ skill, x, y }) => {
                    const active = selectedSkill.id === skill.id;
                    return (
                      <g key={skill.id}>
                        <line
                          x1="200"
                          y1="200"
                          x2={x}
                          y2={y}
                          stroke={skill.color}
                          strokeOpacity={active ? 0.65 : 0.18}
                          strokeWidth={active ? 1.5 : 0.8}
                        />
                        <circle
                          cx={x}
                          cy={y}
                          r={active ? 10 : 6.5}
                          fill={skill.color}
                          fillOpacity={active ? 0.28 : 0.14}
                        />
                        <circle
                          cx={x}
                          cy={y}
                          r={active ? 5.5 : 4}
                          fill={skill.color}
                          stroke="#05070F"
                          strokeWidth="1.5"
                          className="cursor-pointer"
                          onMouseEnter={() => setSelectedSkill(skill)}
                          onClick={() => setSelectedSkill(skill)}
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Right: 4 Pillar Summary Cards & Clickable Skill Selector */}
              <div className="space-y-4 lg:col-span-6">
                <div className="grid grid-cols-2 gap-3">
                  {radarAxes.map((axis) => (
                    <div
                      key={axis.group}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                    >
                      <div className="font-mono-tabular text-[10px] text-cyan-300 uppercase">
                        {axis.group}
                      </div>
                      <div className="mt-1 font-display font-mono-tabular text-2xl font-bold text-white">
                        {axis.average}%
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-slate-400">
                        Peak: {axis.peakSkill}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3.5">
                  <p className="mb-2 font-mono-tabular text-[10px] tracking-[0.16em] text-slate-400 uppercase">
                    LOCK ANY CONSTELLATION NODE
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {portfolioConfig.skills.map((skill) => {
                      const active = selectedSkill.id === skill.id;
                      return (
                        <button
                          key={skill.id}
                          type="button"
                          onClick={() => setSelectedSkill(skill)}
                          onMouseEnter={() => setSelectedSkill(skill)}
                          className={`rounded-lg border px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                            active
                              ? 'border-cyan-300/70 bg-cyan-400/18 text-white'
                              : 'border-white/12 bg-white/[0.03] text-slate-300 hover:border-white/30 hover:text-white'
                          }`}
                        >
                          {skill.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>
        ) : (
          /* 4 Grouped Glass Cards */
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
        )}
      </div>
    </section>
  );
};
