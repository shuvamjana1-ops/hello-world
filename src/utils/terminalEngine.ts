import { portfolioConfig } from '../config/portfolio.config';

export type ThemePresetId = 'cyan' | 'amber' | 'emerald' | 'aurora';

export interface ThemePreset {
  id: ThemePresetId;
  label: string;
  primary: string;
  secondary: string;
  glow: string;
  crystalEmissive: string;
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePreset> = {
  cyan: {
    id: 'cyan',
    label: 'Midnight Cyan',
    primary: '#22D3EE',
    secondary: '#8B5CF6',
    glow: '#3B82F6',
    crystalEmissive: '#0c4a6e',
  },
  amber: {
    id: 'amber',
    label: 'Solaris Amber',
    primary: '#F59E0B',
    secondary: '#A855F7',
    glow: '#EA580C',
    crystalEmissive: '#78350f',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald Matrix',
    primary: '#10B981',
    secondary: '#06B6D4',
    glow: '#059669',
    crystalEmissive: '#064e3b',
  },
  aurora: {
    id: 'aurora',
    label: 'Cobalt Aurora',
    primary: '#60A5FA',
    secondary: '#F43F5E',
    glow: '#6366F1',
    crystalEmissive: '#1e3a8a',
  },
};

export interface TerminalAction {
  type:
    | 'none'
    | 'clear'
    | 'navigate'
    | 'theme'
    | 'explode'
    | 'resume'
    | 'open_project'
    | 'chat'
    | 'overdrive'
    | 'warp'
    | 'xray'
    | 'morph'
    | 'lab'
    | 'tour'
    | 'gravity'
    | 'id_card';
  payload?: string;
}

export interface TerminalExecutionResult {
  lines: string[];
  action: TerminalAction;
}

/**
 * Pure interactive command parser for the ShuvamOS Developer Terminal.
 * Reads directly from authentic portfolioConfig — zero fabricated entries.
 */
export function executeTerminalCommand(rawInput: string): TerminalExecutionResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { lines: [], action: { type: 'none' } };
  }

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const arg = parts.slice(1).join(' ').trim();
  const argLower = arg.toLowerCase();

  switch (cmd) {
    case 'help':
      return {
        lines: [
          'Available commands:',
          '  whoami             Display Shuvam Jana profile & current status',
          '  education          View JIS University & Contai Model Institution history',
          '  skills             List core languages, frameworks & IoT hardware',
          '  projects           List all 7 real GitHub repositories',
          '  open <name>        Open a project modal (e.g. open sentinel, open astra)',
          '  lab                Open interactive ASTRA-X Rover & SENTINEL 1.0 Tech Lab',
          '  id                 Open Holographic 3D Developer ID Pass',
          '  warp               Toggle 3D Hyperdrive Warp Speed tunnel',
          '  xray               Toggle Holographic X-Ray wireframe 3D mode',
          '  morph [form]       Cycle or set 3D core: crystal | knot | helix',
          '  gravity            Toggle Zero-Gravity 3D time-freeze / vortex field',
          '  tour               Start or stop Cinematic 3D Autopilot Tour',
          '  chat               Launch multi-turn Gemini Portfolio Assistant',
          '  overdrive          Trigger 3D Crystal overdrive shockwave pulse',
          '  contact            Show Email, WhatsApp, GitHub, LinkedIn & Instagram',
          '  motto              Show guiding philosophy',
          '  theme <preset>     Switch 3D palette: cyan | amber | emerald | aurora',
          '  explode            Toggle 3D Hero Crystal exploded architectural view',
          '  resume             Download authentic resume text file',
          '  goto <section>     Jump to hero | about | skills | projects | experience | contact',
          '  clear              Clear terminal output',
        ],
        action: { type: 'none' },
      };

    case 'whoami':
    case 'about':
      return {
        lines: [
          `${portfolioConfig.profile.name} — ${portfolioConfig.profile.role}`,
          `Location : ${portfolioConfig.profile.location}`,
          `Schooling: Contai Model Institution (Class 10, 2024 · Class 12, 2024–2026)`,
          `University: JIS University (B.Tech 1st Year)`,
          `Leadership: Tech Lead, Medha Sandhani Quiz Organization`,
          `Discipline: Martial Artist · "${portfolioConfig.profile.motto}"`,
        ],
        action: { type: 'none' },
      };

    case 'motto':
      return {
        lines: [
          `"${portfolioConfig.profile.motto}"`,
          '— Composure, resilience, and execution from martial arts to engineering.',
        ],
        action: { type: 'none' },
      };

    case 'education':
    case 'experience':
      return {
        lines: portfolioConfig.experience.map(
          (item) => `[${item.years}] ${item.role} @ ${item.company} (${item.category})`
        ),
        action: { type: 'none' },
      };

    case 'skills':
      return {
        lines: portfolioConfig.skillGroups.map((group) => {
          const items = portfolioConfig.skills
            .filter((s) => s.group === group)
            .map((s) => `${s.name} (${s.proficiency}%)`)
            .join(', ');
          return `${group.padEnd(15, ' ')}: ${items}`;
        }),
        action: { type: 'none' },
      };

    case 'projects':
      return {
        lines: [
          `Real GitHub Repositories (${portfolioConfig.projects.length} total):`,
          ...portfolioConfig.projects.map(
            (p, idx) =>
              `  ${idx + 1}. ${p.title} [${p.category}]${
                p.liveDemoUrl ? ' ★ Live Demo' : ''
              } — ${p.githubUrl}`
          ),
          'Tip: Type "open chai" or "open astra" to inspect any project.',
        ],
        action: { type: 'none' },
      };

    case 'open': {
      if (!argLower) {
        return {
          lines: ['Usage: open <project name> (e.g. open sentinel, open chai, open astra)'],
          action: { type: 'none' },
        };
      }
      const match = portfolioConfig.projects.find(
        (p) =>
          p.title.toLowerCase().includes(argLower) ||
          p.id.toLowerCase().includes(argLower)
      );
      if (!match) {
        return {
          lines: [
            `No project matched "${arg}". Run "projects" to see all 7 repositories.`,
          ],
          action: { type: 'none' },
        };
      }
      return {
        lines: [`Opening project inspector for ${match.title}...`],
        action: { type: 'open_project', payload: match.id },
      };
    }

    case 'lab':
    case 'sandbox':
      return {
        lines: ['Launching Live Engineering Tech Lab (ASTRA-X Rover + SENTINEL 1.0)...'],
        action: { type: 'lab' },
      };

    case 'id':
    case 'pass':
      return {
        lines: ['Rendering Holographic 3D Developer Identity Pass...'],
        action: { type: 'id_card' },
      };

    case 'warp':
    case 'hyperdrive':
      return {
        lines: ['Toggling 3D Hyperdrive Warp Speed tunnel...'],
        action: { type: 'warp' },
      };

    case 'xray':
    case 'wireframe':
      return {
        lines: ['Toggling Holographic X-Ray Blueprint vision...'],
        action: { type: 'xray' },
      };

    case 'morph':
    case 'form': {
      const validForms = ['crystal', 'knot', 'helix'];
      if (argLower && !validForms.includes(argLower)) {
        return {
          lines: [`Usage: morph [${validForms.join(' | ')}]`],
          action: { type: 'none' },
        };
      }
      return {
        lines: [
          argLower
            ? `Morphing 3D Hero Core into ${argLower} geometry...`
            : 'Cycling 3D Hero Core geometric form...',
        ],
        action: { type: 'morph', payload: argLower || undefined },
      };
    }

    case 'gravity':
    case 'zerog':
      return {
        lines: ['Toggling Zero-Gravity 3D orbital vortex field...'],
        action: { type: 'gravity' },
      };

    case 'tour':
    case 'autopilot':
      return {
        lines: ['Toggling Cinematic 3D Autopilot Tour across all 6 sections...'],
        action: { type: 'tour' },
      };

    case 'chat':
    case 'ai':
      return {
        lines: ['Launching Gemini Portfolio Assistant...'],
        action: { type: 'chat' },
      };

    case 'overdrive':
      return {
        lines: [
          'OVERDRIVE ENGAGED — Vir bhogya basundhara!',
          'Triggering 3D Crystal harmonic pulse wave...',
        ],
        action: { type: 'overdrive' },
      };

    case 'contact':
      return {
        lines: [
          `Email     : ${portfolioConfig.profile.email}`,
          `WhatsApp  : ${portfolioConfig.profile.phone} (${portfolioConfig.profile.whatsappUrl})`,
          `GitHub    : ${portfolioConfig.profile.github}`,
          `LinkedIn  : ${portfolioConfig.profile.linkedin}`,
          `Instagram : ${portfolioConfig.profile.instagramHandle}`,
        ],
        action: { type: 'none' },
      };

    case 'theme': {
      const validIds = Object.keys(THEME_PRESETS) as ThemePresetId[];
      if (!validIds.includes(argLower as ThemePresetId)) {
        return {
          lines: [
            `Usage: theme <${validIds.join(' | ')}>`,
          ],
          action: { type: 'none' },
        };
      }
      const preset = THEME_PRESETS[argLower as ThemePresetId];
      return {
        lines: [`Switching 3D lighting & palette to ${preset.label} (${preset.primary})...`],
        action: { type: 'theme', payload: preset.id },
      };
    }

    case 'explode':
      return {
        lines: ['Toggling 3D Hero Crystal exploded architectural view...'],
        action: { type: 'explode' },
      };

    case 'lite':
      return {
        lines: ['Dark 3D Studio Mode is permanently active.'],
        action: { type: 'none' },
      };

    case 'resume':
      return {
        lines: ['Generating & downloading Shuvam_Jana_Resume.txt...'],
        action: { type: 'resume' },
      };

    case 'goto': {
      const validSections = portfolioConfig.sections.map((s) => s.id);
      if (!validSections.includes(argLower)) {
        return {
          lines: [`Usage: goto <${validSections.join(' | ')}>`],
          action: { type: 'none' },
        };
      }
      return {
        lines: [`Navigating camera spline to #${argLower}...`],
        action: { type: 'navigate', payload: argLower },
      };
    }

    case 'clear':
      return {
        lines: [],
        action: { type: 'clear' },
      };

    default:
      return {
        lines: [
          `Command not found: "${cmd}". Type "help" to list available commands.`,
        ],
        action: { type: 'none' },
      };
  }
}

export interface CommandPaletteEntry {
  id: string;
  label: string;
  group: 'Navigation' | 'Projects' | 'Actions' | 'Themes';
  keywords: string;
  shortcut?: string;
}

/**
 * Pure case-insensitive multi-term search filter for the Cmd+K Command Palette.
 */
export function filterCommandItems(
  items: CommandPaletteEntry[],
  query: string
): CommandPaletteEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  const terms = q.split(/\s+/);
  return items.filter((item) => {
    const haystack = `${item.label} ${item.group} ${item.keywords}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}
