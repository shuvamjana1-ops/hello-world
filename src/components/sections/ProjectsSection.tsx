import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Cpu,
  ExternalLink,
  FileText,
  FolderGit2,
  HeartPulse,
  Info,
  Map,
  Mic,
  Network,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  portfolioConfig,
  type ProjectItem,
  type ProjectVisualKind,
} from '../../config/portfolio.config';
import { filterProjectsByCategory } from '../../utils/portfolioLogic';
import { MagneticButton } from '../ui/MagneticButton';

interface ProjectsSectionProps {
  prefersReducedMotion: boolean;
}

const CATEGORIES = ['All', 'AI & Web', 'IoT & Hardware', 'Mobile & Civic'];

const ProjectVisualBanner: React.FC<{
  kind: ProjectVisualKind;
  title: string;
}> = ({ kind, title }) => {
  const configs: Record<
    ProjectVisualKind,
    { gradient: string; accent: string; Icon: React.FC<{ className?: string }>; label: string }
  > = {
    sentinel: {
      gradient: 'from-[#06182c] via-[#09122e] to-[#1a0f2e]',
      accent: 'text-cyan-300',
      Icon: ShieldCheck,
      label: 'Threat Intelligence · 13-Rule URL Engine',
    },
    rover: {
      gradient: 'from-[#08192b] via-[#0c1532] to-[#231130]',
      accent: 'text-cyan-300',
      Icon: Cpu,
      label: 'Arduino Uno WiFi · FastAPI Telemetry',
    },
    health: {
      gradient: 'from-[#071a26] via-[#0b1330] to-[#24102b]',
      accent: 'text-fuchsia-300',
      Icon: HeartPulse,
      label: 'Android Care Companion · Medicine Reminders',
    },
    docs: {
      gradient: 'from-[#09162e] via-[#111336] to-[#1e1032]',
      accent: 'text-purple-300',
      Icon: FileText,
      label: 'English & Hindi Contract Explainer',
    },
    ledger: {
      gradient: 'from-[#0a1728] via-[#101432] to-[#25112c]',
      accent: 'text-cyan-300',
      Icon: Mic,
      label: 'Hindi Voice Udhaar Khata PWA',
    },
    campus: {
      gradient: 'from-[#07182c] via-[#0d1433] to-[#1c1134]',
      accent: 'text-purple-300',
      Icon: Network,
      label: 'Campus Student Communication Network',
    },
    civic: {
      gradient: 'from-[#061b26] via-[#0b1630] to-[#171232]',
      accent: 'text-cyan-300',
      Icon: Map,
      label: 'Civic Waste Reporting & SQLite Dispatch',
    },
  };

  const { gradient, accent, Icon, label } = configs[kind];

  return (
    <div
      className={`relative h-full w-full bg-gradient-to-br ${gradient} p-6 flex flex-col justify-between overflow-hidden`}
    >
      {/* Architectural Grid Lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 260"
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
      >
        <defs>
          <pattern id={`grid-${kind}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(34,211,238,0.35)" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="400" height="260" fill={`url(#grid-${kind})`} />
        <circle cx="310" cy="68" r="64" fill="none" stroke="rgba(168,85,247,0.35)" strokeWidth="1" />
        <circle cx="310" cy="68" r="38" fill="none" stroke="rgba(6,182,212,0.4)" strokeWidth="1" strokeDasharray="4 4" />
      </svg>

      <div className="relative z-10 flex items-center justify-between">
        <div className="w-11 h-11 rounded-xl border border-cyan-400/35 bg-[#040714]/75 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.2)]">
          <Icon className={`w-5 h-5 ${accent}`} />
        </div>
        <span className="font-mono-tabular text-[11px] text-slate-300/80">
          github.com/shuvamjana1-ops
        </span>
      </div>

      <div className="relative z-10 space-y-1">
        <div className="font-display text-base font-bold text-white tracking-wide leading-snug">
          {title}
        </div>
        <div className="text-xs text-cyan-200/85 truncate">{label}</div>
      </div>
    </div>
  );
};

const ProjectTiltCard: React.FC<{
  project: ProjectItem;
  prefersReducedMotion: boolean;
  onOpenPreview: (project: ProjectItem) => void;
}> = ({ project, prefersReducedMotion, onOpenPreview }) => {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 8).toFixed(2)),
      rotateY: Number((x * 8).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: prefersReducedMotion
          ? undefined
          : `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className="group hud-glass hud-brackets rounded-2xl overflow-hidden flex flex-col hover:border-cyan-400/50 hover:shadow-[0_16px_44px_-12px_rgba(6,182,212,0.28)] transition-shadow duration-200"
    >
      {/* 16:10 Domain Visual Header */}
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-cyan-500/15">
        <ProjectVisualBanner kind={project.visualKind} title={project.title} />
      </div>

      {/* Card Body */}
      <div className="flex-1 p-6 flex flex-col justify-between gap-5">
        <div className="space-y-3">
          {/* Unboxed Metadata */}
          <div className="flex items-center gap-2 text-xs text-cyan-300">
            <span>{project.category}</span>
            <span aria-hidden="true" className="text-slate-500">
              ·
            </span>
            <span className="font-mono-tabular text-slate-400">{project.year}</span>
          </div>

          <h3 className="font-display text-xl font-bold text-white group-hover:text-cyan-200 transition-colors">
            {project.title}
          </h3>

          <p className="text-sm text-slate-300 leading-relaxed">
            {project.description}
          </p>

          {/* Unboxed Tech Stack Tags */}
          <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-purple-300">
            {project.techStack.map((tech, idx) => (
              <React.Fragment key={tech}>
                <span>{tech}</span>
                {idx < project.techStack.length - 1 && (
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5 pt-3 border-t border-slate-700/60">
          {project.liveDemoUrl ? (
            <MagneticButton
              variant="primary"
              size="sm"
              href={project.liveDemoUrl}
              external
              prefersReducedMotion={prefersReducedMotion}
              className="flex-1"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Live Demo</span>
            </MagneticButton>
          ) : (
            <MagneticButton
              variant="secondary"
              size="sm"
              onClick={() => onOpenPreview(project)}
              prefersReducedMotion={prefersReducedMotion}
              className="flex-1"
            >
              <Info className="w-3.5 h-3.5 text-cyan-300" />
              <span>Details</span>
            </MagneticButton>
          )}

          {project.liveDemoUrl && (
            <button
              type="button"
              onClick={() => onOpenPreview(project)}
              aria-label={`Inspect details for ${project.title}`}
              className="inline-flex items-center justify-center rounded-xl border border-slate-700/80 bg-[#070d20]/85 p-2.5 text-slate-300 hover:border-cyan-400/60 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          )}

          <MagneticButton
            variant="subtle"
            size="sm"
            href={project.githubUrl}
            external
            ariaLabel={`View ${project.title} on GitHub`}
            prefersReducedMotion={prefersReducedMotion}
          >
            <FolderGit2 className="w-3.5 h-3.5 text-slate-300" />
            <span>GitHub</span>
          </MagneticButton>
        </div>
      </div>
    </div>
  );
};

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  prefersReducedMotion,
}) => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [previewProject, setPreviewProject] = useState<ProjectItem | null>(null);

  const visibleProjects = filterProjectsByCategory(
    portfolioConfig.projects,
    activeCategory
  );

  return (
    <section
      id="projects"
      className="relative z-10 py-24 px-6 mx-auto max-w-6xl"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.5 }}
        className="space-y-10"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] text-fuchsia-400 uppercase">
              03. GitHub Repositories
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
              Projects from GitHub
            </h2>
          </div>

          {/* Interactive Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#080e22]/90 border border-slate-700/70 self-start sm:self-auto"
          >
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-cyan-300 text-[#050814] font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Tilt Project Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProjects.map((project) => (
            <ProjectTiltCard
              key={project.id}
              project={project}
              prefersReducedMotion={prefersReducedMotion}
              onOpenPreview={setPreviewProject}
            />
          ))}
        </div>
      </motion.div>

      {/* Accessible Repository Details Modal */}
      {previewProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setPreviewProject(null)}
        >
          <div
            className="hud-glass hud-brackets max-w-2xl w-full rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-cyan-500/20">
              <div>
                <p className="text-xs text-cyan-300">
                  {previewProject.category} · {previewProject.year}
                </p>
                <h3
                  id="project-modal-title"
                  className="font-display text-xl font-bold text-white"
                >
                  {previewProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProject(null)}
                aria-label="Close project preview"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:border-cyan-400 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="aspect-[16/9] w-full overflow-hidden rounded-xl border border-cyan-500/20">
                <ProjectVisualBanner
                  kind={previewProject.visualKind}
                  title={previewProject.title}
                />
              </div>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {previewProject.description}
              </p>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold tracking-wider uppercase text-purple-300">
                  Repository Scope
                </h4>
                <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
                  {previewProject.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-cyan-500/15">
                <div className="text-xs text-cyan-300">
                  {previewProject.techStack.join(' · ')}
                </div>
                <div className="flex items-center gap-3">
                  {previewProject.liveDemoUrl && (
                    <MagneticButton
                      variant="primary"
                      size="sm"
                      href={previewProject.liveDemoUrl}
                      external
                      prefersReducedMotion={prefersReducedMotion}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open Live App</span>
                    </MagneticButton>
                  )}
                  <MagneticButton
                    variant="secondary"
                    size="sm"
                    href={previewProject.githubUrl}
                    external
                    prefersReducedMotion={prefersReducedMotion}
                  >
                    <FolderGit2 className="w-3.5 h-3.5" />
                    <span>View on GitHub</span>
                  </MagneticButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
