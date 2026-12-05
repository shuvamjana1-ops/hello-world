import type {
  ExperienceItem,
  ProjectItem,
  SkillGroupName,
  SkillItem,
} from '../config/portfolio.config';

export interface CameraWaypoint {
  id: string;
  position: [number, number, number];
  target: [number, number, number];
}

/**
 * 6 cinematic spline camera waypoints through the 3D glass-and-crystal corridor.
 * Notice the final Contact moment pulls back dramatically (z = 11.4) for a wide finale.
 */
export const SECTION_WAYPOINTS: CameraWaypoint[] = [
  { id: 'hero', position: [0.4, 0.35, 8.2], target: [0.2, 0.05, 0] },
  { id: 'about', position: [-2.6, -6.2, 7.6], target: [0.6, -6.5, -1.2] },
  { id: 'skills', position: [2.7, -12.8, 7.8], target: [-0.5, -13.0, -1.5] },
  { id: 'projects', position: [-2.2, -19.4, 8.2], target: [0.5, -19.6, -1.4] },
  { id: 'experience', position: [2.3, -25.8, 7.8], target: [-0.4, -26.0, -1.4] },
  { id: 'contact', position: [0.0, -31.2, 11.6], target: [0, -32.2, -2.5] },
];

export interface InterpolatedCamera {
  position: [number, number, number];
  target: [number, number, number];
  segmentIndex: number;
}

/**
 * Catmull-Rom 1D spline interpolation for silky camera flight along waypoints.
 */
