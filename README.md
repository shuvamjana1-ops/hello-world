# Shuvam Jana — Personal Portfolio

**Live Site:** [https://hello-world-nine-henna.vercel.app](https://hello-world-nine-henna.vercel.app)

Personal developer portfolio for **Shuvam Jana** — 1st-year B.Tech student at JIS University, Contai Model Institution alumnus (2024–2026), Tech Lead at Medha Sandhani Quiz Organization, martial artist, and Arduino/IoT & full-stack developer based in Contai, India.

Built with React 19, TypeScript, Tailwind CSS v4, Framer Motion, and a custom Three.js WebGL scene.

---

## Live Preview

- **Production URL:** [https://hello-world-nine-henna.vercel.app](https://hello-world-nine-henna.vercel.app)
- **GitHub Profile:** [github.com/shuvamjana1-ops](https://github.com/shuvamjana1-ops)

---

## Highlights & Interactive Features

- **Scroll-Driven 3D Scene & Dynamic Skybox** — A custom Three.js canvas with a drag-to-orbit faceted glass crystal, procedural starfield, solar eclipse, aurora ribbons, and shooting stars. As you scroll through each section, the skybox transitions smoothly across celestial moods (Deep Space, Astral Indigo, Nebula Violet, Golden Horizon, Cosmic Dusk, and Midnight Starlight).
- **Interactive 3D Modes** — Morph the core geometry (`Crystal` / `Torus Knot` / `Helix`), toggle `Explode`, `Warp`, `X-Ray`, `Zero-G`, trigger a harmonic `Pulse`, or cycle skybox moods manually from the collapsible bottom-left `Controls` bar.
- **About & Dual-Portrait Showcase** — Equal-height bento layout pairing biography, live counters, four background cards, an interactive 3D-tilt dual portrait card with lightbox gallery, and a flip-able Holographic Developer ID card.
- **Skills Explorer & Radar View** — Inspect skills across Frontend, Backend, Hardware & IoT, and Tools & Craft with proficiency rings, linked projects, and an interactive radar toggle.
- **Projects, Architecture Compare & Live Tech Lab** — Search and filter 7 real GitHub builds, inspect dataflow blueprints, compare any two projects side by side, or open the **Tech Lab** to drive the simulated **ASTRA-X Arduino Rover** and test the **SENTINEL 1.0** 13-rule URL risk scanner.
- **ShuvamOS Terminal, Command Palette & Portfolio Q&A** — Navigate via a built-in CLI (`whoami`, `projects`, `open <name>`, `theme <preset>`, `lab`, `motto`), `⌘K` / `Ctrl+K` quick palette, voice navigation, optional Web Audio ambient synth, and a multi-turn Q&A modal grounded on portfolio data.

---

## Featured Projects

| Project | Category | Stack | Links |
| :--- | :--- | :--- | :--- |
| **SENTINEL 1.0** | AI & Web | TypeScript, Python, SQLite, Cloudflare Workers | [Live Demo](https://sentinel-1-0.shuvamjana1.workers.dev) · [GitHub](https://github.com/shuvamjana1-ops/SENTINEL_1.0) |
| **ASTRA-X Rover Mission Control** | IoT & Hardware | Arduino Uno WiFi, Python FastAPI, TypeScript | [GitHub](https://github.com/shuvamjana1-ops/ASTRA-X) |
| **ChaiKhata (चाय खाता)** | Mobile & Civic | Python, TypeScript, PWA, Cloudflare Workers | [Live Demo](https://chai-khata.shuvamjana1.workers.dev) · [GitHub](https://github.com/shuvamjana1-ops/Chai_khata) |
| **SehatSaathi** | Mobile & Civic | Kotlin, TypeScript, JavaScript, Android | [Live Demo](https://shuvamjana1-ops.github.io/Sehat_SaThi/) · [GitHub](https://github.com/shuvamjana1-ops/Sehat_SaThi) |
| **Samajh AI** | AI & Web | TypeScript, React 19, CSS, Vercel | [Live Demo](https://samajh-paperwork.vercel.app) · [GitHub](https://github.com/shuvamjana1-ops/Samajh-AI) |
| **CampussConnect** | AI & Web | TypeScript, PLpgSQL, JavaScript, CSS | [GitHub](https://github.com/shuvamjana1-ops/CampussConnect) |
| **CleanStreet** | Mobile & Civic | Express.js, SQLite, JavaScript, Python | [GitHub](https://github.com/shuvamjana1-ops/cleanstreet) |

---

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `Ctrl+K` / `⌘K` | Open Command Palette |
| `` ` `` | Open ShuvamOS Terminal |
| `L` | Open ASTRA-X & SENTINEL 1.0 Tech Lab |
| `C` | Open Portfolio Q&A |
| `I` | Open Holographic Developer ID |
| `M` | Morph 3D Core Geometry |
| `E` | Explode / Assemble 3D Crystal |
| `W` | Toggle Hyperdrive Warp Speed |
| `X` | Toggle X-Ray Wireframe Mode |
| `G` | Toggle Zero-G Vortex Field |
| `P` | Trigger Core Pulse & Meteor Burst |
| `S` | Cycle Celestial Skybox Mood |
| `T` | Start / Stop Guided Scroll Tour |
| `?` | Open Explorer Badges & Shortcuts |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Lucide Icons
- **3D & Graphics:** Three.js (`THREE.ShaderMaterial`, procedural geometry, dynamic skybox & particle systems)
- **Typography:** Bricolage Grotesque, Plus Jakarta Sans, JetBrains Mono
- **Server & API:** Express + Vite dev middleware (`server.ts`), `@google/genai` server-side `/api/gemini/chat` route
- **Testing:** Node.js built-in test runner (`node:test`) with `tsx`

---

## Project Structure

```text
├── index.html                  # Document metadata & Google Fonts
├── server.ts                   # Express server + Vite middleware + /api/gemini/chat
├── src/
│   ├── App.tsx                 # Main layout, scroll state, keyboard shortcuts & overlays
│   ├── index.css               # Theme tokens & dark obsidian glass utilities
│   ├── config/
│   │   └── portfolio.config.ts # Profile, bio, skills, projects & timeline data
│   ├── components/
│   │   ├── sections/           # Hero, About, Skills, Projects, Experience, Contact
│   │   ├── three/              # WebGL Three.js scene & dynamic celestial skybox
│   │   └── ui/                 # Navbar, Footer, SceneDock, Tech Lab, Terminal, Q&A, Cursor
│   └── utils/                  # Pure logic modules & unit test suites (*.test.ts)
└── public/                     # Static assets & favicon
```

---

## Running Locally

### 1. Clone and install dependencies

```bash
git clone https://github.com/shuvamjana1-ops/<your-repo-name>.git
cd <your-repo-name>
npm install
```

### 2. Configure environment variables (optional, for Portfolio Q&A)

Copy `.env.example` to `.env` and add your API key if you want the `/api/gemini/chat` Q&A modal active locally:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="your_api_key_here"
```

### 3. Start the development server

```bash
npm run dev
```

The app runs on `http://localhost:3000`.

### 4. Build, type-check, and run unit tests

```bash
# TypeScript type check
npm run lint

# Run all 29 unit tests
npx tsx --test src/utils/*.test.ts

# Production build
npm run build
```

---

## Customizing Content

Most personal details, project cards, skills, and timeline entries live in one file:

- **`src/config/portfolio.config.ts`** — Update profile info, photos, links, skills, projects, and education/experience entries.
- **`src/index.css`** — Adjust theme variables, font families, and obsidian glass surface styles.

---

## Contact

- **Website:** [https://hello-world-nine-henna.vercel.app](https://hello-world-nine-henna.vercel.app)
- **Email:** [shuvamjana1@gmail.com](mailto:shuvamjana1@gmail.com)
- **GitHub:** [github.com/shuvamjana1-ops](https://github.com/shuvamjana1-ops)
- **LinkedIn:** [Shuvam Jana](https://www.linkedin.com/in/shuvam-jana-a34751363?utm_source=share_via&utm_content=profile&utm_medium=member_android)
- **Instagram:** [@_storm.sonnet_](https://www.instagram.com/_storm.sonnet_/?__pwa=1#)

---

*Built in Contai, India · Vir bhogya basundhara*
