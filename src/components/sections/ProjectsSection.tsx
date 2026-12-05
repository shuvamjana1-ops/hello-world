import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
  Search,
  X,
} from 'lucide-react';
import {
  portfolioConfig,
  type ProjectItem,
  type ProjectVisualKind,
} from '../../config/portfolio.config';
import { filterProjectsByCategory } from '../../utils/portfolioLogic';
import { GlassCard } from '../ui/GlassCard';
import { MagneticButton } from '../ui/MagneticButton';

interface ProjectsSectionProps {
  reducedMotion: boolean;
  externalProjectId?: string | null;
  onClearExternalProject?: () => void;
}

const CATEGORIES = ['All', 'AI & Web', 'IoT & Hardware', 'Mobile & Civic'] as const;

/**
 * Corporate-futuristic procedural vector schematic header for each authentic project.
 */
const ProjectSchematicVisual: React.FC<{
  kind: ProjectVisualKind;
  title: string;
  heightClass?: string;
}> = ({ kind, title, heightClass = 'h-40' }) => {
  const palette: Record<ProjectVisualKind, { from: string; to: string; label: string }> = {
    sentinel: { from: '#22D3EE', to: '#3B82F6', label: 'THREAT ENGINE · 13 RULES' },
    rover: { from: '#8B5CF6', to: '#22D3EE', label: 'ARDUINO UNO WIFI · FASTAPI' },
    ledger: { from: '#38BDF8', to: '#8B5CF6', label: 'HINDI VOICE PWA · WORKERS' },
    health: { from: '#22D3EE', to: '#6366F1', label: 'KOTLIN ANDROID · CARE' },
    docs: { from: '#8B5CF6', to: '#3B82F6', label: 'EN / HI DOCUMENT Q&A' },
    campus: { from: '#3B82F6', to: '#22D3EE', label: 'TYPESCRIPT · PLPGSQL' },
    civic: { from: '#22D3EE', to: '#8B5CF6', label: 'EXPRESS · SQLITE · WCAG AA' },
  };

  const config = palette[kind];

  return (
    <div
      className={`relative ${heightClass} w-full overflow-hidden rounded-xl border border-white/12 bg-[#070B18]`}
    >
      <svg
        viewBox="0 0 400 180"
        className="h-full w-full"
        role="img"
        aria-label={`${title} technical schematic preview`}
      >
        <defs>
          <linearGradient id={`grad-${kind}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={config.from} stopOpacity="0.32" />
            <stop offset="100%" stopColor={config.to} stopOpacity="0.08" />
          </linearGradient>
          <radialGradient id={`glow-${kind}`} cx="72%" cy="32%" r="60%">
            <stop offset="0%" stopColor={config.from} stopOpacity="0.34" />
            <stop offset="100%" stopColor="#05070F" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="400" height="180" fill="#060A16" />
        <rect width="400" height="180" fill={`url(#glow-${kind})`} />

        {/* Subtle architectural grid */}
        <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
          <line x1="0" y1="45" x2="400" y2="45" />
          <line x1="0" y1="90" x2="400" y2="90" />
          <line x1="0" y1="135" x2="400" y2="135" />
          <line x1="80" y1="0" x2="80" y2="180" />
          <line x1="160" y1="0" x2="160" y2="180" />
          <line x1="240" y1="0" x2="240" y2="180" />
          <line x1="320" y1="0" x2="320" y2="180" />
        </g>

        {/* Geometry motif per project kind */}
        {kind === 'sentinel' && (
          <g fill="none" stroke={config.from} strokeWidth="1.5">
            <polygon points="295,28 345,52 345,108 295,142 245,108 245,52" fill={`url(#grad-${kind})`} />
            <circle cx="295" cy="84" r="24" stroke={config.to} strokeDasharray="4 4" />
            <path d="M36 122 L110 88 L175 104 L235 66" strokeWidth="2" />
            <circle cx="110" cy="88" r="3.5" fill={config.from} />
            <circle cx="235" cy="66" r="3.5" fill={config.from} />
          </g>
        )}

        {kind === 'rover' && (
          <g fill="none" stroke={config.from} strokeWidth="1.5">
            <rect x="236" y="48" width="108" height="62" rx="10" fill={`url(#grad-${kind})`} />
            <circle cx="258" cy="118" r="12" stroke={config.to} />
            <circle cx="322" cy="118" r="12" stroke={config.to} />
            <line x1="290" y1="48" x2="290" y2="26" />
            <circle cx="290" cy="22" r="5" fill={config.to} />
            <path d="M34 110 Q95 55 150 96 T222 72" stroke={config.to} strokeWidth="1.8" />
          </g>
        )}

        {kind === 'ledger' && (
          <g fill="none" stroke={config.from} strokeWidth="1.6">
            <rect x="242" y="34" width="112" height="106" rx="10" fill={`url(#grad-${kind})`} />
            <line x1="260" y1="62" x2="334" y2="62" strokeOpacity="0.8" />
            <line x1="260" y1="84" x2="322" y2="84" strokeOpacity="0.6" />
            <line x1="260" y1="106" x2="306" y2="106" strokeOpacity="0.5" />
            <path d="M40 94 L62 94 L74 62 L88 124 L104 72 L120 112 L134 94 L214 94" stroke={config.to} strokeWidth="2" />
          </g>
        )}

        {kind === 'health' && (
          <g fill="none" stroke={config.from} strokeWidth="1.8">
            <circle cx="296" cy="86" r="44" fill={`url(#grad-${kind})`} />
            <path d="M28 92 L92 92 L112 52 L132 132 L152 72 L168 92 L236 92" />
            <line x1="296" y1="66" x2="296" y2="106" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="276" y1="86" x2="316" y2="86" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
        )}

        {kind === 'docs' && (
          <g fill="none" stroke={config.from} strokeWidth="1.5">
            <rect x="246" y="30" width="96" height="118" rx="8" fill={`url(#grad-${kind})`} />
            <line x1="264" y1="58" x2="324" y2="58" />
            <line x1="264" y1="78" x2="316" y2="78" strokeOpacity="0.7" />
            <line x1="264" y1="98" x2="320" y2="98" strokeOpacity="0.55" />
            <rect x="42" y="54" width="152" height="68" rx="10" stroke={config.to} />
            <line x1="60" y1="78" x2="174" y2="78" stroke={config.to} />
            <line x1="60" y1="98" x2="146" y2="98" strokeOpacity="0.6" />
          </g>
        )}

        {kind === 'campus' && (
          <g fill="none" stroke={config.from} strokeWidth="1.5">
            <circle cx="288" cy="86" r="38" fill={`url(#grad-${kind})`} />
            <circle cx="102" cy="64" r="14" stroke={config.to} />
            <circle cx="176" cy="116" r="14" stroke={config.to} />
            <circle cx="182" cy="54" r="10" stroke={config.from} />
            <line x1="115" y1="68" x2="250" y2="84" />
            <line x1="190" y1="112" x2="252" y2="94" />
            <line x1="192" y1="56" x2="256" y2="76" />
          </g>
        )}

        {kind === 'civic' && (
          <g fill="none" stroke={config.from} strokeWidth="1.5">
            <rect x="234" y="38" width="122" height="98" rx="10" fill={`url(#grad-${kind})`} />
            <circle cx="295" cy="82" r="20" stroke={config.to} />
            <circle cx="295" cy="82" r="6" fill={config.from} />
            <path d="M40 124 L98 76 L154 96 L218 52" strokeWidth="2" />
            <circle cx="98" cy="76" r="4" fill={config.to} />
            <circle cx="154" cy="96" r="4" fill={config.from} />
          </g>
        )}
      </svg>

      <div className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between">
        <span className="rounded-md border border-white/15 bg-[#05070F]/80 px-2 py-0.5 font-mono-tabular text-[10px] tracking-[0.14em] text-cyan-200">
          {config.label}
        </span>
      </div>
    </div>
  );
};

interface TiltProjectCardProps {
  project: ProjectItem;
  reducedMotion: boolean;
  onOpen: (project: ProjectItem) => void;
}

const TiltProjectCard: React.FC<TiltProjectCardProps> = ({
  project,
  reducedMotion,
  onOpen,
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 9,
      ry: (px - 0.5) * 10,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <motion.div
      layoutId={reducedMotion ? undefined : `project-card-${project.id}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        reducedMotion
          ? undefined
          : {
              transform: `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
              transition: tilt.active
                ? 'transform 90ms ease-out'
                : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
            }
      }
      className="h-full will-change-transform"
    >
      <GlassCard
        data-testid={`project-card-${project.id}`}
        className="group relative flex h-full flex-col overflow-hidden p-5"
      >
        {/* Specular glare overlay following cursor */}
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
            style={{
              opacity: tilt.active ? 1 : 0,
              background: `radial-gradient(320px circle at ${tilt.gx}% ${tilt.gy}%, rgba(34, 211, 238, 0.16), transparent 65%)`,
            }}
          />
        )}

        <ProjectSchematicVisual kind={project.visualKind} title={project.title} />

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="font-mono-tabular text-[11px] tracking-[0.14em] text-cyan-300 uppercase">
            {project.category}
          </span>
          <span className="font-mono-tabular text-[11px] text-slate-400">
            {project.year}
          </span>
        </div>

        <h3 className="mt-2 font-heading text-xl font-bold text-white transition-colors group-hover:text-cyan-200">
          {project.title}
        </h3>

        <p className="mt-1.5 text-xs font-medium text-violet-200/95">
          {project.impact}
        </p>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-300">
          {project.description}
        </p>

        {/* Tech Tags */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.techStack.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono-tabular text-[11px] text-slate-200"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
          <button
            type="button"
            data-testid={`open-project-${project.id}`}
            onClick={() => onOpen(project)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-400/20 hover:text-white cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Inspect Details</span>
          </button>

          <div className="flex items-center gap-2">
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-[#05070F] transition-opacity hover:opacity-90"
              >
                <span>Live Demo</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} GitHub repository`}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1.5 text-xs text-slate-200 transition-colors hover:border-cyan-300/50 hover:text-white"
            >
              <Github className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
};

/**
 * Section 04 — Projects
 * 3D glare-tilting glass cards with category filter and shared-element modal detail view.
 */
export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  reducedMotion,
  externalProjectId = null,
  onClearExternalProject,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    if (!externalProjectId) return;
    const found = portfolioConfig.projects.find((p) => p.id === externalProjectId);
    if (found) {
      setActiveCategory('All');
      setSearchQuery('');
      setSelectedProject(found);
    }
    onClearExternalProject?.();
  }, [externalProjectId, onClearExternalProject]);

  const filteredProjects = useMemo(() => {
    const byCat = filterProjectsByCategory(portfolioConfig.projects, activeCategory);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return byCat;
    return byCat.filter((project) => {
      const text = `${project.title} ${project.impact} ${project.description} ${project.techStack.join(' ')}`.toLowerCase();
      return text.includes(q);
    });
  }, [activeCategory, searchQuery]);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  return (
    <section
      id="projects"
      data-testid="section-projects"
      className="relative px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header & Category Filter + Live Search */}
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
          >
            <p className="font-mono-tabular text-xs tracking-[0.22em] text-cyan-300 uppercase">
              04 // SHIPPED WORK · GITHUB
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Production builds & open-source engineering.
            </h2>
          </motion.div>

          <div className="flex flex-col gap-3 sm:items-end">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                data-testid="project-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by stack (Arduino, Python, Kotlin)..."
                aria-label="Filter projects by keyword or tech stack"
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-400 focus:border-cyan-400/60 focus:bg-white/[0.07] focus:outline-none"
              />
            </div>

            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap gap-2"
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
                    className={`rounded-xl border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-100'
                        : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Project Cards Grid */}
        {filteredProjects.length === 0 ? (
          <GlassCard className="p-10 text-center">
            <p className="text-sm text-slate-300">
              No projects matched &ldquo;{searchQuery}&rdquo; in {activeCategory}.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
              className="mt-4 rounded-xl border border-cyan-400/50 bg-cyan-400/15 px-4 py-2 text-xs font-medium text-cyan-100 hover:bg-cyan-400/25 cursor-pointer"
            >
              Reset Filters
            </button>
          </GlassCard>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <TiltProjectCard
                key={project.id}
                project={project}
                reducedMotion={reducedMotion}
                onOpen={setSelectedProject}
              />
            ))}
          </div>
        )}
      </div>

      {/* Wide, Zero-Scroll Shared-Element Glass Modal (portaled above Navbar/HUD/Dock) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedProject && (
          <motion.div
            data-testid="project-detail-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#05070F]/82 p-4 backdrop-blur-md sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <motion.div
              layoutId={
                reducedMotion ? undefined : `project-card-${selectedProject.id}`
              }
              transition={{ type: 'spring', stiffness: 320, damping: 30, mass: 0.85 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl"
            >
              <GlassCard
                brackets
                data-testid="project-detail-card"
                className="max-h-[92vh] overflow-y-auto p-5 sm:p-6 lg:overflow-visible"
              >
                {/* Compact Header Bar */}
                <div className="mb-4 flex items-center justify-between gap-4 border-b border-white/10 pb-3.5">
                  <div className="min-w-0">
                    <span className="font-mono-tabular text-[11px] tracking-[0.2em] text-cyan-300 uppercase">
                      {selectedProject.category} · {selectedProject.year}
                    </span>
                    <h3
                      id="project-modal-title"
                      className="mt-0.5 font-display text-xl font-bold text-white sm:text-2xl"
                    >
                      {selectedProject.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    data-testid="close-project-modal"
                    onClick={() => setSelectedProject(null)}
                    aria-label="Close project details"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-slate-200 transition-colors hover:border-cyan-300/50 hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Wide 2-Column Landscape Details Grid (Fits 100% Without Scrolling) */}
                <div className="grid items-stretch gap-5 lg:grid-cols-12">
                  {/* Left Column: Visual Schematic + Tech Stack + Primary Links */}
                  <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                    <div className="space-y-4">
                      <ProjectSchematicVisual
                        kind={selectedProject.visualKind}
                        title={selectedProject.title}
                        heightClass="h-44 sm:h-48"
                      />

                      <div>
                        <h4 className="font-mono-tabular text-[10px] tracking-[0.2em] text-slate-400 uppercase">
                          Architecture & Stack
                        </h4>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {selectedProject.techStack.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-lg border border-cyan-300/25 bg-cyan-400/10 px-2.5 py-1 font-mono-tabular text-[11px] text-cyan-100"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-3.5">
                      {selectedProject.liveDemoUrl && (
                        <MagneticButton
                          variant="primary"
                          href={selectedProject.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 text-xs"
                        >
                          <span>Open Live Demo</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </MagneticButton>
                      )}

                      <MagneticButton
                        variant="glass"
                        href={selectedProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 text-xs"
                      >
                        <Github className="h-3.5 w-3.5 text-cyan-300" />
                        <span>View GitHub Source</span>
                      </MagneticButton>
                    </div>
                  </div>

                  {/* Right Column: Impact + Overview + Key Engineering Highlights */}
                  <div className="flex flex-col justify-between gap-4 lg:col-span-7">
                    <div>
                      <p className="text-sm font-semibold text-violet-200">
                        {selectedProject.impact}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-slate-200">
                        {selectedProject.description}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <h4 className="font-mono-tabular text-[11px] tracking-[0.2em] text-cyan-300/90 uppercase">
                        Key Engineering Highlights
                      </h4>
                      <ul className="mt-2.5 space-y-2">
                        {selectedProject.highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-200 sm:text-[13px]"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          </motion.div>
        )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};
