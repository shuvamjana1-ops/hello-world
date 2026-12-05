import React from 'react';
import { portfolioConfig } from '../../config/portfolio.config';

interface VerticalProgressHUDProps {
  activeSection: string;
  activeIndex: number;
  scrollPercent: number;
  liteMode: boolean;
  onNavigate: (sectionId: string) => void;
}

/**
 * Side vertical progress indicator with clickable section dots and minimal HUD readouts
 * (scroll %, section index 01/06, and subtle 3D/Lite status label).
 */
export const VerticalProgressHUD: React.FC<VerticalProgressHUDProps> = ({
  activeSection,
  activeIndex,
  scrollPercent,
  liteMode,
  onNavigate,
}) => {
  const totalSections = portfolioConfig.sections.length;
  const activeLabel = String(activeIndex + 1).padStart(2, '0');
  const totalLabel = String(totalSections).padStart(2, '0');

  return (
    <aside
      data-testid="vertical-progress-hud"
      aria-label="Scroll progress and section navigation"
      className="fixed top-1/2 right-4 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 lg:flex xl:right-6"
    >
      {/* Top index readout */}
      <div className="flex flex-col items-end font-mono-tabular text-[10px] tracking-[0.2em] text-slate-400">
        <span data-testid="hud-section-index" className="text-cyan-300">
          {activeLabel} / {totalLabel}
        </span>
        <span data-testid="hud-scroll-percent">
          {String(scrollPercent).padStart(3, '0')}%
        </span>
      </div>

      {/* Track + clickable dots */}
      <div className="relative flex flex-col items-end gap-3 py-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 right-[5px] w-px bg-white/15"
        >
          <div
            className="w-full bg-gradient-to-b from-[#22D3EE] to-[#8B5CF6] transition-[height] duration-150"
            style={{ height: `${Math.min(100, Math.max(4, scrollPercent))}%` }}
          />
        </div>

        {portfolioConfig.sections.map((section) => {
          const isActive = activeSection === section.id;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onNavigate(section.id)}
              aria-label={`Jump to ${section.label} section`}
              aria-current={isActive ? 'step' : undefined}
              className="group relative flex items-center gap-2.5 py-0.5 cursor-pointer"
            >
              <span
                className={`font-mono-tabular text-[10px] tracking-[0.18em] uppercase transition-all duration-200 ${
                  isActive
                    ? 'translate-x-0 text-cyan-200 opacity-100'
                    : 'translate-x-1 text-slate-400 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                }`}
              >
                {section.label}
              </span>

              <span
                className={`relative z-10 block rounded-full transition-all duration-200 ${
                  isActive
                    ? 'h-3 w-3 bg-[#22D3EE] shadow-[0_0_12px_rgba(34,211,238,0.9)] ring-2 ring-cyan-300/40'
                    : 'h-2.5 w-2.5 border border-white/35 bg-[#05070F] group-hover:border-cyan-300'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Minimal status label */}
      <div className="font-mono-tabular text-[9px] tracking-[0.22em] text-slate-500 uppercase">
        {liteMode ? 'LITE · 2D' : 'SPLINE · 60FPS'}
      </div>
    </aside>
  );
};
