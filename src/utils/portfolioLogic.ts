import type { ExperienceItem, ProjectItem } from '../config/portfolio.config';

export interface CameraWaypoint {
  id: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const SECTION_WAYPOINTS: CameraWaypoint[] = [
  { id: 'hero', position: [0.3, 0.3, 8.2], target: [0.1, 0, 0] },
  { id: 'about', position: [-2.1, -5.2, 7.2], target: [0.4, -5.4, 0] },
  { id: 'skills', position: [2.0, -11.0, 7.6], target: [-0.3, -11.2, 0] },
  { id: 'projects', position: [-1.8, -16.8, 7.8], target: [0.5, -17.0, 0] },
  { id: 'experience', position: [1.9, -22.6, 7.4], target: [-0.4, -22.8, 0] },
  { id: 'contact', position: [0.0, -28.0, 6.8], target: [0, -28.2, 0] },
];

export interface InterpolatedCamera {
  position: [number, number, number];
  target: [number, number, number];
}

/**
 * Computes active section ID and normalized overall scroll progress [0..1]
 * given the current scrollY offset and ordered section vertical positions.
 */
export function computeScrollSectionState(
  scrollY: number,
  sections: Array<{ id: string; top: number }>,
  maxScroll: number,
  viewportHeight: number
): { activeId: string; progress: number } {
  if (sections.length === 0) {
    return { activeId: 'hero', progress: 0 };
  }

  const probe = scrollY + viewportHeight * 0.35;
  let activeId = sections[0].id;

  for (const section of sections) {
    if (probe >= section.top) {
      activeId = section.id;
    }
  }

  const safeMax = Math.max(1, maxScroll);
  const progress = Math.min(1, Math.max(0, scrollY / safeMax));

  return { activeId, progress };
}

/**
 * Smoothly interpolates camera position and lookAt target across ordered
 * section waypoints for scroll-driven 3D camera choreography.
 */
export function interpolateCameraWaypoint(
  progress: number,
  waypoints: CameraWaypoint[] = SECTION_WAYPOINTS
): InterpolatedCamera {
  if (waypoints.length === 0) {
    return { position: [0, 0, 7.5], target: [0, 0, 0] };
  }
  if (waypoints.length === 1) {
    return { position: waypoints[0].position, target: waypoints[0].target };
  }

  const clamped = Math.min(1, Math.max(0, progress));
  if (clamped <= 0) {
    return { position: [...waypoints[0].position], target: [...waypoints[0].target] };
  }
  if (clamped >= 1) {
    const last = waypoints[waypoints.length - 1];
    return { position: [...last.position], target: [...last.target] };
  }
  const scaled = clamped * (waypoints.length - 1);
  const index = Math.min(waypoints.length - 2, Math.floor(scaled));
  const localT = scaled - index;
  // Smoothstep easing for cinematic camera transitions
  const t = localT * localT * (3 - 2 * localT);

  const a = waypoints[index];
  const b = waypoints[index + 1];

  return {
    position: [
      a.position[0] + (b.position[0] - a.position[0]) * t,
      a.position[1] + (b.position[1] - a.position[1]) * t,
      a.position[2] + (b.position[2] - a.position[2]) * t,
    ],
    target: [
      a.target[0] + (b.target[0] - a.target[0]) * t,
      a.target[1] + (b.target[1] - a.target[1]) * t,
      a.target[2] + (b.target[2] - a.target[2]) * t,
    ],
  };
}

/**
 * Distributes `count` nodes evenly on a 3D sphere using a Fibonacci lattice
 * so skills never cluster or overlap awkwardly.
 */
export function computeFibonacciSpherePoints(
  count: number,
  radius: number
): Array<[number, number, number]> {
  if (count <= 0) return [];
  if (count === 1) return [[0, radius, 0]];

  const points: Array<[number, number, number]> = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const radialSlice = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * radialSlice;
    const z = Math.sin(theta) * radialSlice;

    points.push([
      Number((x * radius).toFixed(4)),
      Number((y * radius).toFixed(4)),
      Number((z * radius).toFixed(4)),
    ]);
  }

  return points;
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
 * Validates the contact form strictly without substituting fallback values.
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

/**
 * Calculates particle and star budgets based on device form factor,
 * reduced motion preference, and GPU capability.
 */
export function getParticleBudget(options: {
  isMobile: boolean;
  prefersReducedMotion: boolean;
  desktopParticles: number;
  mobileParticles: number;
  desktopStars: number;
  mobileStars: number;
}): { particles: number; stars: number } {
  const factor = options.prefersReducedMotion ? 0.5 : 1;
  const baseParticles = options.isMobile
    ? options.mobileParticles
    : options.desktopParticles;
  const baseStars = options.isMobile ? options.mobileStars : options.desktopStars;

  return {
    particles: Math.max(40, Math.round(baseParticles * factor)),
    stars: Math.max(80, Math.round(baseStars * factor)),
  };
}
