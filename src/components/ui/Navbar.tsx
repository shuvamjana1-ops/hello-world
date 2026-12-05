import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { portfolioConfig } from '../../config/portfolio.config';

interface NavbarProps {
  activeSection: string;
  scrolled: boolean;
  scrollPercent?: number;
  onNavigate: (sectionId: string) => void;
}

/**
 * Floating dark glassmorphism navigation bar that shrinks cleanly on scroll,
 * glides an active cyan highlight pill across sections, and tracks scroll progress.
 */
export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  scrolled,
  scrollPercent = 0,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[padding] duration-300 ${
        scrolled ? 'px-3 pt-2.5 sm:px-6' : 'px-4 pt-4 sm:px-8 sm:pt-5'
      }`}
    >
      <nav
        data-testid="floating-navbar"
        data-scrolled={scrolled ? 'true' : 'false'}
        aria-label="Primary navigation"
        className={`glass-panel glass-noise relative mx-auto flex items-center justify-between gap-3 overflow-hidden rounded-2xl transition-[max-width,padding] duration-300 ${
          scrolled
            ? 'max-w-5xl px-4 py-2 sm:px-5'
            : 'max-w-6xl px-5 py-3 sm:px-6'
        }`}
      >
        {/* Brand Identity */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('hero');
          }}
          className="group flex shrink-0 items-center gap-3 rounded-lg focus-visible:outline-cyan-300"
        >
          <img
            src={portfolioConfig.profile.photoUrl}
            alt={portfolioConfig.profile.name}
            className="h-8 w-8 shrink-0 rounded-lg object-cover object-top ring-1 ring-cyan-300/45 transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex flex-col whitespace-nowrap">
            <span className="font-display text-xs font-semibold tracking-[0.2em] text-white sm:text-sm">
              {portfolioConfig.profile.brandMark}
            </span>
            <span className="hidden font-mono-tabular text-[10px] tracking-[0.14em] text-cyan-300/80 lg:inline">
              B.TECH · FULL-STACK & IOT
            </span>
          </div>
        </a>

        {/* Desktop Links with Gliding Active Indicator */}
        <ul className="hidden items-center gap-1 md:flex">
          {portfolioConfig.sections.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <li key={section.id} className="relative shrink-0">
                <a
                  href={`#${section.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(section.id);
                  }}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative z-10 inline-flex items-center whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium tracking-wide transition-colors lg:px-3 ${
                    isActive
                      ? 'text-cyan-100'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-cyan-400/14 ring-1 ring-cyan-400/45 shadow-[0_0_16px_rgba(34,211,238,0.22)]"
                    />
                  )}
                  <span className="mr-1.5 font-mono-tabular text-[10px] text-cyan-400/75">
                    {section.indexLabel}
                  </span>
                  {section.label}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Mobile Menu Toggle */}
        <div className="flex shrink-0 items-center md:hidden">
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-slate-200 hover:border-cyan-300/40 hover:text-white cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {/* Razor-thin bottom scroll laser progress */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-white/[0.04]"
        >
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 transition-[width] duration-150"
            style={{ width: `${Math.min(100, Math.max(2, scrollPercent))}%` }}
          />
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="glass-panel glass-noise mx-auto mt-2 max-w-6xl rounded-2xl p-3 md:hidden">
          <ul className="grid grid-cols-2 gap-2">
            {portfolioConfig.sections.map((section) => {
              const isActive = activeSection === section.id;
              return (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(section.id);
                    }}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-cyan-400/15 text-cyan-200 ring-1 ring-cyan-400/40'
                        : 'bg-white/[0.03] text-slate-300 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    <span>{section.label}</span>
                    <span className="font-mono-tabular text-[10px] text-cyan-400/75">
                      {section.indexLabel}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </header>
  );
};
