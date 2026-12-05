/**
 * ============================================================================
 * PORTFOLIO CONFIGURATION FILE
 * ============================================================================
 * Customize personal details, theme colors, 3D scene settings, skills,
 * real GitHub projects, and chronological education/experience here.
 * ============================================================================
 */

export type CoreGeometryShape =
  | 'icosahedron'
  | 'octahedron'
  | 'dodecahedron'
  | 'torusKnot';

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
  category: 'Languages & Data' | 'Hardware & IoT' | 'Web & Mobile';
  proficiency: number; // 0 - 100
  summary: string;
  color: string; // Hex accent for 3D node & highlight bar
  ring: 1 | 2;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  year: string;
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
  focus: string[];
}

export interface StatCounter {
  id: string;
  label: string;
  value: number;
  suffix: string;
}

export const portfolioConfig = {
  /**
   * 1. THEME & 3D OBJECT CUSTOMIZATION
   * Change accent hex colors or swap `heroShape` between:
   * 'icosahedron' | 'octahedron' | 'dodecahedron' | 'torusKnot'
   */
  theme: {
    background: '#050814',
    surface: '#0b1124',
    cyan: '#22d3ee',
    purple: '#818cf8',
    magenta: '#f472b6',
    heroShape: 'icosahedron' as CoreGeometryShape,
    rotationSpeed: 0.24,
    desktopParticles: 380,
    mobileParticles: 120,
    desktopStars: 820,
    mobileStars: 220,
  },

  /**
   * 2. PERSONAL PROFILE & PHOTO
   * Uses your uploaded portrait at /public/assets/aistudio/20261008_152620_cc2b11f7.jpg
   */
  profile: {
    brandMark: 'SHUVAM JANA',
    name: 'SHUVAM JANA',
    role: 'B.Tech 1st Year · JIS University',
    secondaryRole: 'Arduino & IoT Developer · Martial Artist',
    tagline: 'Vir bhogya basundhara',
    location: 'Contai, India',
    email: 'shuvamjana1@gmail.com',
    whatsapp: '8513859870',
    whatsappUrl: 'https://wa.me/918513859870',
    github: 'https://github.com/shuvamjana1-ops',
    instagram: 'https://www.instagram.com/_storm.sonnet_/?__pwa=1#',
    instagramHandle: '@_storm.sonnet_',
    photoUrl: '/assets/aistudio/20261008_152620_cc2b11f7.jpg',
    heroSummary:
      'B.Tech 1st Year student at JIS University, Tech Lead at Medha Sandhani Quiz Organization, martial artist, and builder of Arduino, IoT, and full-stack software systems.',
    portraitQuickFacts: [
      { label: 'University', value: 'JIS University · B.Tech 1st Year' },
      { label: 'Schooling', value: 'Contai Model Institution (Class 10 & 12)' },
      { label: 'Leadership', value: 'Tech Lead · Medha Sandhani Quiz Org' },
      { label: 'Discipline', value: 'Martial Artist · Arduino & IoT Builder' },
    ],
    aboutLead:
      'I am Shuvam Jana — an alumnus of Contai Model Institution (Class 10 & Class 12, 2024–2026), currently pursuing my B.Tech 1st Year at JIS University, and serving as Tech Lead at Medha Sandhani Quiz Organization.',
    aboutBody:
      'Guided by "Vir bhogya basundhara" and shaped by martial arts discipline, I build dependable hardware and software using Python, SQL, C, C++, TypeScript, and Arduino/IoT platforms—from rover telemetry control systems to real-world civic and healthcare applications.',
    pillars: [
      {
        title: 'Embedded & IoT Hardware',
        detail:
          'Arduino Uno WiFi firmware, ultrasonic & IMU sensors, motor drivers, and real-time FastAPI telemetry dashboards.',
      },
      {
        title: 'Core Languages & Data',
        detail:
          'Strong foundations in Python, SQL/SQLite, C, and C++ applied to full-stack web apps and algorithmic systems.',
      },
      {
        title: 'Martial Arts & Tech Leadership',
        detail:
          'Martial arts focus paired with leading technical execution and digital quiz workflows at Medha Sandhani Quiz Organization.',
      },
    ],
    stats: [
      { id: 'repos', label: 'GitHub Repositories', value: 7, suffix: '' },
      { id: 'live', label: 'Live Deployments', value: 4, suffix: '' },
      { id: 'passout', label: 'Class 12 Pass Out', value: 2026, suffix: '' },
      { id: 'languages', label: 'Core Languages', value: 5, suffix: '+' },
    ] as StatCounter[],
  },

  /**
   * 3. NAVIGATION
   */
  navigation: [
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'experience', label: 'Timeline' },
    { id: 'contact', label: 'Contact' },
  ],

  /**
   * 4. SKILLS SPHERE CONFIGURATION
   */
  skills: [
    {
      id: 'python',
      name: 'Python',
      category: 'Languages & Data',
      proficiency: 90,
      summary:
        'Backend APIs (FastAPI), machine learning classifiers (TF-IDF), voice-assisted workflows, and automation scripts.',
      color: '#22d3ee',
      ring: 1,
    },
    {
      id: 'sql',
      name: 'SQL & SQLite',
      category: 'Languages & Data',
      proficiency: 86,
      summary:
        'Relational schema design, SQLite persistence, PLpgSQL queries, and structured application data storage.',
      color: '#38bdf8',
      ring: 1,
    },
    {
      id: 'c',
      name: 'C Programming',
      category: 'Languages & Data',
      proficiency: 88,
      summary:
        'Low-level procedural logic, memory fundamentals, pointers, and embedded microcontroller routines.',
      color: '#818cf8',
      ring: 1,
    },
    {
      id: 'cpp',
      name: 'C++',
      category: 'Languages & Data',
      proficiency: 89,
      summary:
        'Object-oriented programming, data structures, algorithms, and Arduino firmware development.',
      color: '#f472b6',
      ring: 1,
    },
    {
      id: 'arduino-iot',
      name: 'Arduino & IoT',
      category: 'Hardware & IoT',
      proficiency: 92,
      summary:
        'Arduino Uno WiFi, motor drivers, ultrasonic sensors, IMU telemetry, and hardware-to-web communication layers.',
      color: '#06b6d4',
      ring: 1,
    },
    {
      id: 'typescript',
      name: 'TypeScript & React',
      category: 'Web & Mobile',
      proficiency: 86,
      summary:
        'Interactive web applications, dashboards, and accessible PWAs built across SENTINEL_1.0, Samajh-AI, and ASTRA-X.',
      color: '#a78bfa',
      ring: 2,
    },
    {
      id: 'nodejs',
      name: 'Node.js & Express',
      category: 'Web & Mobile',
      proficiency: 82,
      summary:
        'REST APIs, file/image processing, and full-stack backend coordination as built in CleanStreet.',
      color: '#c084fc',
      ring: 2,
    },
    {
      id: 'kotlin',
      name: 'Kotlin (Android)',
      category: 'Web & Mobile',
      proficiency: 78,
      summary:
        'Android mobile application development for real-world community tools like SehatSaathi.',
      color: '#fb7185',
      ring: 2,
    },
    {
      id: 'git',
      name: 'Git & GitHub',
      category: 'Languages & Data',
      proficiency: 85,
      summary:
        'Version control, repository maintenance, open-source documentation, and collaborative workflows.',
      color: '#2dd4bf',
      ring: 2,
    },
    {
      id: 'fastapi',
      name: 'FastAPI & Telemetry',
      category: 'Hardware & IoT',
      proficiency: 83,
      summary:
        'Real-time REST/WebSocket telemetry pipelines bridging embedded hardware sensors to browser dashboards.',
      color: '#e879f9',
      ring: 2,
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
      description:
        'Explainable cybersecurity and network threat intelligence platform combining 13-rule static URL structural checks, a TF-IDF + Logistic Regression classifier, and SQLite scan history.',
      highlights: [
        '13-rule static URL structural inspection with explainable risk breakdown',
        'TF-IDF + Logistic Regression message classifier with SQLite scan history',
        'Deployed live on Cloudflare Workers with TypeScript and Python',
      ],
      techStack: ['TypeScript', 'Python', 'SQLite', 'CSS'],
      visualKind: 'sentinel',
      liveDemoUrl: 'https://sentinel-1-0.shuvamjana1.workers.dev',
      githubUrl: 'https://github.com/shuvamjana1-ops/SENTINEL_1.0',
    },
    {
      id: 'astra-x',
      title: 'ASTRA-X Rover Mission Control',
      category: 'IoT & Hardware',
      year: '2026',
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
      id: 'sehat-sathi',
      title: 'SehatSaathi',
      category: 'Mobile & Civic',
      year: '2026',
      description:
        'Android app and browser companion helping older adults living alone in India track daily blood sugar and blood pressure medicines while keeping family caregivers informed.',
      highlights: [
        'Native Kotlin Android application paired with a web browser companion',
        'Designed for daily medication routines and caregiver peace of mind',
        'Published APK release and live GitHub Pages web preview',
      ],
      techStack: ['Kotlin', 'JavaScript', 'TypeScript', 'HTML'],
      visualKind: 'health',
      liveDemoUrl: 'https://shuvamjana1-ops.github.io/Sehat_SaThi/',
      githubUrl: 'https://github.com/shuvamjana1-ops/Sehat_SaThi',
    },
    {
      id: 'samajh-ai',
      title: 'Samajh AI',
      category: 'AI & Web',
      year: '2026',
      description:
        'Document comprehension tool that explains long legal agreements and official paperwork in plain English or Hindi (हिन्दी) with grounded Q&A.',
      highlights: [
        'Supports uploading contracts and official documents in English and Hindi',
        'Generates clear plain-language breakdowns and grounded document Q&A',
        'Built with React 19 and TypeScript, deployed live on Vercel',
      ],
      techStack: ['TypeScript', 'React 19', 'CSS', 'Shell'],
      visualKind: 'docs',
      liveDemoUrl: 'https://samajh-paperwork.vercel.app',
      githubUrl: 'https://github.com/shuvamjana1-ops/Samajh-AI',
    },
    {
      id: 'chai-khata',
      title: 'ChaiKhata (चाय खाता)',
      category: 'Mobile & Civic',
      year: '2026',
      description:
        'Hindi voice-powered Udhaar Khata ledger and supplier order assistant PWA built for small Indian shopkeepers, kirana stores, and tea vendors.',
      highlights: [
        'Single-tap Hindi & Hinglish voice entry for fast hands-busy bookkeeping',
        'Spoken Hindi confirmation and mobile-first Progressive Web App UX',
        'Python backend paired with TypeScript/JavaScript PWA frontend',
      ],
      techStack: ['Python', 'TypeScript', 'JavaScript', 'PWA'],
      visualKind: 'ledger',
      liveDemoUrl: 'https://chai-khata.shuvamjana1.workers.dev',
      githubUrl: 'https://github.com/shuvamjana1-ops/Chai_khata',
    },
    {
      id: 'campuss-connect',
      title: 'CampussConnect',
      category: 'AI & Web',
      year: '2026',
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
      description:
        'Full-stack civic waste tracking and management platform for reporting neighborhood waste issues, community upvoting, and coordinating municipal dispatch.',
      highlights: [
        'Express.js REST API backed by native SQLite database (cleanstreet.db)',
        'Automated Canvas image compressor (≤ 200 KB) and WCAG 2.2 AA accessibility',
      ],
      techStack: ['JavaScript', 'Express.js', 'SQLite', 'Python'],
      visualKind: 'civic',
      githubUrl: 'https://github.com/shuvamjana1-ops/cleanstreet',
    },
  ] as ProjectItem[],

  /**
   * 6. CHRONOLOGICAL WORK, EDUCATION & DISCIPLINE TIMELINE
   * Ordered from present (top) down to Class 10 foundation.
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
        'Currently in 1st Year B.Tech, developing full-stack web apps, Python backends, SQL databases, and Arduino/IoT hardware prototypes.',
      focus: ['Python & SQL', 'C / C++', 'Engineering Foundations'],
    },
    {
      id: 'exp-medha',
      role: 'Tech Lead',
      company: 'Medha Sandhani Quiz Organization',
      years: '2025 — Present',
      location: 'Contai, India',
      category: 'Work & Leadership',
      description:
        'Leading technical systems, digital quiz workflows, scoring automation, and technology coordination for Medha Sandhani Quiz Organization events.',
      focus: ['Technical Leadership', 'Quiz Systems', 'Event Tech'],
    },
    {
      id: 'exp-iot',
      role: 'Arduino & IoT Project Developer',
      company: 'Independent Hardware & Embedded Lab',
      years: '2024 — Present',
      location: 'Contai, India',
      category: 'Work & Leadership',
      description:
        'Designing Arduino-based and IoT prototypes combining microcontrollers (Arduino Uno WiFi), ultrasonic sensors, IMU modules, motor drivers, and live telemetry dashboards like ASTRA-X.',
      focus: ['Arduino Uno WiFi', 'Sensors & Actuators', 'Telemetry Dashboards'],
    },
    {
      id: 'exp-martial',
      role: 'Martial Artist',
      company: 'Combat & Physical Discipline',
      years: 'Ongoing',
      location: 'Contai, India',
      category: 'Discipline',
      description:
        'Dedicated martial artist practicing composure, endurance, and focused execution—principles reflected in the motto "Vir bhogya basundhara" and carried directly into engineering.',
      focus: ['Discipline', 'Resilience', 'Focus Under Pressure'],
    },
    {
      id: 'exp-class12',
      role: 'Higher Secondary (Class 12 Pass Out)',
      company: 'Contai Model Institution',
      years: '2024 — 2026',
      location: 'Contai, India',
      category: 'Education',
      description:
        'Completed Higher Secondary (Class 12) at Contai Model Institution while building early full-stack, Python, and IoT software projects.',
      focus: ['Class 12 Graduate (2026)', 'Science & Computing', 'Contai Model Institution'],
    },
    {
      id: 'exp-class10',
      role: 'Secondary Examination (Class 10 Pass Out)',
      company: 'Contai Model Institution',
      years: 'Completed 2024',
      location: 'Contai, India',
      category: 'Education',
      description:
        'Passed Class 10 Secondary Examination from Contai Model Institution, building strong mathematical and analytical fundamentals.',
      focus: ['Class 10 Graduate', 'Mathematics & Science', 'Contai Model Institution'],
    },
  ] as ExperienceItem[],
};
