import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Compass, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import { portfolioConfig } from '../../config/portfolio.config';
import { InteractivePortraitFrame } from '../ui/InteractivePortraitFrame';
import { MagneticButton } from '../ui/MagneticButton';

interface HeroSectionProps {
  onNavigate: (id: string) => void;
  prefersReducedMotion: boolean;
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  prefersReducedMotion,
}) => {
  const fullName = portfolioConfig.profile.name;
  const [displayName, setDisplayName] = useState(prefersReducedMotion ? fullName : '');

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayName(fullName);
      return;
    }

    let step = 0;
    const totalSteps = fullName.length * 2;
    const timer = window.setInterval(() => {
      step += 1;
      const revealedCount = Math.floor(step / 2);
      const next = fullName
        .split('')
        .map((char, idx) => {
          if (char === ' ') return ' ';
          if (idx < revealedCount) return char;
          if (idx === revealedCount) {
            return SCRAMBLE_CHARS[(step + idx) % SCRAMBLE_CHARS.length];
          }
          return '';
        })
        .join('');

      setDisplayName(next);

      if (step >= totalSteps) {
        setDisplayName(fullName);
        window.clearInterval(timer);
      }
    }, 45);

    return () => window.clearInterval(timer);
  }, [fullName, prefersReducedMotion]);

  return (
    <section
      id="hero"
      className="relative z-10 min-h-screen flex flex-col justify-between px-6 pt-28 pb-10 mx-auto max-w-6xl"
    >
      <div className="my-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Editorial Introduction & Standout CTAs */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-7 space-y-6"
        >
          {/* Unboxed Role & Location Kicker */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium text-cyan-300 tracking-wide">
            <span>{portfolioConfig.profile.role}</span>
            <span aria-hidden="true" className="text-slate-500">
              ·
            </span>
            <span className="text-slate-300">{portfolioConfig.profile.location}</span>
          </div>

          {/* Main Name with Typewriter/Scramble Reveal */}
          <h1
            aria-label={fullName}
            className="font-display text-4xl sm:text-6xl lg:text-[64px] font-extrabold tracking-tight text-white leading-[1.05] text-balance min-h-[1.1em]"
          >
            <span className="bg-gradient-to-b from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
              {displayName || fullName}
            </span>
          </h1>

          {/* Tagline & Secondary Discipline */}
          <div className="space-y-1.5">
            <p className="font-display text-sm sm:text-base tracking-[0.2em] text-cyan-300 uppercase">
              {portfolioConfig.profile.tagline}
            </p>
            <p className="text-xs sm:text-sm font-medium text-slate-400 tracking-wide">
              {portfolioConfig.profile.secondaryRole}
            </p>
          </div>

          {/* Concise Authentic Summary */}
          <p className="max-w-xl text-base sm:text-lg text-slate-300 leading-relaxed">
            {portfolioConfig.profile.heroSummary}
          </p>

          {/* Standout Primary CTA & Tactile Secondary Actions */}
          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <MagneticButton
              variant="primary"
              size="lg"
              onClick={() => onNavigate('projects')}
              prefersReducedMotion={prefersReducedMotion}
            >
              <span>Explore Projects</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </MagneticButton>

            <MagneticButton
              variant="secondary"
              size="lg"
              onClick={() => onNavigate('experience')}
              prefersReducedMotion={prefersReducedMotion}
            >
              <Compass className="w-4 h-4 text-cyan-300" />
              <span>View Timeline</span>
            </MagneticButton>

            <MagneticButton
              variant="subtle"
              size="lg"
              onClick={() => onNavigate('contact')}
              prefersReducedMotion={prefersReducedMotion}
            >
              <Mail className="w-4 h-4 text-slate-300 group-hover:text-cyan-300 transition-colors" />
              <span>Contact</span>
            </MagneticButton>
          </div>
        </motion.div>

        {/* Right Column: Interactive 3D-Tilting Portrait Centerpiece */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="lg:col-span-5"
        >
          <InteractivePortraitFrame
            onNavigate={onNavigate}
            prefersReducedMotion={prefersReducedMotion}
          />
        </motion.div>
      </div>

      {/* Scroll Prompt */}
      <div className="flex justify-center pt-8">
        <button
          type="button"
          onClick={() => onNavigate('about')}
          className="group inline-flex flex-col items-center gap-2 text-xs font-medium tracking-[0.18em] text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="w-4 h-4 text-cyan-300 group-hover:translate-y-1 transition-transform" />
        </button>
      </div>
    </section>
  );
};
