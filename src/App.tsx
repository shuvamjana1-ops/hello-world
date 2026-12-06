import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Navigation, X } from 'lucide-react';
import { portfolioConfig, type ProjectItem } from './config/portfolio.config';
import {
  buildResumePlainText,
  computeExplorerProgress,
  computeScrollSectionState,
} from './utils/portfolioLogic';
import {
  CRYSTAL_FORMS,
  computeAchievements,
  getNextCrystalForm,
  parseVoiceCommand,
  type CrystalFormId,
} from './utils/futuristicFeatures';
import { synthAudio } from './utils/synthAudio';
import {
  THEME_PRESETS,
  type ThemePresetId,
} from './utils/terminalEngine';
import {
  SKYBOX_KEYFRAMES,
  getNextSkyboxOverride,
  getSkyboxOverrideLabel,
  interpolateSkyboxPalette,
  type SkyboxOverrideMode,
} from './utils/skyboxPalette';
import { detectSoftwareWebGL } from './utils/webglDetector';
import { AchievementsModal } from './components/ui/AchievementsModal';
import { CommandPalette } from './components/ui/CommandPalette';
import { CustomCursor } from './components/ui/CustomCursor';
import { Footer } from './components/ui/Footer';
import { GeminiChatModal } from './components/ui/GeminiChatModal';
import { HolographicIdModal } from './components/ui/HolographicIdModal';
import { InteractiveTerminalModal } from './components/ui/InteractiveTerminalModal';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { Navbar } from './components/ui/Navbar';
import { SceneDock } from './components/ui/SceneDock';
import { SectionReveal } from './components/ui/SectionReveal';
import { TechLabModal } from './components/ui/TechLabModal';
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

type BrowserSpeechRecognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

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
  const [loaded, setLoaded] = useState(false);

  // Interactive 3D Studio & Futuristic Controls
  const [themePreset, setThemePreset] = useState<ThemePresetId>('cyan');
  const [skyboxOverride, setSkyboxOverride] = useState<SkyboxOverrideMode>('auto');
  const [explodedCrystal, setExplodedCrystal] = useState(false);
  const [warpMode, setWarpMode] = useState(false);
  const [xrayMode, setXrayMode] = useState(false);
  const [zeroGravity, setZeroGravity] = useState(false);
  const [crystalForm, setCrystalForm] = useState<CrystalFormId>('crystal');
  const [pulseSignal, setPulseSignal] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(true);
  const [autoTourActive, setAutoTourActive] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);

  // Interactive Modals
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [techLabOpen, setTechLabOpen] = useState(false);
  const [techLabTab, setTechLabTab] = useState<'rover' | 'sentinel'>('rover');
  const [holoIdOpen, setHoloIdOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [queuedChatPrompt, setQueuedChatPrompt] = useState<{
    id: number;
    text: string;
  } | null>(null);
  const [externalProjectId, setExternalProjectId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [visitedSections, setVisitedSections] = useState<string[]>(['hero']);
  const [unlockedActions, setUnlockedActions] = useState<string[]>([]);

  const [activeSection, setActiveSection] = useState('hero');
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  const scrollProgressRef = useRef(0);
  const crystalOrbitRef = useRef({ x: 0, y: 0 });
  const lenisRef = useRef<Lenis | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const allExploredNotifiedRef = useRef(false);
  const konamiCursorRef = useRef(0);
  const speechRecRef = useRef<BrowserSpeechRecognition | null>(null);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  const recordAction = useCallback((actionId: string) => {
    setUnlockedActions((prev) =>
      prev.includes(actionId) ? prev : [...prev, actionId]
    );
  }, []);

  const closeOverlays = useCallback(() => {
    setCommandPaletteOpen(false);
    setTerminalOpen(false);
    setChatOpen(false);
    setTechLabOpen(false);
    setHoloIdOpen(false);
    setAchievementsOpen(false);
  }, []);

  const triggerOverdrive = useCallback(
    (label = 'Overdrive Pulse — Vir bhogya basundhara') => {
      setPulseSignal((prev) => prev + 1);
      window.setTimeout(() => setPulseSignal((prev) => prev + 1), 220);
      synthAudio.playChime(523.25);
      window.setTimeout(() => synthAudio.playChime(659.25), 110);
      window.setTimeout(() => synthAudio.playChime(783.99), 220);
      recordAction('overdrive');
      showToast(label);
    },
    [recordAction, showToast]
  );

  const explorerProgress = computeExplorerProgress(
    visitedSections,
    unlockedActions,
    portfolioConfig.sections.length
  );

  const achievements = useMemo(
    () =>
      computeAchievements(
        visitedSections,
        unlockedActions,
        portfolioConfig.sections.length
      ),
    [visitedSections, unlockedActions]
  );

  // Track visited sections as the visitor explores the 6 scroll moments
  useEffect(() => {
    setVisitedSections((prev) =>
      prev.includes(activeSection) ? prev : [...prev, activeSection]
    );
  }, [activeSection]);

  useEffect(() => {
    if (explorerProgress.allSectionsExplored && !allExploredNotifiedRef.current) {
      allExploredNotifiedRef.current = true;
      triggerOverdrive('All 6 Areas Explored — Core Architect Unlocked');
    }
  }, [explorerProgress.allSectionsExplored, triggerOverdrive]);

  // Sync software WebGL and active Theme Preset data attributes (always dark mode)
  useEffect(() => {
    document.documentElement.classList.add('dark');
    document.documentElement.dataset.softwareGl = isSoftwareGl ? 'true' : 'false';
  }, [isSoftwareGl]);

  useEffect(() => {
    document.documentElement.dataset.themePreset = themePreset;
  }, [themePreset]);

  const activeSkyboxState = useMemo(() => {
    const sectionFrame =
      SKYBOX_KEYFRAMES[
        Math.min(SKYBOX_KEYFRAMES.length - 1, Math.max(0, activeIndex))
      ] ?? SKYBOX_KEYFRAMES[0];
    return interpolateSkyboxPalette(sectionFrame.stop, themePreset, skyboxOverride);
  }, [activeIndex, themePreset, skyboxOverride]);

  // Sync subtle celestial accent RGB to CSS variables so glass cards reflect active sky hue
  useEffect(() => {
    document.documentElement.style.setProperty('--sky-accent', activeSkyboxState.eclipseRim);
    document.documentElement.style.setProperty('--sky-glow-rgb', activeSkyboxState.glowRgb);
  }, [activeSkyboxState.eclipseRim, activeSkyboxState.glowRgb]);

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

  // Cinematic Autopilot Tour effect (steps across all 6 scroll moments)
  useEffect(() => {
    if (!autoTourActive) return;

    const sections = portfolioConfig.sections;
    let stepIndex =
      activeIndexRef.current >= sections.length - 1 ? 0 : activeIndexRef.current + 1;

    handleNavigate(sections[stepIndex].id);

    const intervalId = window.setInterval(() => {
      stepIndex += 1;
      if (stepIndex >= sections.length) {
        setAutoTourActive(false);
        showToast('Autopilot Tour Complete');
        return;
      }
      handleNavigate(sections[stepIndex].id);
    }, 3600);

    const stopTour = () => {
      setAutoTourActive(false);
      showToast('Autopilot Tour Paused');
    };

    window.addEventListener('wheel', stopTour, { passive: true, once: true });
    window.addEventListener('touchstart', stopTour, { passive: true, once: true });

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('wheel', stopTour);
      window.removeEventListener('touchstart', stopTour);
    };
  }, [autoTourActive, handleNavigate, showToast]);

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
      recordAction('theme');
      synthAudio.playChime(587.33);
      showToast(`3D Theme: ${THEME_PRESETS[preset].label}`);
    },
    [recordAction, showToast]
  );

  const handleToggleExplode = useCallback(() => {
    recordAction('explode');
    setExplodedCrystal((prev) => {
      const next = !prev;
      synthAudio.playPulse();
      showToast(next ? '3D Crystal: Exploded View' : '3D Crystal: Assembled');
      return next;
    });
  }, [recordAction, showToast]);

  const handleToggleWarp = useCallback(() => {
    recordAction('warp');
    setWarpMode((prev) => {
      const next = !prev;
      synthAudio.playWarp();
      showToast(next ? 'Hyperdrive Warp Engaged' : 'Hyperdrive Warp Disengaged');
      return next;
    });
  }, [recordAction, showToast]);

  const handleToggleXray = useCallback(() => {
    recordAction('xray');
    setXrayMode((prev) => {
      const next = !prev;
      synthAudio.playClick();
      showToast(next ? 'Holographic X-Ray Blueprint ON' : 'Holographic X-Ray OFF');
      return next;
    });
  }, [recordAction, showToast]);

  const handleToggleZeroGravity = useCallback(() => {
    recordAction('gravity');
    setZeroGravity((prev) => {
      const next = !prev;
      synthAudio.playChime(next ? 440 : 349.23);
      showToast(next ? 'Zero-Gravity Vortex Active' : 'Standard Orbital Gravity');
      return next;
    });
  }, [recordAction, showToast]);

  const handleMorphCrystal = useCallback(
    (explicitForm?: CrystalFormId) => {
      recordAction('morph');
      setCrystalForm((prev) => {
        const next = explicitForm ?? getNextCrystalForm(prev);
        synthAudio.playPulse();
        showToast(`3D Core Form: ${CRYSTAL_FORMS[next].label}`);
        return next;
      });
    },
    [recordAction, showToast]
  );

  const handlePulseCore = useCallback(() => {
    recordAction('pulse');
    setPulseSignal((prev) => prev + 1);
    synthAudio.playPulse();
  }, [recordAction]);

  const handleCycleSkybox = useCallback(() => {
    setSkyboxOverride((prev) => {
      const next = getNextSkyboxOverride(prev);
      synthAudio.playChime(next === 'auto' ? 493.88 : 587.33);
      showToast(`Celestial Sky: ${getSkyboxOverrideLabel(next)}`);
      return next;
    });
  }, [showToast]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      synthAudio.setEnabled(next);
      showToast(next ? 'Synth Audio & Cosmic Pad Enabled' : 'Synth Audio Muted');
      return next;
    });
  }, [showToast]);

  const handleToggleAutoTour = useCallback(() => {
    recordAction('tour');
    setAutoTourActive((prev) => {
      const next = !prev;
      synthAudio.playChime(next ? 523.25 : 392);
      showToast(next ? 'Guided Tour Started' : 'Guided Tour Stopped');
      return next;
    });
  }, [recordAction, showToast]);

  const handleOpenTechLab = useCallback(
    (tab: 'rover' | 'sentinel' = 'rover') => {
      closeOverlays();
      setTechLabTab(tab);
      setTechLabOpen(true);
      recordAction('lab');
      synthAudio.playClick();
    },
    [closeOverlays, recordAction]
  );

  const handleOpenHoloId = useCallback(() => {
    closeOverlays();
    setHoloIdOpen(true);
    recordAction('id_card');
    synthAudio.playClick();
  }, [closeOverlays, recordAction]);

  const handleOpenAchievements = useCallback(() => {
    closeOverlays();
    setAchievementsOpen(true);
    synthAudio.playClick();
  }, [closeOverlays]);

  const handleOpenTerminal = useCallback(() => {
    closeOverlays();
    setTerminalOpen(true);
    recordAction('terminal');
    synthAudio.playClick();
  }, [closeOverlays, recordAction]);

  const handleOpenChat = useCallback(() => {
    closeOverlays();
    setChatOpen(true);
    recordAction('chat');
    synthAudio.playClick();
  }, [closeOverlays, recordAction]);

  const handleOpenCommandPalette = useCallback(() => {
    closeOverlays();
    setCommandPaletteOpen(true);
    synthAudio.playClick();
  }, [closeOverlays]);

  // Hands-free Web Speech API Voice Command Engine
  const handleToggleVoice = useCallback(() => {
    if (voiceListening && speechRecRef.current) {
      speechRecRef.current.stop();
      setVoiceListening(false);
      return;
    }

    const SpeechRecognitionCtor =
      (window as unknown as {
        SpeechRecognition?: new () => BrowserSpeechRecognition;
        webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
      }).SpeechRecognition ||
      (window as unknown as {
        webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
      }).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      showToast('Voice API unavailable here — press ⌘K or ? for shortcuts');
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      speechRecRef.current = recognition;
      setVoiceListening(true);
      showToast('Listening... say "warp", "x-ray", "morph", "open lab", or "projects"');

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        const intent = parseVoiceCommand(transcript);
        showToast(intent.label);

        switch (intent.action) {
          case 'warp':
            handleToggleWarp();
            break;
          case 'xray':
            handleToggleXray();
            break;
          case 'explode':
            handleToggleExplode();
            break;
          case 'morph':
            handleMorphCrystal();
            break;
          case 'pulse':
            handlePulseCore();
            break;
          case 'lab':
            handleOpenTechLab('rover');
            break;
          case 'tour':
            handleToggleAutoTour();
            break;
          case 'terminal':
            handleOpenTerminal();
            break;
          case 'chat':
            handleOpenChat();
            break;
          case 'id_card':
            handleOpenHoloId();
            break;
          case 'theme':
            if (intent.payload) {
              handleSelectTheme(intent.payload as ThemePresetId);
            }
            break;
          case 'navigate':
            if (intent.payload) {
              handleNavigate(intent.payload);
            }
            break;
          default:
            break;
        }
      };

      recognition.onerror = () => {
        setVoiceListening(false);
        showToast('Voice recognition canceled or mic unavailable');
      };

      recognition.onend = () => {
        setVoiceListening(false);
      };

      recognition.start();
    } catch {
      setVoiceListening(false);
      showToast('Voice recognition unavailable in this browser');
    }
  }, [
    voiceListening,
    showToast,
    handleToggleWarp,
    handleToggleXray,
    handleToggleExplode,
    handleMorphCrystal,
    handlePulseCore,
    handleOpenTechLab,
    handleToggleAutoTour,
    handleOpenTerminal,
    handleOpenChat,
    handleOpenHoloId,
    handleSelectTheme,
    handleNavigate,
  ]);

  const handleTriggerShortcut = useCallback(
    (shortcutId: string) => {
      switch (shortcutId) {
        case 'warp':
          handleToggleWarp();
          break;
        case 'xray':
          handleToggleXray();
          break;
        case 'morph':
          handleMorphCrystal();
          break;
        case 'gravity':
          handleToggleZeroGravity();
          break;
        case 'lab':
          handleOpenTechLab('rover');
          break;
        case 'tour':
          handleToggleAutoTour();
          break;
        case 'id_card':
          handleOpenHoloId();
          break;
        case 'voice':
          handleToggleVoice();
          break;
        case 'explode':
          handleToggleExplode();
          break;
        case 'pulse':
          handlePulseCore();
          break;
        case 'terminal':
          handleOpenTerminal();
          break;
        case 'chat':
          handleOpenChat();
          break;
        default:
          break;
      }
    },
    [
      handleToggleWarp,
      handleToggleXray,
      handleMorphCrystal,
      handleToggleZeroGravity,
      handleOpenTechLab,
      handleToggleAutoTour,
      handleOpenHoloId,
      handleToggleVoice,
      handleToggleExplode,
      handlePulseCore,
      handleOpenTerminal,
      handleOpenChat,
    ]
  );

  // Global keyboard shortcuts & Konami Overdrive listener
  useEffect(() => {
    const KONAMI = [
      'ArrowUp',
      'ArrowUp',
      'ArrowDown',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'ArrowLeft',
      'ArrowRight',
      'b',
      'a',
    ];

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (commandPaletteOpen) {
          setCommandPaletteOpen(false);
        } else {
          handleOpenCommandPalette();
        }
        return;
      }

      if (isInput) return;

      // Secret Konami sequence check
      const expected = KONAMI[konamiCursorRef.current];
      if (e.key === expected || e.key.toLowerCase() === expected) {
        konamiCursorRef.current += 1;
        if (konamiCursorRef.current >= KONAMI.length) {
          konamiCursorRef.current = 0;
          triggerOverdrive('Konami Overdrive — Vir bhogya basundhara!');
          return;
        }
      } else {
        konamiCursorRef.current = e.key === KONAMI[0] ? 1 : 0;
      }

      // When Tech Lab Rover simulator is open, let WASD drive the rover instead of triggering W=Warp
      if (techLabOpen) return;

      if (e.key === '`') {
        e.preventDefault();
        if (terminalOpen) {
          setTerminalOpen(false);
        } else {
          handleOpenTerminal();
        }
      } else if (e.key === '?') {
        e.preventDefault();
        if (achievementsOpen) {
          setAchievementsOpen(false);
        } else {
          handleOpenAchievements();
        }
      } else if (e.metaKey || e.ctrlKey || e.altKey) {
        return;
      } else {
        const keyLower = e.key.toLowerCase();
        if (keyLower === 'h') {
          setDockCollapsed((prev) => !prev);
        } else if (keyLower === 'e') {
          handleToggleExplode();
        } else if (keyLower === 'p') {
          handlePulseCore();
        } else if (keyLower === 'w') {
          handleToggleWarp();
        } else if (keyLower === 'x') {
          handleToggleXray();
        } else if (keyLower === 'm') {
          handleMorphCrystal();
        } else if (keyLower === 'g') {
          handleToggleZeroGravity();
        } else if (keyLower === 'l') {
          handleOpenTechLab('rover');
        } else if (keyLower === 't') {
          handleToggleAutoTour();
        } else if (keyLower === 'i') {
          handleOpenHoloId();
        } else if (keyLower === 'v') {
          handleToggleVoice();
        } else if (keyLower === 'c') {
          handleOpenChat();
        } else if (keyLower === 's') {
          handleCycleSkybox();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    achievementsOpen,
    commandPaletteOpen,
    terminalOpen,
    techLabOpen,
    handleOpenAchievements,
    handleOpenChat,
    handleOpenCommandPalette,
    handleOpenHoloId,
    handleOpenTechLab,
    handleOpenTerminal,
    handleMorphCrystal,
    handlePulseCore,
    handleCycleSkybox,
    handleToggleAutoTour,
    handleToggleExplode,
    handleToggleVoice,
    handleToggleWarp,
    handleToggleXray,
    handleToggleZeroGravity,
    triggerOverdrive,
  ]);

  const handleOpenProjectFromLauncher = useCallback(
    (projectId: string) => {
      recordAction('project_jump');
      handleNavigate('projects');
      setExternalProjectId(projectId);
    },
    [handleNavigate, recordAction]
  );

  const handleAskAiAboutProject = useCallback(
    (project: ProjectItem) => {
      recordAction('chat');
      closeOverlays();
      setQueuedChatPrompt({
        id: Date.now(),
        text: `Walk me through the architecture, tech stack (${project.techStack.join(
          ', '
        )}), and key engineering highlights of ${project.title}.`,
      });
      setChatOpen(true);
      synthAudio.playClick();
    },
    [closeOverlays, recordAction]
  );

  const handleCopyEmail = useCallback(() => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(portfolioConfig.profile.email).catch(() => {});
    }
    synthAudio.playClick();
    showToast(`Copied ${portfolioConfig.profile.email}`);
  }, [showToast]);

  const handleLoadComplete = useCallback(() => {
    setLoaded(true);
    ScrollTrigger.refresh();
    syncScrollMetrics();
  }, [syncScrollMetrics]);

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

      {/* Custom Cursor (crosshair spark + orbital halo + comet trail) */}
      <CustomCursor disabled={reducedMotion || isMobile} />

      {/* Persistent Full-Screen 3D Spline Scroll Canvas */}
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
          crystalOrbitRef={crystalOrbitRef}
          activeIndex={activeIndex}
          isSoftwareGl={isSoftwareGl}
          isMobile={isMobile}
          prefersReducedMotion={reducedMotion}
          liteMode={false}
          themePreset={themePreset}
          skyboxOverride={skyboxOverride}
          explodedCrystal={explodedCrystal}
          warpMode={warpMode}
          xrayMode={xrayMode}
          crystalForm={crystalForm}
          zeroGravity={zeroGravity}
          pulseSignal={pulseSignal}
        />
      </Suspense>

      {/* Subtle Architectural HUD Grid Layer */}
      <div
        aria-hidden="true"
        className="hud-grid-overlay pointer-events-none fixed inset-0 z-[1] opacity-75"
      />

      {/* Floating Glass Navbar (Pure Dark Mode, No Mode Toggle) */}
      <Navbar
        activeSection={activeSection}
        scrolled={scrolled}
        scrollPercent={scrollPercent}
        onNavigate={handleNavigate}
      />

      {/* Autopilot Tour Active Floating Pill */}
      {autoTourActive && (
        <div className="fixed top-20 left-1/2 z-[85] -translate-x-1/2">
          <div
            data-testid="autopilot-banner"
            className="glass-panel flex items-center gap-2.5 rounded-full border border-cyan-400/45 px-3.5 py-1.5 font-mono-tabular text-[11px] text-cyan-200 shadow-lg"
          >
            <Navigation className="h-3.5 w-3.5 animate-pulse text-cyan-300" />
            <span>AUTOPILOT TOUR ACTIVE</span>
            <button
              type="button"
              data-testid="stop-autopilot-btn"
              onClick={() => setAutoTourActive(false)}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white hover:bg-rose-500/30 cursor-pointer"
            >
              <X className="h-3 w-3" />
              <span>Stop</span>
            </button>
          </div>
        </div>
      )}

      {/* Side Vertical Progress HUD + Clickable Mission Control Trigger */}
      <VerticalProgressHUD
        activeSection={activeSection}
        activeIndex={activeIndex}
        scrollPercent={scrollPercent}
        exploredCount={explorerProgress.visitedCount}
        explorerRank={explorerProgress.rankLabel}
        skyMoodLabel={activeSkyboxState.shortLabel}
        skyAccentColor={activeSkyboxState.eclipseRim}
        skyLocked={skyboxOverride !== 'auto'}
        onCycleSky={handleCycleSkybox}
        unlockedBadgesCount={achievements.unlockedCount}
        totalBadgesCount={achievements.totalCount}
        onOpenAchievements={handleOpenAchievements}
        onNavigate={handleNavigate}
      />

      {/* Collapsible Bottom 3D Studio Control Dock (collapsed by default) */}
      <SceneDock
        themePreset={themePreset}
        onSelectTheme={handleSelectTheme}
        explodedCrystal={explodedCrystal}
        onToggleExplode={handleToggleExplode}
        warpMode={warpMode}
        onToggleWarp={handleToggleWarp}
        xrayMode={xrayMode}
        onToggleXray={handleToggleXray}
        autoTourActive={autoTourActive}
        onToggleAutoTour={handleToggleAutoTour}
        voiceListening={voiceListening}
        onToggleVoice={handleToggleVoice}
        onPulseCore={handlePulseCore}
        skyboxOverride={skyboxOverride}
        onCycleSkybox={handleCycleSkybox}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenTechLab={() => handleOpenTechLab('rover')}
        onOpenCommandPalette={handleOpenCommandPalette}
        onOpenTerminal={handleOpenTerminal}
        onOpenChat={handleOpenChat}
        collapsed={dockCollapsed}
        onToggleCollapse={() => setDockCollapsed((prev) => !prev)}
      />

      {/* Cmd+K Command Palette */}
      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={handleNavigate}
        onOpenProject={handleOpenProjectFromLauncher}
        onSelectTheme={handleSelectTheme}
        onToggleExplode={handleToggleExplode}
        onToggleWarp={handleToggleWarp}
        onToggleXray={handleToggleXray}
        onToggleZeroGravity={handleToggleZeroGravity}
        onCycleCrystalForm={() => handleMorphCrystal()}
        onToggleAutoTour={handleToggleAutoTour}
        onToggleSound={handleToggleSound}
        onDownloadResume={handleDownloadResume}
        onOpenTechLab={() => handleOpenTechLab('rover')}
        onOpenHoloId={handleOpenHoloId}
        onOpenAchievements={handleOpenAchievements}
        onOpenTerminal={handleOpenTerminal}
        onOpenChat={handleOpenChat}
        onCopyEmail={handleCopyEmail}
        onOverdrive={() => triggerOverdrive()}
      />

      {/* Interactive ShuvamOS Developer Terminal */}
      <InteractiveTerminalModal
        open={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        onNavigate={handleNavigate}
        onOpenProject={handleOpenProjectFromLauncher}
        onSelectTheme={handleSelectTheme}
        onToggleExplode={handleToggleExplode}
        onToggleWarp={handleToggleWarp}
        onToggleXray={handleToggleXray}
        onMorphCrystal={handleMorphCrystal}
        onToggleZeroGravity={handleToggleZeroGravity}
        onToggleAutoTour={handleToggleAutoTour}
        onOpenTechLab={() => handleOpenTechLab('rover')}
        onOpenHoloId={handleOpenHoloId}
        onDownloadResume={handleDownloadResume}
        onOpenChat={handleOpenChat}
        onOverdrive={() => triggerOverdrive()}
      />

      {/* Live Engineering Tech Lab (ASTRA-X Rover & SENTINEL 1.0 URL Scanner) */}
      <TechLabModal
        open={techLabOpen}
        initialTab={techLabTab}
        onClose={() => setTechLabOpen(false)}
      />

      {/* 3D-Tilting Holographic Developer ID Pass */}
      <HolographicIdModal
        open={holoIdOpen}
        onClose={() => setHoloIdOpen(false)}
      />

      {/* Mission Control Explorer Badges & Shortcut Launcher */}
      <AchievementsModal
        open={achievementsOpen}
        onClose={() => setAchievementsOpen(false)}
        badges={achievements.badges}
        unlockedCount={achievements.unlockedCount}
        totalCount={achievements.totalCount}
        completionPct={achievements.completionPct}
        explorerRank={explorerProgress.rankLabel}
        onTriggerShortcut={handleTriggerShortcut}
      />

      {/* Multi-Turn Gemini Portfolio Assistant */}
      <GeminiChatModal
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        queuedPrompt={queuedChatPrompt}
        onClearQueuedPrompt={() => setQueuedChatPrompt(null)}
      />

      {/* Subtle Action Feedback Toast */}
      {toastMessage && (
        <div className="pointer-events-none fixed top-20 right-5 z-[90]">
          <div
            role="status"
            aria-live="polite"
            data-testid="action-toast"
            className="glass-panel rounded-xl px-4 py-2 font-mono-tabular text-xs text-cyan-200 shadow-lg"
          >
            {toastMessage}
          </div>
        </div>
      )}

      {/* Main Scroll Journey with IntersectionObserver Section Entrances */}
      <main ref={mainRef} className="relative z-10">
        <SectionReveal
          sectionId="hero"
          reducedMotion={reducedMotion}
          offsetPx={16}
        >
          <HeroSection
            onNavigate={handleNavigate}
            reducedMotion={reducedMotion}
            crystalOrbitRef={crystalOrbitRef}
            explodedCrystal={explodedCrystal}
            warpMode={warpMode}
            xrayMode={xrayMode}
            zeroGravity={zeroGravity}
            crystalForm={crystalForm}
            onPulseCore={handlePulseCore}
            onToggleExplode={handleToggleExplode}
            onToggleWarp={handleToggleWarp}
            onToggleXray={handleToggleXray}
            onToggleZeroGravity={handleToggleZeroGravity}
            onCycleCrystalForm={() => handleMorphCrystal()}
            onOpenTechLab={() => handleOpenTechLab('rover')}
          />
        </SectionReveal>
        <SectionReveal
          sectionId="about"
          reducedMotion={reducedMotion}
          offsetPx={24}
        >
          <AboutSection
            reducedMotion={reducedMotion}
            onOpenHoloId={handleOpenHoloId}
          />
        </SectionReveal>
        <SectionReveal
          sectionId="skills"
          reducedMotion={reducedMotion}
          offsetPx={24}
        >
          <SkillsSection
            reducedMotion={reducedMotion}
            onOpenProject={handleOpenProjectFromLauncher}
          />
        </SectionReveal>
        <SectionReveal
          sectionId="projects"
          reducedMotion={reducedMotion}
          offsetPx={24}
        >
          <ProjectsSection
            reducedMotion={reducedMotion}
            externalProjectId={externalProjectId}
            onClearExternalProject={() => setExternalProjectId(null)}
            onAskAiAboutProject={handleAskAiAboutProject}
            onOpenTechLab={handleOpenTechLab}
            onCompareOpened={() => recordAction('compare')}
          />
        </SectionReveal>
        <SectionReveal
          sectionId="experience"
          reducedMotion={reducedMotion}
          offsetPx={24}
        >
          <ExperienceSection reducedMotion={reducedMotion} />
        </SectionReveal>
        <SectionReveal
          sectionId="contact"
          reducedMotion={reducedMotion}
          offsetPx={24}
        >
          <ContactSection reducedMotion={reducedMotion} />
        </SectionReveal>
      </main>

      <Footer />
    </div>
  );
}

export default App;
