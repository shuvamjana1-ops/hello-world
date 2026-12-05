import React, { useState } from 'react';
import { Menu, Sparkles, X, ZapOff } from 'lucide-react';
import { portfolioConfig } from '../../config/portfolio.config';

interface NavbarProps {
  activeSection: string;
  scrolled: boolean;
  liteMode: boolean;
  onToggleLiteMode: () => void;
  onNavigate: (sectionId: string) => void;
}

/**
 * Floating glassmorphism navigation bar that shrinks cleanly on scroll,
 * highlights the active section, and provides a Lite Mode 3D toggle.
 */
export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  scrolled,
  liteMode,
  onToggleLiteMode,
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
        className={`glass-panel glass-noise mx-auto flex items-center justify-between gap-3 rounded-2xl transition-[max-width,padding] duration-300 ${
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

        {/* Desktop Links */}
        <ul className="hidden items-center gap-1 md:flex">
          {portfolioConfig.sections.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <li key={section.id} className="shrink-0">
                <a
                  href={`#${section.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(section.id);
                  }}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative inline-flex items-center whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium tracking-wide transition-colors lg:px-3 ${
                    isActive
                      ? 'bg-cyan-400/12 text-cyan-200 ring-1 ring-cyan-400/35'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span className="mr-1.5 font-mono-tabular text-[10px] text-cyan-400/70">
                    {section.indexLabel}
                  </span>
                  {section.label}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Right Controls: Lite Mode Toggle + Mobile Menu */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            data-testid="lite-mode-toggle"
            aria-pressed={liteMode}
            onClick={onToggleLiteMode}
            title={
              liteMode
                ? 'Lite Mode active (3D disabled). Click to enable full 3D scene.'
                : 'Disable 3D canvas and heavy blur for low-end devices.'
            }
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              liteMode
                ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                : 'border-white/15 bg-white/[0.05] text-slate-200 hover:border-cyan-300/50 hover:text-white'
            }`}
          >
            {liteMode ? (
              <ZapOff className="h-3.5 w-3.5 text-violet-300" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            )}
            <span>{liteMode ? 'Lite: ON' : 'Lite Mode'}</span>
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-slate-200 hover:border-cyan-300/40 hover:text-white md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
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
