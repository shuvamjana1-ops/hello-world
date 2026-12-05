import type { ProjectItem, SkillGroupName, SkillItem } from '../config/portfolio.config';

export type CrystalFormId = 'crystal' | 'knot' | 'helix';

export const CRYSTAL_FORMS: Record<
  CrystalFormId,
  { id: CrystalFormId; label: string; shortLabel: string; description: string }
> = {
  crystal: {
    id: 'crystal',
    label: 'Quantum Crystal',
    shortLabel: 'Crystal',
    description: 'Distorted refractive icosahedron with octahedral core',
  },
  knot: {
    id: 'knot',
    label: 'Torus Singularity',
    shortLabel: 'Singularity',
    description: 'Interwoven topological torus knot with twin gimbals',
  },
  helix: {
    id: 'helix',
    label: 'Neural Helix',
    shortLabel: 'Helix',
    description: 'Dual harmonic orbital rings around a faceted prism lattice',
  },
};

export const CRYSTAL_FORM_ORDER: CrystalFormId[] = ['crystal', 'knot', 'helix'];

export function getNextCrystalForm(current: CrystalFormId): CrystalFormId {
  const idx = CRYSTAL_FORM_ORDER.indexOf(current);
  return CRYSTAL_FORM_ORDER[(idx + 1) % CRYSTAL_FORM_ORDER.length];
}

/* ============================================================================
   1. SENTINEL 1.0 — 13-Rule Explainable Static URL Threat Analyzer
   ============================================================================ */
export interface SentinelRuleResult {
  id: string;
  name: string;
  triggered: boolean;
  weight: number;
  detail: string;
}

export interface SentinelAnalysis {
  url: string;
  normalizedHost: string;
  score: number; // 0 - 100
  verdict: 'SAFE' | 'SUSPICIOUS' | 'HIGH RISK';
  triggeredCount: number;
  rules: SentinelRuleResult[];
}

const SUSPICIOUS_TLDS = ['.xyz', '.top', '.tk', '.ml', '.gq', '.cf', '.zip', '.mov', '.click', '.ru'];
const BRAND_KEYWORDS = ['paypal', 'sbi', 'hdfc', 'google', 'microsoft', 'apple', 'bank', 'verify', 'login', 'secure', 'update', 'wallet'];
const DANGEROUS_EXTENSIONS = ['.exe', '.scr', '.bat', '.apk', '.ps1', '.vbs', '.zip'];

