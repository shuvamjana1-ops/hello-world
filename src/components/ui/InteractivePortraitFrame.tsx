import React, { useState } from 'react';
import { ArrowUpRight, Layers, MapPin, User, X } from 'lucide-react';
import { portfolioConfig } from '../../config/portfolio.config';

interface InteractivePortraitFrameProps {
  onNavigate: (id: string) => void;
  prefersReducedMotion: boolean;
}

export const InteractivePortraitFrame: React.FC<InteractivePortraitFrameProps> = ({
  onNavigate,
  prefersReducedMotion,
}) => {
  const [imgError, setImgError] = useState(false);
  const [showDossier, setShowDossier] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 30, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: Number(((0.5 - normY) * 12).toFixed(2)),
      rotateY: Number(((normX - 0.5) * 12).toFixed(2)),
      glareX: Math.round(normX * 100),
      glareY: Math.round(normY * 100),
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 30, active: false });
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[390px] lg:max-w-[410px]"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Subtle architectural backing plate for real 3D depth separation */}
      <div
        aria-hidden="true"
        style={
          prefersReducedMotion
            ? undefined
            : {
                transform: `translate3d(${-tilt.rotateY * 0.7}px, ${tilt.rotateX * 0.7}px, 0)`,
                transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
              }
        }
        className="pointer-events-none absolute -inset-2.5 rounded-[22px] border border-slate-500/20 bg-[#070d20]/40"
      />

      {/* Interactive Tilting Portrait Card */}
      <div
        style={
          prefersReducedMotion
            ? undefined
            : {
                transform: `perspective(1100px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                transition: tilt.active
                  ? 'transform 90ms linear'
                  : 'transform 340ms cubic-bezier(0.16, 1, 0.3, 1)',
              }
        }
        className="relative hud-glass hud-brackets rounded-2xl p-2.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#070d20] border border-slate-600/35">
          {!imgError ? (
            <img
              src={portfolioConfig.profile.photoUrl}
              alt={`Portrait of ${portfolioConfig.profile.name}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      transform: tilt.active
                        ? `scale(1.045) translate3d(${tilt.rotateY * 0.45}px, ${-tilt.rotateX * 0.45}px, 0)`
                        : 'scale(1.01)',
                      transition: tilt.active
                        ? 'transform 120ms linear'
                        : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }
              }
              className="h-full w-full object-cover object-top select-none"
            />
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center gap-3 bg-[#09122e] p-6 text-center">
              <User className="w-12 h-12 text-cyan-300" />
              <span className="font-display text-sm font-semibold text-slate-200">
                {portfolioConfig.profile.name}
              </span>
            </div>
          )}

          {/* Optical Glass Sheen Tracking Cursor */}
          {!prefersReducedMotion && (
            <div
              aria-hidden="true"
              style={{
                opacity: tilt.active ? 0.55 : 0,
                background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(224, 242, 254, 0.28), rgba(34, 211, 238, 0.08) 38%, transparent 68%)`,
                transition: 'opacity 240ms ease',
              }}
              className="pointer-events-none absolute inset-0 z-10"
            />
          )}

          {/* Top-right Interactive Profile Toggle */}
          <div className="absolute top-3 right-3 z-30">
            <button
              type="button"
              onClick={() => setShowDossier((prev) => !prev)}
              aria-expanded={showDossier}
              aria-label={showDossier ? 'Show portrait photo' : 'Inspect quick profile facts'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300/25 bg-[#050814]/85 px-3 py-2 text-xs font-medium text-slate-100 hover:border-cyan-300/75 hover:text-cyan-200 transition-colors cursor-pointer whitespace-nowrap shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
            >
              {showDossier ? (
                <>
                  <X className="w-3.5 h-3.5 text-cyan-300" />
                  <span>View Photo</span>
                </>
              ) : (
                <>
                  <Layers className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Quick Profile</span>
                </>
              )}
            </button>
          </div>

          {/* Clickable Transparent Surface to Toggle Dossier when Closed */}
          {!showDossier && (
            <button
              type="button"
              onClick={() => setShowDossier(true)}
              aria-label="Open Shuvam Jana quick profile overlay"
              className="absolute inset-0 z-20 cursor-pointer bg-transparent focus-visible:outline-none"
            />
          )}

          {/* Clean Bottom Portrait Caption (Photo Mode) */}
          <div
            className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#050814]/95 via-[#050814]/70 to-transparent p-5 pt-12 transition-opacity duration-200 pointer-events-none ${
              showDossier ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <div className="font-display text-base font-bold text-white tracking-wide">
                  {portfolioConfig.profile.name}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  <span className="truncate">{portfolioConfig.profile.location}</span>
                  <span aria-hidden="true" className="text-slate-500">
                    ·
                  </span>
                  <span className="text-cyan-200 truncate">Martial Artist</span>
                </div>
              </div>
              <span className="text-[11px] font-medium text-slate-300/90 shrink-0">
                Tap photo
              </span>
            </div>
          </div>

          {/* Interactive Dossier Overlay */}
          <div
            aria-hidden={!showDossier}
            className={`absolute inset-0 z-20 bg-[#050814]/92 p-5 pt-16 flex flex-col justify-between transition-[opacity,transform] duration-250 ${
              showDossier
                ? 'opacity-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 translate-y-3 pointer-events-none'
            }`}
          >
            <div className="space-y-4">
              <div className="space-y-1 border-b border-slate-700/60 pb-3">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-cyan-300 uppercase">
                  Profile Snapshot
                </p>
                <h2 className="font-display text-lg font-bold text-white">
                  {portfolioConfig.profile.name}
                </h2>
                <p className="text-xs text-slate-400">
                  {portfolioConfig.profile.tagline}
                </p>
              </div>

              <dl className="space-y-3">
                {portfolioConfig.profile.portraitQuickFacts.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex flex-col gap-0.5 border-l border-cyan-400/40 pl-3"
                  >
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      {fact.label}
                    </dt>
                    <dd className="text-xs sm:text-sm font-medium text-slate-100 leading-snug">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="pt-3 border-t border-slate-700/60 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowDossier(false);
                  onNavigate('experience');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-300 px-3.5 py-2 text-xs font-semibold text-[#050814] hover:bg-cyan-200 transition-colors cursor-pointer"
              >
                <span>View Full Timeline</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setShowDossier(false)}
                className="rounded-lg border border-slate-600/70 px-3 py-2 text-xs font-medium text-slate-300 hover:border-cyan-300/70 hover:text-white transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
