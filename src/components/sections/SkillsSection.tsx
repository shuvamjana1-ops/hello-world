import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { portfolioConfig } from '../../config/portfolio.config';
import { SkillsSphereCanvas } from '../three/SkillsSphereCanvas';

interface SkillsSectionProps {
  isSoftwareGl: boolean;
  prefersReducedMotion: boolean;
}

export const SkillsSection: React.FC<SkillsSectionProps> = ({
  isSoftwareGl,
  prefersReducedMotion,
}) => {
  const [selectedId, setSelectedId] = useState(portfolioConfig.skills[0].id);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const activeSkill =
    portfolioConfig.skills.find((s) => s.id === (hoveredId ?? selectedId)) ||
    portfolioConfig.skills[0];

  const selectedSkill =
    portfolioConfig.skills.find((s) => s.id === selectedId) ||
    portfolioConfig.skills[0];

  const inspectedSkill = hoveredId ? activeSkill : selectedSkill;

  return (
    <section
      id="skills"
      className="relative z-10 py-24 px-6 mx-auto max-w-6xl"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5 }}
        className="space-y-10"
      >
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-[0.2em] text-purple-400 uppercase">
            02. Capabilities
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
            Interactive Skills Matrix
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive 3D Rotating Sphere */}
          <div className="lg:col-span-7">
            <SkillsSphereCanvas
              skills={portfolioConfig.skills}
              selectedSkillId={selectedId}
              hoveredSkillId={hoveredId}
              onSelectSkill={setSelectedId}
              onHoverSkill={setHoveredId}
              isSoftwareGl={isSoftwareGl}
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>

          {/* Proficiency Inspector & Accessible Selector */}
          <div className="lg:col-span-5 space-y-5">
            <div
              className="hud-glass hud-brackets rounded-2xl p-6 space-y-4"
              aria-live="polite"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-cyan-300">
                    {inspectedSkill.category}
                  </p>
                  <h3 className="font-display text-xl font-bold text-white mt-0.5">
                    {inspectedSkill.name}
                  </h3>
                </div>
                <span className="font-display font-mono-tabular text-2xl font-bold text-cyan-300">
                  {inspectedSkill.proficiency}%
                </span>
              </div>

              {/* Proficiency Meter */}
              <div className="h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${inspectedSkill.proficiency}%`,
                    background: `linear-gradient(90deg, ${portfolioConfig.theme.cyan}, ${inspectedSkill.color})`,
                  }}
                />
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                {inspectedSkill.summary}
              </p>
            </div>

            {/* Accessible Keyboard & Touch Skill Selector Grid */}
            <div className="hud-glass rounded-2xl p-5 space-y-3">
              <p className="text-xs font-medium text-slate-400">
                Select a skill node to inspect proficiency
              </p>
              <div className="grid grid-cols-2 gap-2">
                {portfolioConfig.skills.map((skill) => {
                  const isSelected = skill.id === selectedId;
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => setSelectedId(skill.id)}
                      onMouseEnter={() => setHoveredId(skill.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      aria-pressed={isSelected}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-all cursor-pointer ${
                        isSelected
                          ? 'border-cyan-400 bg-cyan-500/15 text-white shadow-[0_0_16px_rgba(6,182,212,0.2)]'
                          : 'border-slate-800 bg-[#070d20]/70 text-slate-300 hover:border-purple-400/50 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{skill.name}</span>
                      <span className="font-mono-tabular text-[11px] text-cyan-300 shrink-0">
                        {skill.proficiency}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