export function analyzeUrlSentinel(rawInput: string): SentinelAnalysis {
  const trimmed = rawInput.trim();
  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL | null = null;
  try {
    parsed = new URL(normalized);
  } catch {
    parsed = null;
  }

  const host = parsed ? parsed.hostname.toLowerCase() : trimmed.toLowerCase();
  const pathAndQuery = parsed ? `${parsed.pathname}${parsed.search}`.toLowerCase() : '';
  const fullLower = normalized.toLowerCase();
  const labels = host.split('.').filter(Boolean);
  const digitCount = (host.match(/\d/g) ?? []).length;
  const digitRatio = host.length > 0 ? digitCount / host.length : 0;

  const isIpHost = /^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.startsWith('[');
  const usesHttp = /^http:\/\//i.test(trimmed);
  const hasAtSymbol = trimmed.includes('@');
  const hasPunycode = host.includes('xn--') || /[^\x20-\x7E]/.test(trimmed);
  const hasSuspiciousTld = SUSPICIOUS_TLDS.some((tld) => host.endsWith(tld));
  const deepSubdomains = labels.length >= 4 && !isIpHost;
  const longUrl = trimmed.length > 75;
  const excessiveHyphens = (host.match(/-/g) ?? []).length >= 3;
  const encodedObfuscation = /%[0-9a-f]{2}/i.test(trimmed) && (trimmed.match(/%[0-9a-f]{2}/gi) ?? []).length >= 3;
  const brandSpoof =
    BRAND_KEYWORDS.some((kw) => host.includes(kw)) &&
    (deepSubdomains || excessiveHyphens || hasSuspiciousTld || usesHttp);
  const riskyExtension = DANGEROUS_EXTENSIONS.some((ext) => pathAndQuery.includes(ext));
  const redirectParam = /(redirect=|url=|next=|continue=|return=)/i.test(pathAndQuery);
  const nonStandardPort = Boolean(parsed?.port && !['80', '443'].includes(parsed.port));

  const rules: SentinelRuleResult[] = [
    {
      id: 'R01',
      name: 'Raw IP Host Literal',
      triggered: isIpHost,
      weight: 22,
      detail: isIpHost ? `Host uses raw IP (${host}) instead of a registered domain.` : 'Registered hostname detected.',
    },
    {
      id: 'R02',
      name: 'Unencrypted HTTP Transport',
      triggered: usesHttp,
      weight: 12,
      detail: usesHttp ? 'Plain HTTP transport lacks TLS encryption.' : 'HTTPS scheme verified.',
    },
    {
      id: 'R03',
      name: 'Credential Trap (@ Symbol)',
      triggered: hasAtSymbol,
      weight: 20,
      detail: hasAtSymbol ? 'URL contains "@" which can obscure the true destination host.' : 'No embedded credential syntax.',
    },
    {
      id: 'R04',
      name: 'Punycode / Homograph Check',
      triggered: hasPunycode,
      weight: 18,
      detail: hasPunycode ? 'Internationalized punycode or non-ASCII glyphs detected.' : 'Clean ASCII domain characters.',
    },
    {
      id: 'R05',
      name: 'High-Abuse TLD',
      triggered: hasSuspiciousTld,
      weight: 14,
      detail: hasSuspiciousTld ? `Top-level domain on "${host}" is frequently abused in phishing.` : 'Standard domain extension.',
    },
    {
      id: 'R06',
      name: 'Excessive Subdomain Depth',
      triggered: deepSubdomains,
      weight: 10,
      detail: deepSubdomains ? `${labels.length} domain segments detected (subdomain nesting).` : 'Normal domain hierarchy depth.',
    },
    {
      id: 'R07',
      name: 'Abnormal URL Length',
      triggered: longUrl,
      weight: 8,
      detail: longUrl ? `URL length (${trimmed.length} chars) exceeds 75-char baseline.` : `Compact URL length (${trimmed.length} chars).`,
    },
    {
      id: 'R08',
      name: 'Hyphenated Domain Obfuscation',
      triggered: excessiveHyphens,
      weight: 10,
      detail: excessiveHyphens ? '3+ hyphens in hostname often indicate spoofed brand slugs.' : 'Hostname hyphen count is normal.',
    },
    {
      id: 'R09',
      name: 'Percent-Encoding Obfuscation',
      triggered: encodedObfuscation,
      weight: 10,
      detail: encodedObfuscation ? 'Repeated hex percent-encoding detected in URL payload.' : 'No suspicious encoding chains.',
    },
    {
      id: 'R10',
      name: 'Sensitive Keyword + Risk Combo',
      triggered: brandSpoof,
      weight: 16,
      detail: brandSpoof ? 'Auth/financial brand keyword paired with structural risk signals.' : 'No deceptive brand/login pairing.',
    },
    {
      id: 'R11',
      name: 'Executable / Archive Payload',
      triggered: riskyExtension,
      weight: 15,
      detail: riskyExtension ? 'Path references a downloadable executable or script extension.' : 'No risky payload extension.',
    },
    {
      id: 'R12',
      name: 'Open Redirect Query Chain',
      triggered: redirectParam,
      weight: 10,
      detail: redirectParam ? 'Query string includes redirect/next forwarding parameters.' : 'No open-redirect query chains.',
    },
    {
      id: 'R13',
      name: 'Numeric Density / Custom Port',
      triggered: nonStandardPort || digitRatio > 0.35,
      weight: 10,
      detail:
        nonStandardPort || digitRatio > 0.35
          ? 'Unusual port number or high numeric character ratio in host.'
          : 'Standard port and balanced host entropy.',
    },
  ];

  // Ensure completely malformed inputs still score cleanly
  const rawScore = rules.reduce((sum, r) => sum + (r.triggered ? r.weight : 0), 0);
  const invalidPenalty = !parsed && trimmed.length > 0 ? 25 : 0;
  const score = Math.min(100, rawScore + invalidPenalty);
  const triggeredCount = rules.filter((r) => r.triggered).length;
  const verdict: SentinelAnalysis['verdict'] =
    score >= 45 ? 'HIGH RISK' : score >= 18 ? 'SUSPICIOUS' : 'SAFE';

  return {
    url: trimmed || fullLower,
    normalizedHost: host || 'invalid-host',
    score,
    verdict,
    triggeredCount,
    rules,
  };
}