function catmullRom1D(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

/**
 * Evaluates a smooth Catmull-Rom spline across SECTION_WAYPOINTS for scroll progress [0..1].
 */
export function interpolateCameraSpline(
  progress: number,
  waypoints: CameraWaypoint[] = SECTION_WAYPOINTS
): InterpolatedCamera {
  if (waypoints.length === 0) {
    return { position: [0, 0, 8], target: [0, 0, 0], segmentIndex: 0 };
  }
  if (waypoints.length === 1) {
    return {
      position: [...waypoints[0].position],
      target: [...waypoints[0].target],
      segmentIndex: 0,
    };
  }

  const clamped = Math.min(1, Math.max(0, progress));
  if (clamped <= 0) {
    return {
      position: [...waypoints[0].position],
      target: [...waypoints[0].target],
      segmentIndex: 0,
    };
  }
  if (clamped >= 1) {
    const last = waypoints[waypoints.length - 1];
    return {
      position: [...last.position],
      target: [...last.target],
      segmentIndex: waypoints.length - 1,
    };
  }

  const scaled = clamped * (waypoints.length - 1);
  const idx = Math.min(waypoints.length - 2, Math.floor(scaled));
  const localT = scaled - idx;

  const w0 = waypoints[Math.max(0, idx - 1)];
  const w1 = waypoints[idx];
  const w2 = waypoints[idx + 1];
  const w3 = waypoints[Math.min(waypoints.length - 1, idx + 2)];

  return {
    position: [
      catmullRom1D(w0.position[0], w1.position[0], w2.position[0], w3.position[0], localT),
      catmullRom1D(w0.position[1], w1.position[1], w2.position[1], w3.position[1], localT),
      catmullRom1D(w0.position[2], w1.position[2], w2.position[2], w3.position[2], localT),
    ],
    target: [
      catmullRom1D(w0.target[0], w1.target[0], w2.target[0], w3.target[0], localT),
      catmullRom1D(w0.target[1], w1.target[1], w2.target[1], w3.target[1], localT),
      catmullRom1D(w0.target[2], w1.target[2], w2.target[2], w3.target[2], localT),
    ],
    segmentIndex: Math.round(scaled),
  };
}

/**
 * Computes active section ID, section index, and normalized scroll progress [0..1].
 */
export function computeScrollSectionState(
  scrollY: number,
  sections: Array<{ id: string; top: number }>,
  maxScroll: number,
  viewportHeight: number
): { activeId: string; activeIndex: number; progress: number; percent: number } {
  if (sections.length === 0) {
    return { activeId: 'hero', activeIndex: 0, progress: 0, percent: 0 };
  }

  const probe = scrollY + viewportHeight * 0.36;
  let activeId = sections[0].id;
  let activeIndex = 0;

  sections.forEach((section, idx) => {
    if (probe >= section.top) {
      activeId = section.id;
      activeIndex = idx;
    }
  });

  const safeMax = Math.max(1, maxScroll);
  const progress = Math.min(1, Math.max(0, scrollY / safeMax));
  const percent = Math.round(progress * 100);

  if (maxScroll > 1 && scrollY >= maxScroll - 4) {
    const lastIdx = sections.length - 1;
    activeId = sections[lastIdx].id;
    activeIndex = lastIdx;
  }

  return { activeId, activeIndex, progress, percent };
}

/**
 * Groups skills by their category card name preserving order.
 */
export function groupSkillsByCategory(
  skills: SkillItem[],
  groups: SkillGroupName[]
): Record<SkillGroupName, SkillItem[]> {
  const result = {} as Record<SkillGroupName, SkillItem[]>;
  for (const group of groups) {
    result[group] = skills.filter((s) => s.group === group);
  }
  return result;
}

/**
 * Filters project list by category tab.
 */
export function filterProjectsByCategory(
  projects: ProjectItem[],
  category: string
): ProjectItem[] {
  if (category === 'All') return projects;
  return projects.filter((project) => project.category === category);
}

/**
 * Filters chronological work & education timeline entries by category.
 */
export function filterTimelineByType(
  items: ExperienceItem[],
  category: string
): ExperienceItem[] {
  if (category === 'All') return items;
  return items.filter((item) => item.category === category);
}

export interface ContactFormInput {
  name: string;
  email: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates contact form fields strictly.
 */
export function validateContactForm(
  input: ContactFormInput
): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedMessage = input.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (trimmedMessage.length < 10) {
    errors.message = 'Please include a message of at least 10 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Calculates 3D shard/particle/star budgets based on device form factor & reduced motion.
 */
export function getSceneBudget(options: {
  isMobile: boolean;
  prefersReducedMotion: boolean;
  desktopShards: number;
  mobileShards: number;
  desktopParticles: number;
  mobileParticles: number;
  desktopStars: number;
  mobileStars: number;
}): { shards: number; particles: number; stars: number } {
  const factor = options.prefersReducedMotion ? 0.5 : 1;
  const baseShards = options.isMobile ? options.mobileShards : options.desktopShards;
  const baseParticles = options.isMobile
    ? options.mobileParticles
    : options.desktopParticles;
  const baseStars = options.isMobile ? options.mobileStars : options.desktopStars;

  return {
    shards: Math.max(8, Math.round(baseShards * factor)),
    particles: Math.max(40, Math.round(baseParticles * factor)),
    stars: Math.max(80, Math.round(baseStars * factor)),
  };
}

export interface SectionParticleState {
  primaryColor: string;
  secondaryColor: string;
  intensity: number;
  streamOpacity: number;
  ambientOpacity: number;
  streamSize: number;
  ambientSize: number;
  swirlSpeed: number;
  parallaxY: number;
}

const SECTION_INTENSITY_CURVE = [0.72, 0.62, 0.86, 0.94, 0.8, 1.0];

/**
 * Computes scroll-reactive particle tint, intensity, opacity, size, swirl speed,
 * and vertical parallax offset based on active section and scroll progress/velocity.
 */
export function computeSectionParticleState(options: {
  activeIndex: number;
  scrollProgress: number;
  scrollVelocity: number;
  sections: Array<{ lightColor: string; rimColor: string }>;
  themePrimary?: string;
  themeSecondary?: string;
}): SectionParticleState {
  const clampedProgress = Math.min(1, Math.max(0, options.scrollProgress));
  const clampedVelocity = Math.min(1, Math.max(0, options.scrollVelocity));
  const sectionCount = Math.max(1, options.sections.length);
  const safeIndex = Math.min(sectionCount - 1, Math.max(0, Math.floor(options.activeIndex)));
  const activeSection = options.sections[safeIndex] ?? {
    lightColor: '#22D3EE',
    rimColor: '#8B5CF6',
  };

  const baseIntensity =
    SECTION_INTENSITY_CURVE[safeIndex % SECTION_INTENSITY_CURVE.length] ?? 0.8;
  // Subtle boost when user actively scrolls through the corridor
  const intensity = Math.min(1.18, baseIntensity + clampedVelocity * 0.22);

  // Blend cleanly with non-default theme overrides while preserving per-section identity
  const primaryColor = options.themePrimary ?? activeSection.lightColor;
  const secondaryColor = options.themeSecondary ?? activeSection.rimColor;

  const streamOpacity = Math.min(0.95, 0.42 + intensity * 0.4);
  const ambientOpacity = Math.min(0.75, 0.22 + intensity * 0.34);
  const streamSize = 0.115 + intensity * 0.042;
  const ambientSize = 0.2 + intensity * 0.085;
  const swirlSpeed = 0.024 + intensity * 0.022 + clampedVelocity * 0.14;
  // Subtle upward counter-drift so particles feel suspended in depth as camera descends
  const parallaxY = clampedProgress * 3.8;

  return {
    primaryColor,
    secondaryColor,
    intensity,
    streamOpacity,
    ambientOpacity,
    streamSize,
    ambientSize,
    swirlSpeed,
    parallaxY,
  };
}

/**
 * Generates an authentic plain-text Resume document from real portfolio config data
 * so the "Download Resume" CTA always delivers an accurate, up-to-date résumé file.
 */
export function buildResumePlainText(config: {
  profile: {
    name: string;
    role: string;
    location: string;
    email: string;
    phone: string;
    github: string;
    linkedin: string;
    motto: string;
    aboutLead: string;
    aboutBody: string;
  };
  skills: SkillItem[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
}): string {
  const lines: string[] = [
    `${config.profile.name}`,
    `${config.profile.role} | ${config.profile.location}`,
    `Motto: ${config.profile.motto}`,
    `Email: ${config.profile.email} | Phone/WhatsApp: ${config.profile.phone}`,
    `GitHub: ${config.profile.github}`,
    `LinkedIn: ${config.profile.linkedin}`,
    '',
    'PROFILE',
    config.profile.aboutLead,
    config.profile.aboutBody,
    '',
    'EDUCATION & EXPERIENCE',
    ...config.experience.map(
      (e) =>
        `- ${e.role} — ${e.company} (${e.years}, ${e.location})\n  ${e.description}`
    ),
    '',
    'TECHNICAL SKILLS',
    config.skills.map((s) => `${s.name} (${s.proficiency}%)`).join(' | '),
    '',
    'SELECTED GITHUB PROJECTS',
    ...config.projects.map(
      (p) =>
        `- ${p.title} [${p.techStack.join(', ')}]\n  ${p.description}\n  Repo: ${p.githubUrl}${
          p.liveDemoUrl ? ` | Live: ${p.liveDemoUrl}` : ''
        }`
    ),
  ];
  return lines.join('\n');
}

const SKILL_MATCH_ALIASES: Record<string, string[]> = {
  'typescript-react': ['typescript', 'react'],
  'html-css-tailwind': ['css', 'pwa', 'typescript'],
  'pwa-mobile': ['kotlin', 'pwa', 'android'],
  python: ['python', 'fastapi'],
  'sql-sqlite': ['sqlite', 'plpgsql', 'sql'],
  'node-express': ['express', 'javascript'],
  'arduino-iot': ['arduino', 'iot'],
  'c-programming': ['arduino', 'iot'],
  cpp: ['arduino', 'iot'],
  'git-github': ['cloudflare workers', 'vercel'],
  'quiz-tech-lead': ['campussconnect', 'samajh'],
  'martial-discipline': ['sentinel', 'astra-x'],
};

/**
 * Finds real GitHub projects whose tech stack, title, or engineering profile align with a given skill.
 */
export function findProjectsBySkill(
  skill: SkillItem,
  projects: ProjectItem[]
): ProjectItem[] {
  const aliases = SKILL_MATCH_ALIASES[skill.id];
  const tokens =
    aliases && aliases.length > 0
      ? aliases
      : skill.name
          .toLowerCase()
          .split(/[^a-z0-9+.#]+/)
          .filter((t) => t.length >= 2);

  return projects.filter((project) => {
    const haystack = `${project.title} ${project.category} ${project.techStack.join(' ')} ${project.description}`.toLowerCase();
    return tokens.some((token) => haystack.includes(token));
  });
}

export interface ExplorerProgressSummary {
  visitedCount: number;
  totalSections: number;
  actionsCount: number;
  allSectionsExplored: boolean;
  percent: number;
  rankLabel: string;
}

/**
 * Computes visitor exploration progress across the 6 portfolio sections and studio actions.
 */
export function computeExplorerProgress(
  visitedSectionIds: string[],
  unlockedActions: string[],
  totalSections = 6
): ExplorerProgressSummary {
  const uniqueSections = new Set(visitedSectionIds).size;
  const visitedCount = Math.min(totalSections, uniqueSections);
  const actionsCount = new Set(unlockedActions).size;
  const allSectionsExplored = visitedCount >= totalSections;
  const percent = Math.round((visitedCount / Math.max(1, totalSections)) * 100);

  let rankLabel = 'Scout';
  if (allSectionsExplored && actionsCount >= 3) {
    rankLabel = 'Core Architect';
  } else if (allSectionsExplored) {
    rankLabel = 'Pathfinder';
  } else if (visitedCount >= 3) {
    rankLabel = 'Navigator';
  }

  return {
    visitedCount,
    totalSections,
    actionsCount,
    allSectionsExplored,
    percent,
    rankLabel,
  };
}

