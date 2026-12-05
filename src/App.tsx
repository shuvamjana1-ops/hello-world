import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { portfolioConfig } from './config/portfolio.config';
import { computeScrollSectionState } from './utils/portfolioLogic';
import { detectSoftwareWebGL } from './utils/webglDetector';
import { CustomCursor } from './components/ui/CustomCursor';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { Navbar } from './components/ui/Navbar';
import { Footer } from './components/ui/Footer';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { ContactSection } from './components/sections/ContactSection';

const SceneCanvas = lazy(() =>
  import('./components/three/SceneCanvas').then((mod) => ({
    default: mod.SceneCanvas,
  }))
);

const SECTION_IDS = ['hero', ...portfolioConfig.navigation.map((n) => n.id)];

export default function App() {
  const [isSoftwareGl, setIsSoftwareGl] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [loaded, setLoaded] = useState(false);

  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const swGl = detectSoftwareWebGL();
    setIsSoftwareGl(swGl);
    document.documentElement.dataset.softwareGl = swGl ? 'true' : 'false';

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    motionQuery.addEventListener('change', onMotionChange);

    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile, { passive: true });

    return () => {
      motionQuery.removeEventListener('change', onMotionChange);
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  useEffect(() => {
    const updateScrollState = () => {
      const sectionMetrics = SECTION_IDS.map((id) => {
        const el = document.getElementById(id);
        return {
          id,
          top: el ? el.offsetTop : 0,
        };
      });

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const { activeId, progress } = computeScrollSectionState(
        window.scrollY,
        sectionMetrics,
        maxScroll,
        window.innerHeight
      );

      scrollProgressRef.current = progress;
      setActiveSection((prev) => (prev === activeId ? prev : activeId));
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, []);

  const handleNavigate = useCallback(
    (id: string) => {
      const target = document.getElementById(id);
      if (!target) return;
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [prefersReducedMotion]
  );

  const handleLoaderComplete = useCallback(() => {
    setLoaded(true);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative min-h-screen bg-[#040714] text-slate-100"
        data-loaded={loaded ? 'true' : 'false'}
      >
        <LoadingScreen
          onComplete={handleLoaderComplete}
          prefersReducedMotion={prefersReducedMotion}
        />

        <CustomCursor prefersReducedMotion={prefersReducedMotion} />

        {/* Fullscreen Scroll-Driven 3D Background Canvas */}
        <Suspense
          fallback={
            <div
              aria-hidden="true"
              className="fixed inset-0 z-0 bg-[#040714]"
            />
          }
        >
          <SceneCanvas
            scrollProgressRef={scrollProgressRef}
            isSoftwareGl={isSoftwareGl}
            isMobile={isMobile}
            prefersReducedMotion={prefersReducedMotion}
          />
        </Suspense>

        {/* Subtle HUD Grid & Scanline Atmosphere Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[1] hud-grid-overlay hud-scanlines opacity-65"
        />

        <Navbar activeSection={activeSection} onNavigate={handleNavigate} />

        <main data-active-section={activeSection}>
          <HeroSection
            onNavigate={handleNavigate}
            prefersReducedMotion={prefersReducedMotion}
          />
          <AboutSection prefersReducedMotion={prefersReducedMotion} />
          <SkillsSection
            isSoftwareGl={isSoftwareGl}
            prefersReducedMotion={prefersReducedMotion}
          />
          <ProjectsSection prefersReducedMotion={prefersReducedMotion} />
          <ExperienceSection prefersReducedMotion={prefersReducedMotion} />
          <ContactSection prefersReducedMotion={prefersReducedMotion} />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