/* ============================================================================
   2. ASTRA-X Rover Telemetry Kinematics & Ultrasonic Obstacle Physics
   ============================================================================ */
export interface RoverObstacle {
  x: number;
  y: number;
  r: number;
}

export interface RoverState {
  x: number; // -100 to 100
  y: number; // -100 to 100
  headingDeg: number; // 0 = up/north
  speed: number; // m/s
  batteryPct: number;
  ultrasonicCm: number;
  imuPitchDeg: number;
  imuRollDeg: number;
  watchdogOk: boolean;
  packetSeq: number;
}

export const ROVER_OBSTACLES: RoverObstacle[] = [
  { x: -45, y: -35, r: 16 },
  { x: 48, y: -25, r: 14 },
  { x: 18, y: 42, r: 18 },
  { x: -52, y: 38, r: 13 },
];

export function computeUltrasonicDistance(
  x: number,
  y: number,
  headingDeg: number,
  obstacles: RoverObstacle[] = ROVER_OBSTACLES
): number {
  const rad = ((headingDeg - 90) * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);

  let minDist = 240; // max HC-SR04 range in cm
  for (let d = 6; d <= 240; d += 4) {
    const px = x + dx * (d * 0.55);
    const py = y + dy * (d * 0.55);
    if (Math.abs(px) >= 94 || Math.abs(py) >= 94) {
      minDist = Math.min(minDist, d);
      break;
    }
    const hit = obstacles.some((ob) => Math.hypot(px - ob.x, py - ob.y) <= ob.r + 4);
    if (hit) {
      minDist = Math.min(minDist, d);
      break;
    }
  }
  return Math.round(minDist);
}

export function stepRoverSimulation(
  state: RoverState,
  command: 'forward' | 'reverse' | 'left' | 'right' | 'stop' | 'reset',
  obstacles: RoverObstacle[] = ROVER_OBSTACLES
): RoverState {
  if (command === 'reset') {
    return {
      x: 0,
      y: 0,
      headingDeg: 0,
      speed: 0,
      batteryPct: 94,
      ultrasonicCm: computeUltrasonicDistance(0, 0, 0, obstacles),
      imuPitchDeg: 0.4,
      imuRollDeg: -0.2,
      watchdogOk: true,
      packetSeq: state.packetSeq + 1,
    };
  }

  let nextHeading = state.headingDeg;
  let nextX = state.x;
  let nextY = state.y;
  let nextSpeed = 0;

  if (command === 'left') {
    nextHeading = (state.headingDeg - 18 + 360) % 360;
    nextSpeed = 0.6;
  } else if (command === 'right') {
    nextHeading = (state.headingDeg + 18) % 360;
    nextSpeed = 0.6;
  } else if (command === 'forward' || command === 'reverse') {
    const dir = command === 'forward' ? 1 : -1;
    const rad = ((state.headingDeg - 90) * Math.PI) / 180;
    const candX = Math.max(-88, Math.min(88, state.x + Math.cos(rad) * 11 * dir));
    const candY = Math.max(-88, Math.min(88, state.y + Math.sin(rad) * 11 * dir));
    const collides = obstacles.some((ob) => Math.hypot(candX - ob.x, candY - ob.y) <= ob.r + 5);
    if (!collides) {
      nextX = Number(candX.toFixed(1));
      nextY = Number(candY.toFixed(1));
      nextSpeed = command === 'forward' ? 1.8 : -1.2;
    } else {
      nextSpeed = 0;
    }
  }

  const ultrasonicCm = computeUltrasonicDistance(nextX, nextY, nextHeading, obstacles);
  const imuPitchDeg = Number((Math.sin(nextY * 0.08) * 6.5).toFixed(1));
  const imuRollDeg = Number((Math.cos(nextX * 0.08) * 5.2).toFixed(1));

  return {
    x: nextX,
    y: nextY,
    headingDeg: nextHeading,
    speed: nextSpeed,
    batteryPct: Math.max(12, Number((state.batteryPct - (command === 'stop' ? 0 : 0.2)).toFixed(1))),
    ultrasonicCm,
    imuPitchDeg,
    imuRollDeg,
    watchdogOk: ultrasonicCm > 18,
    packetSeq: state.packetSeq + 1,
  };
}

