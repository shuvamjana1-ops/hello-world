import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  GitCompare,
  Github,
  Layers,
  Network,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  portfolioConfig,
  type ProjectItem,
  type ProjectVisualKind,
} from '../../config/portfolio.config';
import { filterProjectsByCategory } from '../../utils/portfolioLogic';
import { compareProjects } from '../../utils/futuristicFeatures';
import { GlassCard } from '../ui/GlassCard';
import { MagneticButton } from '../ui/MagneticButton';

interface ProjectsSectionProps {
  reducedMotion: boolean;
  externalProjectId?: string | null;
  onClearExternalProject?: () => void;
  onAskAiAboutProject?: (project: ProjectItem) => void;
  onOpenTechLab?: (tab?: 'rover' | 'sentinel') => void;
  onCompareOpened?: () => void;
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

const DATAFLOW_NODES: Record<ProjectVisualKind, [string, string, string]> = {
  sentinel: ['13-Rule URL Engine', 'TF-IDF + LogReg', 'SQLite · CF Workers'],
  rover: ['Arduino Uno WiFi', 'FastAPI WebSocket', 'Mission Control UI'],
  ledger: ['Hindi Voice Input', 'PWA Ledger Engine', 'Cloudflare Workers'],
  health: ['Kotlin Android App', 'Med Schedule Sync', 'Caregiver Companion'],
  docs: ['EN/HI Doc Parser', 'Grounded Q&A Core', 'React 19 · Vercel'],
  campus: ['Student Channels', 'PLpgSQL Engine', 'TypeScript Client'],
  civic: ['Canvas Compressor', 'Express REST API', 'SQLite Dispatch DB'],
};

const ProjectDataflowBlueprint: React.FC<{ project: ProjectItem }> = ({ project }) => {
  const [n1, n2, n3] = DATAFLOW_NODES[project.visualKind];
  return (
    <div
      data-testid="project-dataflow-blueprint"
      className="relative h-44 w-full overflow-hidden rounded-xl border border-cyan-400/25 bg-[#050916] sm:h-48"
    >
      <svg
        viewBox="0 0 420 180"
        className="h-full w-full"
        role="img"
        aria-label={`${project.title} live dataflow architecture`}
      >
        <defs>
          <linearGradient id="flow-line" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="50%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
        <rect width="420" height="180" fill="#050916" />
        {/* Bus lines */}
        <line x1="115" y1="90" x2="160" y2="90" stroke="url(#flow-line)" strokeWidth="2" strokeDasharray="5 4" />
        <line x1="260" y1="90" x2="305" y2="90" stroke="url(#flow-line)" strokeWidth="2" strokeDasharray="5 4" />
        {/* Animated signal pulse dots */}
        <circle r="3.5" fill="#22D3EE">
          <animateMotion dur="2s" repeatCount="indefinite" path="M115,90 L160,90" />
        </circle>
        <circle r="3.5" fill="#8B5CF6">
          <animateMotion dur="2s" repeatCount="indefinite" path="M260,90 L305,90" />
        </circle>
        {[
          { x: 14, label: 'INGEST', text: n1, stroke: '#22D3EE' },
          { x: 160, label: 'PROCESS', text: n2, stroke: '#3B82F6' },
          { x: 306, label: 'DEPLOY', text: n3, stroke: '#8B5CF6' },
        ].map((box) => (
          <g key={box.label}>
            <rect
              x={box.x}
              y="56"
              width="100"
              height="68"
              rx="10"
              fill="rgba(14,24,48,0.88)"
              stroke={box.stroke}
              strokeWidth="1.3"
            />
            <text
              x={box.x + 50}
              y="76"
              textAnchor="middle"
              fill={box.stroke}
              fontSize="8.5"
              fontFamily="monospace"
            >
              {box.label}
            </text>
            <text
              x={box.x + 50}
              y="98"
              textAnchor="middle"
              fill="#f1f5f9"
              fontSize="9"
              fontFamily="sans-serif"
            >
              {box.text.length > 17 ? `${box.text.slice(0, 16)}…` : box.text}
            </text>
          </g>
        ))}
      </svg>
      <div className="pointer-events-none absolute right-3 bottom-2 left-3 flex items-center justify-between font-mono-tabular text-[10px] text-cyan-200/90">
        <span>LIVE SIGNAL PIPELINE</span>
        <span>{project.techStack.slice(0, 2).join(' · ')}</span>
      </div>
    </div>
  );
};

interface TiltProjectCardProps {
  project: ProjectItem;
  reducedMotion: boolean;
  isCompared: boolean;
  onToggleCompare: (projectId: string) => void;
  onOpen: (project: ProjectItem) => void;
}

const TiltProjectCard: React.FC<TiltProjectCardProps> = ({
  project,
  reducedMotion,
  isCompared,
  onToggleCompare,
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
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid={`open-project-${project.id}`}
              onClick={() => onOpen(project)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-400/20 hover:text-white cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Inspect Details</span>
            </button>
            <button
              type="button"
              data-testid={`compare-project-${project.id}`}
              aria-pressed={isCompared}
              onClick={() => onToggleCompare(project.id)}
              title="Select to compare architecture side-by-side"
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                isCompared
                  ? 'border-violet-300/70 bg-violet-500/25 text-violet-100'
                  : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-violet-400/50 hover:text-white'
              }`}
            >
              <GitCompare className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only">Compare</span>
            </button>
          </div>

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
  onAskAiAboutProject,
  onOpenTechLab,
  onCompareOpened,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [modalVisualTab, setModalVisualTab] = useState<'schematic' | 'blueprint'>('schematic');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const toggleCompareProject = (projectId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(projectId)) {
        return prev.filter((id) => id !== projectId);
      }
      if (prev.length >= 2) {
        return [prev[1], projectId];
      }
      return [...prev, projectId];
    });
  };

  const comparedPair = useMemo(() => {
    if (compareIds.length !== 2) return null;
    const pA = portfolioConfig.projects.find((p) => p.id === compareIds[0]);
    const pB = portfolioConfig.projects.find((p) => p.id === compareIds[1]);
    if (!pA || !pB) return null;
    return compareProjects(pA, pB);
  }, [compareIds]);

  useEffect(() => {
    if (!externalProjectId) return;
    const found = portfolioConfig.projects.find((p) => p.id === externalProjectId);
    if (found) {
      setActiveCategory('All');
      setSearchQuery('');
      setModalVisualTab('schematic');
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

  const modalPool = filteredProjects.length > 0 ? filteredProjects : portfolioConfig.projects;

  const stepSelectedProject = (delta: number) => {
    if (!selectedProject || modalPool.length <= 1) return;
    const currentIdx = modalPool.findIndex((p) => p.id === selectedProject.id);
    const baseIdx = currentIdx >= 0 ? currentIdx : 0;
    const nextIdx = (baseIdx + delta + modalPool.length) % modalPool.length;
    setSelectedProject(modalPool[nextIdx]);
  };

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      } else if (e.key === 'ArrowRight') {
        const pool = filteredProjects.length > 0 ? filteredProjects : portfolioConfig.projects;
        if (pool.length > 1) {
          const idx = pool.findIndex((p) => p.id === selectedProject.id);
          const next = pool[(Math.max(0, idx) + 1) % pool.length];
          setSelectedProject(next);
        }
      } else if (e.key === 'ArrowLeft') {
        const pool = filteredProjects.length > 0 ? filteredProjects : portfolioConfig.projects;
        if (pool.length > 1) {
          const idx = pool.findIndex((p) => p.id === selectedProject.id);
          const prev = pool[(Math.max(0, idx) - 1 + pool.length) % pool.length];
          setSelectedProject(prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject, filteredProjects]);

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
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
              <div className="relative flex-1 sm:w-64 sm:flex-none">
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
              {onOpenTechLab && (
                <button
                  type="button"
                  data-testid="projects-open-lab-btn"
                  onClick={() => onOpenTechLab('rover')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/45 bg-cyan-400/12 px-3 py-2 text-xs font-medium text-cyan-100 whitespace-nowrap transition-colors hover:bg-cyan-400/22 cursor-pointer"
                >
                  <Cpu className="h-3.5 w-3.5 text-cyan-300" />
                  <span>Live Tech Lab</span>
                </button>
              )}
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
                isCompared={compareIds.includes(project.id)}
                onToggleCompare={toggleCompareProject}
                onOpen={(p) => {
                  setModalVisualTab('schematic');
                  setSelectedProject(p);
                }}
              />
            ))}
          </div>
        )}

        {/* Inline Compare Selection Tray */}
        {compareIds.length > 0 && (
          <div
            data-testid="project-compare-tray"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-400/40 bg-[#080d1e]/92 px-4 py-3"
          >
            <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-xs text-slate-200">
              <GitCompare className="h-4 w-4 text-violet-300" />
              <span>Architecture Compare ({compareIds.length}/2):</span>
              {compareIds.map((id) => {
                const proj = portfolioConfig.projects.find((p) => p.id === id);
                return (
                  <span
                    key={id}
                    className="rounded-md border border-cyan-400/35 bg-cyan-400/12 px-2 py-0.5 text-[11px] text-cyan-100"
                  >
                    {proj?.title}
                  </span>
                );
              })}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="launch-compare-matrix-btn"
                disabled={compareIds.length !== 2}
                onClick={() => {
                  setCompareModalOpen(true);
                  onCompareOpened?.();
                }}
                className="rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#8B5CF6] px-3.5 py-1.5 text-xs font-semibold text-[#05070F] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                Compare Side-by-Side
              </button>
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="rounded-xl border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                Clear
              </button>
            </div>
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

                  <div className="flex items-center gap-2">
                    {modalPool.length > 1 && (
                      <div className="mr-1 flex items-center gap-1.5">
                        <button
                          type="button"
                          data-testid="project-modal-prev"
                          onClick={() => stepSelectedProject(-1)}
                          aria-label="Previous project"
                          title="Previous project (←)"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-slate-200 transition-colors hover:border-cyan-300/50 hover:text-white cursor-pointer"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          data-testid="project-modal-next"
                          onClick={() => stepSelectedProject(1)}
                          aria-label="Next project"
                          title="Next project (→)"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-slate-200 transition-colors hover:border-cyan-300/50 hover:text-white cursor-pointer"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}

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
                </div>

                {/* Wide 2-Column Landscape Details Grid (Fits 100% Without Scrolling) */}
                <div className="grid items-stretch gap-5 lg:grid-cols-12">
                  {/* Left Column: Visual Schematic / Live Dataflow Blueprint + Tech Stack + Primary Links */}
                  <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                    <div className="space-y-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          data-testid="modal-tab-schematic"
                          onClick={() => setModalVisualTab('schematic')}
                          className={`rounded-lg border px-2.5 py-1 font-mono-tabular text-[10px] uppercase transition-colors cursor-pointer ${
                            modalVisualTab === 'schematic'
                              ? 'border-cyan-400/55 bg-cyan-400/15 text-cyan-100'
                              : 'border-white/12 bg-white/[0.03] text-slate-400 hover:text-white'
                          }`}
                        >
                          Schematic
                        </button>
                        <button
                          type="button"
                          data-testid="modal-tab-blueprint"
                          onClick={() => setModalVisualTab('blueprint')}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono-tabular text-[10px] uppercase transition-colors cursor-pointer ${
                            modalVisualTab === 'blueprint'
                              ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                              : 'border-white/12 bg-white/[0.03] text-slate-400 hover:text-white'
                          }`}
                        >
                          <Network className="h-3 w-3" />
                          <span>Dataflow Blueprint</span>
                        </button>
                      </div>

                      {modalVisualTab === 'blueprint' ? (
                        <ProjectDataflowBlueprint project={selectedProject} />
                      ) : (
                        <ProjectSchematicVisual
                          kind={selectedProject.visualKind}
                          title={selectedProject.title}
                          heightClass="h-44 sm:h-48"
                        />
                      )}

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

                    <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3.5">
                      {selectedProject.liveDemoUrl && (
                        <MagneticButton
                          variant="primary"
                          href={selectedProject.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 text-xs"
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
                        className="px-3.5 py-2 text-xs"
                      >
                        <Github className="h-3.5 w-3.5 text-cyan-300" />
                        <span>GitHub Source</span>
                      </MagneticButton>

                      {onAskAiAboutProject && (
                        <button
                          type="button"
                          data-testid="project-ask-ai-btn"
                          onClick={() => {
                            const proj = selectedProject;
                            setSelectedProject(null);
                            onAskAiAboutProject(proj);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/45 bg-violet-500/15 px-3.5 py-2 text-xs font-medium text-violet-100 transition-colors hover:border-violet-300/75 hover:bg-violet-500/25 cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                          <span>Ask AI About Build</span>
                        </button>
                      )}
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

      {/* Side-by-Side Architecture Comparator Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {compareModalOpen && comparedPair && (
              <motion.div
                data-testid="project-compare-modal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setCompareModalOpen(false)}
                className="fixed inset-0 z-[94] flex items-center justify-center bg-[#05070F]/84 p-4 backdrop-blur-md sm:p-6"
                role="dialog"
                aria-modal="true"
                aria-label="Project Architecture Comparator"
              >
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-5xl"
                >
                  <GlassCard brackets className="max-h-[88vh] overflow-y-auto p-5 sm:p-6">
                    <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                      <div>
                        <p className="font-mono-tabular text-[10px] tracking-[0.2em] text-violet-300 uppercase">
                          ARCHITECTURE MATRIX · STACK SYNERGY {comparedPair.synergyScore}%
                        </p>
                        <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                          {comparedPair.projectA.title} vs {comparedPair.projectB.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        data-testid="close-compare-modal-btn"
                        onClick={() => setCompareModalOpen(false)}
                        aria-label="Close comparison matrix"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-slate-200 hover:border-cyan-300/50 hover:text-white cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Shared Stack Strip */}
                    <div className="mb-4 rounded-xl border border-cyan-400/30 bg-cyan-400/8 p-3.5">
                      <span className="font-mono-tabular text-[10px] tracking-[0.16em] text-cyan-200 uppercase">
                        Shared Technologies ({comparedPair.sharedStack.length})
                      </span>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {comparedPair.sharedStack.length > 0 ? (
                          comparedPair.sharedStack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-cyan-300/40 bg-cyan-400/15 px-2.5 py-0.5 font-mono-tabular text-[11px] text-cyan-100"
                            >
                              {tech}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-300">
                            Distinct domain stacks — bridging complementary engineering layers.
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Two-Column Breakdown */}
                    <div className="grid gap-4 md:grid-cols-2">
                      {[
                        {
                          proj: comparedPair.projectA,
                          unique: comparedPair.uniqueToA,
                        },
                        {
                          proj: comparedPair.projectB,
                          unique: comparedPair.uniqueToB,
                        },
                      ].map(({ proj, unique }) => (
                        <div
                          key={proj.id}
                          className="rounded-xl border border-white/12 bg-white/[0.03] p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-heading text-base font-bold text-white">
                              {proj.title}
                            </h4>
                            <span className="font-mono-tabular text-[10px] text-cyan-300 uppercase">
                              {proj.liveDemoUrl ? 'Live Deployed' : 'Open Source'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-medium text-violet-200">
                            {proj.impact}
                          </p>
                          <div className="mt-3">
                            <span className="font-mono-tabular text-[10px] text-slate-400 uppercase">
                              Distinctive Stack
                            </span>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {unique.map((t) => (
                                <span
                                  key={t}
                                  className="rounded-md border border-white/12 bg-white/[0.04] px-2 py-0.5 font-mono-tabular text-[11px] text-slate-200"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                          <ul className="mt-3 space-y-1.5 border-t border-white/10 pt-3">
                            {proj.highlights.map((h) => (
                              <li
                                key={h}
                                className="flex items-start gap-2 text-xs text-slate-300"
                              >
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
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
