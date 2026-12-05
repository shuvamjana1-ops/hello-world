/**
 * ============================================================================
 * PORTFOLIO CONFIGURATION FILE — CINEMATIC 3D SCROLL JOURNEY
 * ============================================================================
 * Edit personal details, theme palette (#05070F / #22D3EE / #8B5CF6),
 * 3D scene moments, skills, GitHub projects, timeline, and social links here.
 * ============================================================================
 */

export type SkillGroupName = 'Frontend' | 'Backend' | 'Hardware & IoT' | 'Tools & Craft';

export type ProjectCategory = 'AI & Web' | 'IoT & Hardware' | 'Mobile & Civic';

export type ProjectVisualKind =
  | 'sentinel'
  | 'rover'
  | 'health'
  | 'docs'
  | 'ledger'
  | 'campus'
  | 'civic';

export type TimelineCategory = 'Education' | 'Work & Leadership' | 'Discipline';

export interface SkillItem {
  id: string;
  name: string;
  group: SkillGroupName;
  proficiency: number; // 0 - 100
  summary: string;
  color: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  year: string;
  impact: string;
  description: string;
  highlights: string[];
  techStack: string[];
  visualKind: ProjectVisualKind;
  liveDemoUrl?: string;
  githubUrl: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  years: string;
  location: string;
  category: TimelineCategory;
  description: string;
  achievements: string[];
}

export interface StatCounter {
  id: string;
  label: string;
  value: number;
  suffix: string;
}

export interface SceneMomentConfig {
  id: string;
  indexLabel: string;
  label: string;
  /** Key accent light hex color for this section's 3D scene moment */
  lightColor: string;
  /** Secondary rim light hex color */
  rimColor: string;
}