/* ============================================================================
   3. Project Side-by-Side Architecture Comparison Matrix
   ============================================================================ */
export interface ProjectComparisonResult {
  projectA: ProjectItem;
  projectB: ProjectItem;
  sharedStack: string[];
  uniqueToA: string[];
  uniqueToB: string[];
  synergyScore: number; // 0 - 100
}

export function compareProjects(
  projectA: ProjectItem,
  projectB: ProjectItem
): ProjectComparisonResult {
  const setA = new Set(projectA.techStack.map((s) => s.toLowerCase()));
  const setB = new Set(projectB.techStack.map((s) => s.toLowerCase()));

  const sharedStack = projectA.techStack.filter((s) => setB.has(s.toLowerCase()));
  const uniqueToA = projectA.techStack.filter((s) => !setB.has(s.toLowerCase()));
  const uniqueToB = projectB.techStack.filter((s) => !setA.has(s.toLowerCase()));

  const unionSize = new Set([...setA, ...setB]).size;
  const sameCategoryBonus = projectA.category === projectB.category ? 20 : 0;
  const stackRatio = unionSize > 0 ? (sharedStack.length / unionSize) * 80 : 0;
  const synergyScore = Math.min(100, Math.round(stackRatio + sameCategoryBonus));

  return {
    projectA,
    projectB,
    sharedStack,
    uniqueToA,
    uniqueToB,
    synergyScore,
  };
}

/* ============================================================================
   4. Holographic Skill Radar Axes
   ============================================================================ */
export interface RadarAxisMetric {
  group: SkillGroupName;
  average: number;
  peakSkill: string;
  count: number;
}

export function computeSkillRadarAxes(
  skills: SkillItem[],
  groups: SkillGroupName[]
): RadarAxisMetric[] {
  return groups.map((group) => {
    const subset = skills.filter((s) => s.group === group);
    if (subset.length === 0) {
      return { group, average: 0, peakSkill: '—', count: 0 };
    }
    const avg = Math.round(
      subset.reduce((acc, item) => acc + item.proficiency, 0) / subset.length
    );
    const peak = [...subset].sort((a, b) => b.proficiency - a.proficiency)[0];
    return {
      group,
      average: avg,
      peakSkill: peak.name,
      count: subset.length,
    };
  });
}

/* ============================================================================
   5. Voice Command Natural Language Intent Parser
   ============================================================================ */
export interface VoiceCommandIntent {
  action:
    | 'warp'
    | 'xray'
    | 'explode'
    | 'morph'
    | 'pulse'
    | 'lab'
    | 'tour'
    | 'terminal'
    | 'chat'
    | 'id_card'
    | 'navigate'
    | 'theme'
    | 'unknown';
  payload?: string;
  label: string;
}

