import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { portfolioConfig } from './config/portfolio.config';
import {
  buildResumePlainText,
  computeScrollSectionState,
} from './utils/portfolioLogic';
import { synthAudio } from './utils/synthAudio';
import {
  THEME_PRESETS,
  type ThemePresetId,
} from './utils/terminalEngine';
import { detectSoftwareWebGL } from './utils/webglDetector';
import { CommandPalette } from './components/ui/CommandPalette';
import { CustomCursor } from './components/ui/CustomCursor';
import { Footer } from './components/ui/Footer';
import { InteractiveTerminalModal } from './components/ui/InteractiveTerminalModal';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { Navbar } from './components/ui/Navbar';
import { SceneDock } from './components/ui/SceneDock';
import { VerticalProgressHUD } from './components/ui/VerticalProgressHUD';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { ContactSection } from './components/sections/ContactSection';

gsap.registerPlugin(ScrollTrigger);

const CinematicSceneCanvas = lazy(() =>
  import('./components/three/CinematicSceneCanvas').then((m) => ({
    default: m.CinematicSceneCanvas,
  }))
);

export function App() {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [isSoftwareGl] = useState(() => detectSoftwareWebGL());
  const [liteMode, setLiteMode] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Interactive 3D Studio & Power-User Controls
  const [themePreset, setThemePreset] = useState<ThemePresetId>('cyan');
  const [explodedCrystal, setExplodedCrystal] = useState(false);
  const [pulseSignal, setPulseSignal] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [externalProjectId, setExternalProjectId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState('hero');
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  const scrollProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  // Sync software WebGL, Lite Mode, and active Theme Preset data attributes
  useEffect(() => {
    document.documentElement.dataset.softwareGl = isSoftwareGl ? 'true' : 'false';
  }, [isSoftwareGl]);

  useEffect(() => {
    document.documentElement.dataset.liteMode = liteMode ? 'true' : 'false';
  }, [liteMode]);

  useEffect(() => {
    document.documentElement.dataset.themePreset = themePreset;
  }, [themePreset]);

  // Responsive & reduced-motion media listeners
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);

    window.addEventListener('resize', onResize, { passive: true });
    mq.addEventListener('change', onMotionChange);
    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', onMotionChange);
    };
  }, []);

  // Global keyboard shortcuts: Cmd/Ctrl+K (Command Palette), ` (Terminal), H (Dock)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTerminalOpen(false);
        setCommandPaletteOpen((prev) => !prev);
        synthAudio.playClick();
        return;
      }

      if (isInput) return;

      if (e.key === '`') {
        e.preventDefault();
        setCommandPaletteOpen(false);
        setTerminalOpen((prev) => !prev);
        synthAudio.playClick();
      } else if (e.key.toLowerCase() === 'h' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        setDockCollapsed((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Recompute scroll progress & active section state cleanly
  const syncScrollMetrics = useCallback(() => {
    const sectionOffsets = portfolioConfig.sections
      .map((s) => {
        const el = document.getElementById(s.id);
        return el ? { id: s.id, top: el.offsetTop } : null;
      })
      .filter((entry): entry is { id: string; top: number } => entry !== null);

    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const state = computeScrollSectionState(
      window.scrollY,
      sectionOffsets,
      maxScroll,
      window.innerHeight
    );

    scrollProgressRef.current = state.progress;
    setActiveSection(state.activeId);
    setActiveIndex(state.activeIndex);
    setScrollPercent(state.percent);
    setScrolled(window.scrollY > 40);
  }, []);

  // Initialize Lenis smooth scroll + GSAP ScrollTrigger sync
  useEffect(() => {
    syncScrollMetrics();

    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: () => {
        syncScrollMetrics();
      },
    });

    const onNativeScroll = () => syncScrollMetrics();
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    window.addEventListener('resize', onNativeScroll, { passive: true });

    let tickerCallback: ((time: number) => void) | null = null;
    if (!reducedMotion) {
      const lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', () => {
        ScrollTrigger.update();
        syncScrollMetrics();
      });

      tickerCallback = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
    }

    return () => {
      trigger.kill();
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('resize', onNativeScroll);
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };
  }, [reducedMotion, syncScrollMetrics]);

  // Smooth section navigation via Lenis or native scroll
  const handleNavigate = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;
      synthAudio.playClick();

      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, { offset: -24 });
      } else {
        target.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    },
    [reducedMotion]
  );

  const handleDownloadResume = useCallback(() => {
    const content = buildResumePlainText(portfolioConfig);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Shuvam_Jana_Resume.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    synthAudio.playChime(659.25);
    showToast('Downloaded Shuvam_Jana_Resume.txt');
  }, [showToast]);

  const handleSelectTheme = useCallback(
    (preset: ThemePresetId) => {
      setThemePreset(preset);
      synthAudio.playChime(587.33);
      showToast(`3D Theme: ${THEME_PRESETS[preset].label}`);
    },
    [showToast]
  );

  const handleToggleExplode = useCallback(() => {
    setExplodedCrystal((prev) => {
      const next = !prev;
      synthAudio.playPulse();
      showToast(next ? '3D Crystal: Exploded View' : '3D Crystal: Assembled');
      return next;
    });
  }, [showToast]);

  const handlePulseCore = useCallback(() => {
    setPulseSignal((prev) => prev + 1);
    synthAudio.playPulse();
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      synthAudio.setEnabled(next);
      showToast(next ? 'Synth Audio Enabled' : 'Synth Audio Muted');
      return next;
    });
  }, [showToast]);

  const handleOpenProjectFromLauncher = useCallback(
    (projectId: string) => {
      handleNavigate('projects');
      setExternalProjectId(projectId);
    },
    [handleNavigate]
  );

  const handleCopyEmail = useCallback(() => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(portfolioConfig.profile.email);
    }
    synthAudio.playClick();
    showToast(`Copied ${portfolioConfig.profile.email}`);
  }, [showToast]);

  const handleLoadComplete = useCallback(() => {
    setLoaded(true);
    ScrollTrigger.refresh();
    syncScrollMetrics();
  }, [syncScrollMetrics]);

  const handleToggleLiteMode = useCallback(() => {
    setLiteMode((prev) => {
      const next = !prev;
      showToast(next ? 'Lite Mode Active (3D Disabled)' : 'Full 3D Scene Restored');
      return next;
    });
  }, [showToast]);

  return (
    <div
      className="relative min-h-screen overflow-x-clip bg-[#05070F] text-slate-100 selection:bg-cyan-400/30 selection:text-cyan-100"
      data-loaded={loaded ? 'true' : 'false'}
    >
      {/* Skip to main content for keyboard accessibility */}
      <a
        href="#hero"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-xl focus:bg-cyan-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#05070F]"
      >
        Skip to content
      </a>

      {/* Minimal Load Progress Screen */}
      <LoadingScreen
        onComplete={handleLoadComplete}
        reducedMotion={reducedMotion}
      />

      {/* Custom Cursor (dot + trailing frosted ring) */}
      <CustomCursor disabled={reducedMotion || isMobile} />

      {/* Persistent Full-Screen 3D Spline Scroll Canvas (or Lite Mode backdrop) */}
      <Suspense
        fallback={
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 bg-[#05070F]"
          />
        }
      >
        <CinematicSceneCanvas
          scrollProgressRef={scrollProgressRef}
          activeIndex={activeIndex}
          isSoftwareGl={isSoftwareGl}
          isMobile={isMobile}
          prefersReducedMotion={reducedMotion}
          liteMode={liteMode}
          themePreset={themePreset}
          explodedCrystal={explodedCrystal}
          pulseSignal={pulseSignal}
        />
      </Suspense>

      {/* Subtle Architectural HUD Grid Layer */}
      <div
        aria-hidden="true"
        className="hud-grid-overlay pointer-events-none fixed inset-0 z-[1] opacity-75"
      />

      {/* Floating Glass Navbar */}
      <Navbar
        activeSection={activeSection}
        scrolled={scrolled}
        liteMode={liteMode}
        onToggleLiteMode={handleToggleLiteMode}
        onNavigate={handleNavigate}
      />

      {/* Side Vertical Progress HUD */}
      <VerticalProgressHUD
        activeSection={activeSection}
        activeIndex={activeIndex}
        scrollPercent={scrollPercent}
        liteMode={liteMode}
        onNavigate={handleNavigate}
      />

      {/* Collapsible Bottom 3D Studio Control Dock */}
      <SceneDock
        themePreset={themePreset}
        onSelectTheme={handleSelectTheme}
        explodedCrystal={explodedCrystal}
        onToggleExplode={handleToggleExplode}
        onPulseCore={handlePulseCore}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenCommandPalette={() => {
          setTerminalOpen(false);
          setCommandPaletteOpen(true);
          synthAudio.playClick();
        }}
        onOpenTerminal={() => {
          setCommandPaletteOpen(false);
          setTerminalOpen(true);
          synthAudio.playClick();
        }}
        collapsed={dockCollapsed}
        onToggleCollapse={() => setDockCollapsed((prev) => !prev)}
        liteMode={liteMode}
      />

      {/* Cmd+K Command Palette */}
      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={handleNavigate}
        onOpenProject={handleOpenProjectFromLauncher}
        onSelectTheme={handleSelectTheme}
        onToggleExplode={handleToggleExplode}
        onToggleLiteMode={handleToggleLiteMode}
        onToggleSound={handleToggleSound}
        onDownloadResume={handleDownloadResume}
        onOpenTerminal={() => setTerminalOpen(true)}
        onCopyEmail={handleCopyEmail}
      />

      {/* Interactive ShuvamOS Developer Terminal */}
      <InteractiveTerminalModal
        open={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        onNavigate={handleNavigate}
        onOpenProject={handleOpenProjectFromLauncher}
        onSelectTheme={handleSelectTheme}
        onToggleExplode={handleToggleExplode}
        onToggleLiteMode={handleToggleLiteMode}
        onDownloadResume={handleDownloadResume}
      />

      {/* Subtle Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          data-testid="action-toast"
          className="glass-panel fixed top-20 right-5 z-[90] rounded-xl px-4 py-2 font-mono-tabular text-xs text-cyan-200 shadow-lg"
        >
          {toastMessage}
        </div>
      )}

      {/* Main Cinematic Scroll Journey */}
      <main ref={mainRef} className="relative z-10">
        <HeroSection onNavigate={handleNavigate} reducedMotion={reducedMotion} />
        <AboutSection reducedMotion={reducedMotion} />
        <SkillsSection reducedMotion={reducedMotion} />
        <ProjectsSection
          reducedMotion={reducedMotion}
          externalProjectId={externalProjectId}
          onClearExternalProject={() => setExternalProjectId(null)}
        />
        <ExperienceSection reducedMotion={reducedMotion} />
        <ContactSection reducedMotion={reducedMotion} />
      </main>

      <Footer />
    </div>
  );
}

export default App;
