import type {
  ExperienceItem,
  ProjectItem,
  SkillItem,
} from '../config/portfolio.config';

export type ChatModelMode = 'general' | 'fast';

export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

export const CHAT_MODEL_MAP: Record<ChatModelMode, string> = {
  general: 'gemini-4-hydrogen',
  fast: 'gemini-3.1-flash-lite',
};

/**
 * Resolves a validated free-tier Gemini model ID from a requested chat mode.
 */
export function resolveChatModel(mode?: string): {
  mode: ChatModelMode;
  model: string;
} {
  if (mode === 'fast') {
    return { mode: 'fast', model: CHAT_MODEL_MAP.fast };
  }
  return { mode: 'general', model: CHAT_MODEL_MAP.general };
}

/**
 * Sanitizes and trims multi-turn chat history into clean alternating Content items
 * accepted by ai.chats.create({ history }).
 */
export function sanitizeChatHistory(
  rawHistory: unknown,
  maxTurns = 16
): Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> {
  if (!Array.isArray(rawHistory)) return [];

  const cleaned: ChatTurn[] = [];
  for (const item of rawHistory) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as Record<string, unknown>).role;
    const text = (item as Record<string, unknown>).text;
    if ((role !== 'user' && role !== 'model') || typeof text !== 'string') {
      continue;
    }
    const trimmed = text.trim();
    if (!trimmed) continue;
    cleaned.push({ role, text: trimmed.slice(0, 3000) });
  }

  const sliced = cleaned.slice(-maxTurns);
  // Gemini chat history should begin with a user turn when non-empty
  while (sliced.length > 0 && sliced[0].role !== 'user') {
    sliced.shift();
  }

  return sliced.map((turn) => ({
    role: turn.role,
    parts: [{ text: turn.text }],
  }));
}

/**
 * Builds the grounded system instruction for Shuvam Jana's Portfolio Concierge chatbot.
 */
export function buildPortfolioSystemInstruction(config: {
  profile: {
    name: string;
    role: string;
    secondaryRole: string;
    location: string;
    motto: string;
    email: string;
    phone: string;
    github: string;
    linkedin: string;
    heroSummary: string;
    aboutLead: string;
    aboutBody: string;
  };
  skills: SkillItem[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
}): string {
  const projectLines = config.projects
    .map(
      (p) =>
        `- ${p.title} (${p.category}, ${p.year}): ${p.impact}. Stack: ${p.techStack.join(', ')}. Repo: ${p.githubUrl}${
          p.liveDemoUrl ? ` | Live Demo: ${p.liveDemoUrl}` : ''
        }`
    )
    .join('\n');

  const timelineLines = config.experience
    .map((e) => `- ${e.role} at ${e.company} (${e.years}, ${e.location}): ${e.description}`)
    .join('\n');

  const skillLines = config.skills
    .map((s) => `${s.name} (${s.proficiency}%)`)
    .join(', ');

  return [
    `You are the official AI Portfolio Assistant for ${config.profile.name}, embedded inside Shuvam Jana's interactive 3D engineering portfolio.`,
    'Your role is to help recruiters, collaborators, and visitors explore Shuvam’s background, projects, IoT/Arduino builds, education, and contact channels.',
    'Stay strictly factual using only the verified portfolio facts below. Never invent fake credentials, employers, or links. Keep answers crisp, helpful, and concise (typically 2-5 sentences or compact bullet points).',
    '',
    'PROFILE:',
    `Name: ${config.profile.name}`,
    `Role: ${config.profile.role} | ${config.profile.secondaryRole}`,
    `Location: ${config.profile.location} | Motto: "${config.profile.motto}"`,
    `Summary: ${config.profile.heroSummary}`,
    `Bio: ${config.profile.aboutLead} ${config.profile.aboutBody}`,
    `Contact: Email ${config.profile.email} | Phone/WhatsApp ${config.profile.phone} | GitHub ${config.profile.github} | LinkedIn ${config.profile.linkedin}`,
    '',
    'SKILLS:',
    skillLines,
    '',
    'SHIPPED PROJECTS:',
    projectLines,
    '',
    'EDUCATION & EXPERIENCE TIMELINE:',
    timelineLines,
  ].join('\n');
}