export function parseVoiceCommand(transcript: string): VoiceCommandIntent {
  const q = transcript.trim().toLowerCase();
  if (!q) return { action: 'unknown', label: 'No speech detected' };

  if (q.includes('warp') || q.includes('hyperdrive') || q.includes('speed')) {
    return { action: 'warp', label: 'Toggling Hyperdrive Warp Mode' };
  }
  if (q.includes('x-ray') || q.includes('xray') || q.includes('wireframe') || q.includes('hologram')) {
    return { action: 'xray', label: 'Toggling Holographic X-Ray Mode' };
  }
  if (q.includes('explode') || q.includes('assemble') || q.includes('split')) {
    return { action: 'explode', label: 'Toggling 3D Crystal Exploded View' };
  }
  if (q.includes('morph') || q.includes('shape') || q.includes('helix') || q.includes('knot')) {
    return { action: 'morph', label: 'Morphing 3D Crystal Geometry' };
  }
  if (q.includes('pulse') || q.includes('overdrive') || q.includes('shockwave')) {
    return { action: 'pulse', label: 'Triggering 3D Core Pulse' };
  }
  if (q.includes('lab') || q.includes('rover') || q.includes('sentinel') || q.includes('sandbox')) {
    return { action: 'lab', label: 'Opening Engineering Tech Lab' };
  }
  if (q.includes('tour') || q.includes('autopilot')) {
    return { action: 'tour', label: 'Toggling Cinematic Autopilot Tour' };
  }
  if (q.includes('terminal') || q.includes('console')) {
    return { action: 'terminal', label: 'Opening ShuvamOS Terminal' };
  }
  if (q.includes('chat') || q.includes('assistant') || q.includes('ai')) {
    return { action: 'chat', label: 'Opening AI Portfolio Assistant' };
  }
  if (q.includes('pass') || q.includes('badge') || q.includes('identity') || q.includes('id card')) {
    return { action: 'id_card', label: 'Opening Holographic ID Pass' };
  }

  for (const theme of ['cyan', 'amber', 'emerald', 'aurora']) {
    if (q.includes(theme)) {
      return { action: 'theme', payload: theme, label: `Switching theme to ${theme}` };
    }
  }

  const sectionKeywords: Array<[string, string]> = [
    ['hero', 'hero'],
    ['top', 'hero'],
    ['about', 'about'],
    ['skill', 'skills'],
    ['project', 'projects'],
    ['experience', 'experience'],
    ['timeline', 'experience'],
    ['contact', 'contact'],
  ];
  for (const [kw, sectionId] of sectionKeywords) {
    if (q.includes(kw)) {
      return { action: 'navigate', payload: sectionId, label: `Navigating to ${sectionId}` };
    }
  }

  return { action: 'unknown', label: `Unrecognized voice command: "${transcript}"` };
}

/* ============================================================================
   6. Mission Control Achievements Tracker
   ============================================================================ */
export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export function computeAchievements(
  visitedSections: string[],
  unlockedActions: string[],
  totalSections: number
): { badges: AchievementBadge[]; unlockedCount: number; totalCount: number; completionPct: number } {
  const has = (id: string) => unlockedActions.includes(id);

  const badges: AchievementBadge[] = [
    {
      id: 'pulse',
      title: 'Core Resonance',
      description: 'Trigger a harmonic shockwave pulse on the 3D crystal',
      unlocked: has('pulse') || has('overdrive'),
    },
    {
      id: 'morph',
      title: 'Shape Shifter',
      description: 'Morph the 3D Hero core into a new geometric form',
      unlocked: has('morph'),
    },
    {
      id: 'warp',
      title: 'Hyperdrive Pilot',
      description: 'Engage Warp Speed mode through the 3D starfield',
      unlocked: has('warp'),
    },
    {
      id: 'xray',
      title: 'Blueprint Vision',
      description: 'Activate Holographic X-Ray wireframe inspection',
      unlocked: has('xray'),
    },
    {
      id: 'lab',
      title: 'Field Engineer',
      description: 'Launch the live ASTRA-X Rover & SENTINEL 1.0 Tech Lab',
      unlocked: has('lab'),
    },
    {
      id: 'compare',
      title: 'Systems Analyst',
      description: 'Compare two real projects side-by-side in the Architecture Matrix',
      unlocked: has('compare'),
    },
    {
      id: 'terminal',
      title: 'Console Operator',
      description: 'Open the ShuvamOS interactive developer terminal',
      unlocked: has('terminal'),
    },
    {
      id: 'explorer',
      title: 'Full Sector Sweep',
      description: `Visit all ${totalSections} sections across the 3D scroll corridor`,
      unlocked: visitedSections.length >= totalSections,
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  return {
    badges,
    unlockedCount,
    totalCount: badges.length,
    completionPct: Math.round((unlockedCount / badges.length) * 100),
  };
}