export const portfolioConfig = {
  /**
   * 1. THEME & 3D PERFORMANCE BUDGETS
   * Adjust midnight canvas color, restrained neon accents, and particle budgets.
   */
  theme: {
    background: '#05070F',
    surface: '#0A0F1F',
    cyan: '#22D3EE',
    violet: '#8B5CF6',
    blueGlow: '#3B82F6',
    desktopShards: 44,
    mobileShards: 18,
    desktopParticles: 340,
    mobileParticles: 110,
    desktopStars: 640,
    mobileStars: 180,
  },

  /**
   * 2. PERSONAL IDENTITY, PHOTOS & LINKS
   */
  profile: {
    brandMark: 'SHUVAM JANA',
    name: 'SHUVAM JANA',
    role: 'B.Tech 1st Year · Full-Stack & IoT Developer',
    secondaryRole: 'Tech Lead at Medha Sandhani · Martial Artist',
    tagline: 'Vir bhogya basundhara — building resilient software & Arduino IoT systems.',
    motto: 'Vir bhogya basundhara',
    location: 'Contai, India',
    email: 'shuvamjana1@gmail.com',
    phone: '+91 8513859870',
    whatsapp: '8513859870',
    whatsappUrl: 'https://wa.me/918513859870',
    github: 'https://github.com/shuvamjana1-ops',
    linkedin:
      'https://www.linkedin.com/in/shuvam-jana-a34751363?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    instagram: 'https://www.instagram.com/_storm.sonnet_/?__pwa=1#',
    instagramHandle: '@_storm.sonnet_',
    photoUrl:
      '/assets/aistudio/WhatsApp_Image_2026-12-05_at_11.37.34_AM_60b4cda2.jpeg',
    alternatePhotoUrl: '/assets/aistudio/20261008_152620_cc2b11f7.jpg',
    photos: [
      {
        id: 'outdoor-portrait',
        url: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_11.37.34_AM_60b4cda2.jpeg',
        caption: 'Shuvam Jana · Contai, India',
      },
      {
        id: 'studio-portrait',
        url: '/assets/aistudio/20261008_152620_cc2b11f7.jpg',
        caption: 'Shuvam Jana · Builder & Martial Artist',
      },
    ],
    heroSummary:
      'B.Tech 1st Year student at JIS University, alumnus of Contai Model Institution (Class 10 & 12, 2024–2026), Tech Lead at Medha Sandhani Quiz Organization, martial artist, and developer of Arduino, IoT, and full-stack software.',
    aboutLead:
      'I am Shuvam Jana — an alumnus of Contai Model Institution (Class 10 & Class 12, 2024–2026), currently pursuing B.Tech 1st Year at JIS University, and leading technical systems at Medha Sandhani Quiz Organization.',
    aboutBody:
      'Guided by "Vir bhogya basundhara" and martial arts discipline, I bridge embedded Arduino/IoT engineering with clean Python, SQL, C, C++, and TypeScript software—shipping live civic, healthcare, cybersecurity, and rover telemetry tools.',
    stats: [
      { id: 'repos', label: 'Public GitHub Projects', value: 7, suffix: '' },
      { id: 'live', label: 'Live Production Apps', value: 4, suffix: '' },
      { id: 'passout', label: 'Class 12 Pass Out', value: 2026, suffix: '' },
      { id: 'languages', label: 'Core Languages', value: 5, suffix: '+' },
    ] as StatCounter[],
  },

  /**
   * 3. 6 CINEMATIC SCENE MOMENTS & NAVIGATION
   */
  sections: [
    {
      id: 'hero',
      indexLabel: '01',
      label: 'Hero',
      lightColor: '#22D3EE',
      rimColor: '#3B82F6',
    },
    {
      id: 'about',
      indexLabel: '02',
      label: 'About',
      lightColor: '#38BDF8',
      rimColor: '#8B5CF6',
    },
    {
      id: 'skills',
      indexLabel: '03',
      label: 'Skills',
      lightColor: '#8B5CF6',
      rimColor: '#22D3EE',
    },
    {
      id: 'projects',
      indexLabel: '04',
      label: 'Projects',
      lightColor: '#22D3EE',
      rimColor: '#60A5FA',
    },
    {
      id: 'experience',
      indexLabel: '05',
      label: 'Experience',
      lightColor: '#6366F1',
      rimColor: '#22D3EE',
    },
    {
      id: 'contact',
      indexLabel: '06',
      label: 'Contact',
      lightColor: '#3B82F6',
      rimColor: '#8B5CF6',
    },
  ] as SceneMomentConfig[],

  /**
   * 4. SKILLS GROUPED INTO 4 GLASS CARDS
   */
  skillGroups: [
    'Frontend',
    'Backend',
    'Hardware & IoT',
    'Tools & Craft',
  ] as SkillGroupName[],

  skills: [
    {
      id: 'typescript-react',
      name: 'TypeScript & React',
      group: 'Frontend',
      proficiency: 86,
      summary:
        'Interactive TypeScript & React 19 apps, responsive dashboards, and PWAs deployed across SENTINEL 1.0, Samajh AI, and ASTRA-X.',
      color: '#22D3EE',
    },
    {
      id: 'html-css-tailwind',
      name: 'HTML, CSS & Tailwind',
      group: 'Frontend',
      proficiency: 88,
      summary:
        'Accessible WCAG-conscious web layouts, glassmorphism design systems, and mobile-first UI architecture.',
      color: '#38BDF8',
    },
    {
      id: 'pwa-mobile',
      name: 'Kotlin & PWA UX',
      group: 'Frontend',
      proficiency: 80,
      summary:
        'Android care companion development (SehatSaathi) and voice-assisted Hindi shopkeeper PWA workflows (ChaiKhata).',
      color: '#60A5FA',
    },
    {
      id: 'python',
      name: 'Python & FastAPI',
      group: 'Backend',
      proficiency: 90,
      summary:
        'REST/WebSocket telemetry servers, TF-IDF + Logistic Regression classifiers, and automation pipelines.',
      color: '#8B5CF6',
    },
    {
      id: 'sql-sqlite',
      name: 'SQL & SQLite',
      group: 'Backend',
      proficiency: 86,
      summary:
        'Relational schema modeling, native SQLite scan/civic ledgers, and PLpgSQL database logic.',
      color: '#A78BFA',
    },
    {
      id: 'node-express',
      name: 'Node.js & Express',
      group: 'Backend',
      proficiency: 82,
      summary:
        'Full-stack Express REST endpoints, image compression pipelines, and structured civic dispatch APIs.',
      color: '#818CF6',
    },
    {
      id: 'arduino-iot',
      name: 'Arduino Uno WiFi & IoT',
      group: 'Hardware & IoT',
      proficiency: 92,
      summary:
        'Microcontroller firmware interfacing motor drivers, ultrasonic sensors, IMU telemetry, and safety watchdogs.',
      color: '#22D3EE',
    },
    {
      id: 'c-programming',
      name: 'C Programming',
      group: 'Hardware & IoT',
      proficiency: 88,
      summary:
        'Low-level embedded logic, memory discipline, pointers, and deterministic microcontroller routines.',
      color: '#06B6D4',
    },
    {
      id: 'cpp',
      name: 'C++',
      group: 'Hardware & IoT',
      proficiency: 89,
      summary:
        'Object-oriented systems design, algorithms, data structures, and Arduino hardware libraries.',
      color: '#3B82F6',
    },
    {
      id: 'git-github',
      name: 'Git, GitHub & Workers',
      group: 'Tools & Craft',
      proficiency: 86,
      summary:
        'Version control, Cloudflare Workers & Vercel production deployments, and clean open-source documentation.',
      color: '#8B5CF6',
    },
    {
      id: 'quiz-tech-lead',
      name: 'Event & Quiz Tech Lead',
      group: 'Tools & Craft',
      proficiency: 90,
      summary:
        'Directing digital quiz rounds, scoring automation, and live execution at Medha Sandhani Quiz Organization.',
      color: '#22D3EE',
    },
    {
      id: 'martial-discipline',
      name: 'Martial Arts Discipline',
      group: 'Tools & Craft',
      proficiency: 91,
      summary:
        'Composure, endurance, and high-focus execution under pressure inspired by "Vir bhogya basundhara".',
      color: '#60A5FA',
    },
  ] as SkillItem[],

  /**
   * 5. REAL GITHUB PROJECTS (github.com/shuvamjana1-ops)
   */
  projects: [
    {
      id: 'sentinel-1-0',
      title: 'SENTINEL 1.0',
      category: 'AI & Web',
      year: '2026',
      impact: 'Live on Cloudflare Workers · 13-rule explainable threat engine',
      description:
        'Explainable cybersecurity and network threat intelligence platform combining 13-rule static URL structural checks, a TF-IDF + Logistic Regression classifier, and SQLite scan history.',
      highlights: [
        '13-rule static URL structural inspection with explainable risk breakdown',
        'TF-IDF + Logistic Regression message classifier with SQLite scan history',
        'Deployed live on Cloudflare Workers with TypeScript and Python',
      ],
      techStack: ['TypeScript', 'Python', 'SQLite', 'Cloudflare Workers'],
      visualKind: 'sentinel',
      liveDemoUrl: 'https://sentinel-1-0.shuvamjana1.workers.dev',
      githubUrl: 'https://github.com/shuvamjana1-ops/SENTINEL_1.0',
    },
    {
      id: 'astra-x',
      title: 'ASTRA-X Rover Mission Control',
      category: 'IoT & Hardware',
      year: '2026',
      impact: 'Arduino Uno WiFi rover + real-time Python FastAPI telemetry',
      description:
        'Planetary exploration rover control, telemetry, and safety monitoring platform bridging React + TypeScript dashboards, Python FastAPI, and Arduino Uno WiFi hardware.',
      highlights: [
        'Arduino Uno WiFi firmware interfacing motor drivers, ultrasonic sensors, and IMU',
        'Python FastAPI REST + WebSocket backend with heartbeat watchdog command framing',
        'Mission control dashboard for live rover telemetry and safety monitoring',
      ],
      techStack: ['Arduino Uno WiFi', 'Python FastAPI', 'TypeScript', 'IoT'],
      visualKind: 'rover',
      githubUrl: 'https://github.com/shuvamjana1-ops/ASTRA-X',
    },
    {
      id: 'chai-khata',
      title: 'ChaiKhata (चाय खाता)',
      category: 'Mobile & Civic',
      year: '2026',
      impact: 'Live Hindi voice-powered Udhaar Khata PWA for Indian vendors',
      description:
        'Hindi voice-powered Udhaar Khata ledger and supplier order assistant PWA built for small Indian shopkeepers, kirana stores, and tea vendors.',
      highlights: [
        'Single-tap Hindi & Hinglish voice entry for hands-busy bookkeeping',
        'Spoken Hindi confirmation and mobile-first Progressive Web App UX',
        'Deployed live on Cloudflare Workers with Python & TypeScript PWA frontend',
      ],
      techStack: ['Python', 'TypeScript', 'PWA', 'Cloudflare Workers'],
      visualKind: 'ledger',
      liveDemoUrl: 'https://chai-khata.shuvamjana1.workers.dev',
      githubUrl: 'https://github.com/shuvamjana1-ops/Chai_khata',
    },
    {
      id: 'sehat-sathi',
      title: 'SehatSaathi',
      category: 'Mobile & Civic',
      year: '2026',
      impact: 'Native Kotlin Android app + web companion for elder care',
      description:
        'Android app and browser companion helping older adults living alone in India track daily blood sugar and blood pressure medicines while keeping family caregivers informed.',
      highlights: [
        'Native Kotlin Android application paired with a web browser companion',
        'Designed for daily medication routines and caregiver peace of mind',
        'Published APK release and live GitHub Pages web preview',
      ],
      techStack: ['Kotlin', 'TypeScript', 'JavaScript', 'Android'],
      visualKind: 'health',
      liveDemoUrl: 'https://shuvamjana1-ops.github.io/Sehat_SaThi/',
      githubUrl: 'https://github.com/shuvamjana1-ops/Sehat_SaThi',
    },
    {
      id: 'samajh-ai',
      title: 'Samajh AI',
      category: 'AI & Web',
      year: '2026',
      impact: 'Live English & Hindi legal/official paperwork explainer on Vercel',
      description:
        'Document comprehension tool that explains long legal agreements and official paperwork in plain English or Hindi (हिन्दी) with grounded Q&A.',
      highlights: [
        'Supports uploading contracts and official documents in English and Hindi',
        'Generates clear plain-language breakdowns and grounded document Q&A',
        'Built with React 19 and TypeScript, deployed live on Vercel',
      ],
      techStack: ['TypeScript', 'React 19', 'CSS', 'Vercel'],
      visualKind: 'docs',
      liveDemoUrl: 'https://samajh-paperwork.vercel.app',
      githubUrl: 'https://github.com/shuvamjana1-ops/Samajh-AI',
    },
    {
      id: 'campuss-connect',
      title: 'CampussConnect',
      category: 'AI & Web',
      year: '2026',
      impact: 'Structured campus collaboration backed by TypeScript & PLpgSQL',
      description:
        'Student communication platform designed to provide streamlined campus connectivity, updates, and structured collaboration channels.',
      highlights: [
        'TypeScript application backed by relational PLpgSQL database logic',
        'Focused on accessible, fast communication workflows for students',
      ],
      techStack: ['TypeScript', 'PLpgSQL', 'JavaScript', 'CSS'],
      visualKind: 'campus',
      githubUrl: 'https://github.com/shuvamjana1-ops/CampussConnect',
    },
    {
      id: 'cleanstreet',
      title: 'CleanStreet',
      category: 'Mobile & Civic',
      year: '2026',
      impact: 'Full-stack civic waste dispatch with Express, SQLite & WCAG AA',
      description:
        'Full-stack civic waste tracking and management platform for reporting neighborhood waste issues, community upvoting, and coordinating municipal dispatch.',
      highlights: [
        'Express.js REST API backed by native SQLite database (cleanstreet.db)',
        'Automated Canvas image compressor (≤ 200 KB) and WCAG 2.2 AA accessibility',
      ],
      techStack: ['Express.js', 'SQLite', 'JavaScript', 'Python'],
      visualKind: 'civic',
      githubUrl: 'https://github.com/shuvamjana1-ops/cleanstreet',
    },
  ] as ProjectItem[],

  /**
   * 6. CHRONOLOGICAL EXPERIENCE, EDUCATION & DISCIPLINE TIMELINE
   */
  experience: [
    {
      id: 'exp-jis',
      role: 'B.Tech Student (1st Year)',
      company: 'JIS University',
      years: '2026 — Present',
      location: 'West Bengal, India',
      category: 'Education',
      description:
        'Pursuing 1st Year B.Tech while actively shipping full-stack web platforms, Python backends, SQL databases, and embedded Arduino/IoT builds.',
      achievements: [
        'Built and deployed 4 live web applications alongside 7 open-source GitHub repositories',
        'Combining coursework in C, C++, Python, and SQL with real hardware telemetry prototypes',
      ],
    },
    {
      id: 'exp-medha',
      role: 'Tech Lead',
      company: 'Medha Sandhani Quiz Organization',
      years: '2025 — Present',
      location: 'Contai, India',
      category: 'Work & Leadership',
      description:
        'Leading technical systems, digital quiz workflows, scoring automation, and live event technology for Medha Sandhani Quiz Organization.',
      achievements: [
        'Architected digital quiz management and rapid scoring workflows for competition rounds',
        'Coordinated technical reliability and live stage presentation tooling across events',
      ],
    },
    {
      id: 'exp-iot',
      role: 'Arduino & IoT Systems Developer',
      company: 'Independent Hardware & Embedded Lab',
      years: '2024 — Present',
      location: 'Contai, India',
      category: 'Work & Leadership',
      description:
        'Engineering Arduino-based and IoT hardware prototypes linking microcontrollers, ultrasonic/IMU sensors, and motor drivers to live browser dashboards.',
      achievements: [
        'Engineered ASTRA-X rover firmware on Arduino Uno WiFi with FastAPI WebSocket telemetry',
        'Implemented safety watchdog command framing and real-time sensor stream diagnostics',
      ],
    },
    {
      id: 'exp-martial',
      role: 'Martial Artist',
      company: 'Combat & Physical Discipline',
      years: 'Ongoing',
      location: 'Contai, India',
      category: 'Discipline',
      description:
        'Dedicated martial artist practicing composure, endurance, and focused execution—principles embodied by "Vir bhogya basundhara".',
      achievements: [
        'Maintains daily physical training discipline alongside university engineering and leadership',
        'Applies calm problem-solving and resilience to complex hardware/software debugging',
      ],
    },
    {
      id: 'exp-class12',
      role: 'Higher Secondary (Class 12 Pass Out)',
      company: 'Contai Model Institution',
      years: '2024 — 2026',
      location: 'Contai, India',
      category: 'Education',
      description:
        'Completed Higher Secondary (Class 12) at Contai Model Institution while launching foundational Python, SQL, and IoT software projects.',
      achievements: [
        'Graduated Class 12 in 2026 from Contai Model Institution with strong computing focus',
        'Started building real-world civic and hardware-integrated projects before entering university',
      ],
    },
    {
      id: 'exp-class10',
      role: 'Secondary Examination (Class 10 Pass Out)',
      company: 'Contai Model Institution',
      years: 'Completed 2024',
      location: 'Contai, India',
      category: 'Education',
      description:
        'Passed Class 10 Secondary Examination from Contai Model Institution, establishing strong mathematical, scientific, and analytical foundations.',
      achievements: [
        'Completed Class 10 schooling at Contai Model Institution in Contai, India',
        'Built early curiosity in programming logic, electronics, and quiz competitions',
      ],
    },
  ] as ExperienceItem[],
};
