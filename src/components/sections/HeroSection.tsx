import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Check, Download, MapPin } from 'lucide-react';
import { portfolioConfig } from '../../config/portfolio.config';
import { buildResumePlainText } from '../../utils/portfolioLogic';
import { MagneticButton } from '../ui/MagneticButton';

interface HeroSectionProps {
  onNavigate: (sectionId: string) => void;
  reducedMotion: boolean;
}

/**
 * Section 01 — Hero
 * Asymmetric glass-and-type stage: left column showcases staggered display typography
 * and magnetic glass CTAs while the right side frames the refractive 3D crystal.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  reducedMotion,
}) => {
  const { profile } = portfolioConfig;
  const [downloaded, setDownloaded] = useState(false);

  const nameWords = profile.name.split(' ');

  const handleDownloadResume = () => {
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

    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <section
      id="hero"
      data-testid="section-hero"
      className="relative flex min-h-screen items-center px-5 pt-28 pb-32 sm:px-8 sm:pb-24 lg:px-12"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-12">
        {/* Left Content Column */}
        <div className="relative z-10 lg:col-span-6">
          {/* Restraint HUD Kicker */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono-tabular text-[11px] tracking-[0.22em] text-cyan-300/90 uppercase"
          >
            <span>01 // PORTFOLIO</span>
            <span className="h-px w-8 bg-cyan-400/40" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <MapPin className="h-3.5 w-3.5 text-cyan-300" />
              {profile.location}
            </span>
          </motion.div>

          {/* Staggered Display Name */}
          <h1 className="font-display text-5xl leading-[1.02] font-bold tracking-[-0.03em] text-white sm:text-6xl lg:text-7xl">
            {nameWords.map((word, index) => (
              <span key={word} className="mr-4 inline-block overflow-hidden align-bottom">
                <motion.span
                  className={`inline-block ${
                    index === 1
                      ? 'bg-gradient-to-r from-white via-cyan-200 to-violet-300 bg-clip-text text-transparent'
                      : 'text-white'
                  }`}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, y: 42, filter: 'blur(8px)' }
                  }
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.72,
                    delay: 0.08 + index * 0.14,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          {/* Role & Tagline */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 space-y-3"
          >
            <p className="font-heading text-lg font-medium text-cyan-200 sm:text-xl">
              {profile.role}
            </p>
            <p className="max-w-lg text-base leading-relaxed text-slate-300 sm:text-lg">
              {profile.tagline}
            </p>
            <p className="max-w-lg text-sm leading-relaxed text-slate-400">
              {profile.heroSummary}
            </p>
          </motion.div>

          {/* Magnetic Glass CTAs */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.44, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <MagneticButton
              variant="primary"
              testId="hero-view-projects-btn"
              onClick={() => onNavigate('projects')}
            >
              <span>View Projects</span>
              <ArrowUpRight className="h-4 w-4" />
            </MagneticButton>

            <MagneticButton
              variant="glass"
              testId="hero-download-resume-btn"
              onClick={handleDownloadResume}
            >
              {downloaded ? (
                <>
                  <Check className="h-4 w-4 text-cyan-300" />
                  <span>Resume Downloaded</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 text-cyan-300" />
                  <span>Download Resume</span>
                </>
              )}
            </MagneticButton>
          </motion.div>

          {/* Compact Authentic Identity Strip */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.62 }}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-xs text-slate-400"
          >
            <span>
              <strong className="font-medium text-slate-200">JIS University</strong> · B.Tech 1st Year
            </span>
            <span>
              <strong className="font-medium text-slate-200">Medha Sandhani</strong> · Tech Lead
            </span>
            <span>
              <strong className="font-medium text-slate-200">GitHub</strong> · 7 Repositories
            </span>
          </motion.div>
        </div>

        {/* Right Side Stage — Open for the 3D Refractive Glass Crystal Centerpiece */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden min-h-[380px] lg:col-span-5 lg:block"
        />
      </div>

      {/* Bottom Scroll Cue */}
      <motion.button
        type="button"
        onClick={() => onNavigate('about')}
        aria-label="Scroll to About section"
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.75 }}
        className="group absolute bottom-20 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 font-mono-tabular text-[10px] tracking-[0.26em] text-slate-400 uppercase transition-colors hover:text-cyan-300 sm:flex cursor-pointer"
      >
        <span>Scroll</span>
        <span className="flex h-8 w-5 items-start justify-center rounded-full border border-white/25 p-1">
          <ArrowDown className="h-3 w-3 text-cyan-300 transition-transform duration-300 group-hover:translate-y-1" />
        </span>
      </motion.button>
    </section>
  );
};
