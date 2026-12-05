import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock, Copy, Download, Shield, X } from 'lucide-react';
import { portfolioConfig } from '../../config/portfolio.config';

interface HolographicIdModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Interactive 3D-tilting Holographic Developer Identity Pass for Shuvam Jana
 * featuring iridescent specular sheen, live IST local clock, geometric matrix code,
 * and one-click vCard (.vcf) export.
 */
export const HolographicIdModal: React.FC<HolographicIdModalProps> = ({
  open,
  onClose,
}) => {
  const { profile } = portfolioConfig;
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const [istTime, setIstTime] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const formatIst = () => {
      try {
        return new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }).format(new Date());
      } catch {
        return new Date().toLocaleTimeString();
      }
    };
    setIstTime(formatIst());
    const id = window.setInterval(() => setIstTime(formatIst()), 1000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handleDownloadVCard = () => {
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${profile.name}`,
      `TITLE:${profile.role}`,
      'ORG:JIS University;Medha Sandhani Quiz Organization',
      `EMAIL;TYPE=INTERNET:${profile.email}`,
      `TEL;TYPE=CELL:${profile.phone}`,
      `URL:${profile.github}`,
      `NOTE:${profile.motto}`,
      'END:VCARD',
    ].join('\n');
    const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Shuvam_Jana.vcf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopyProfile = () => {
    const text = `${profile.name} — ${profile.role}\nEmail: ${profile.email}\nGitHub: ${profile.github}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  // Deterministic geometric matrix pattern representing GitHub profile badge
  const qrCells = Array.from({ length: 49 }, (_, i) => {
    const row = Math.floor(i / 7);
    const col = i % 7;
    const isCorner =
      (row < 2 && col < 2) ||
      (row < 2 && col > 4) ||
      (row > 4 && col < 2);
    const active = isCorner || ((i * 13 + row * 7 + col * 5) % 3 !== 0);
    return { row, col, active };
  });

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          data-testid="holographic-id-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[96] flex items-center justify-center bg-[#04060d]/85 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Shuvam Jana Holographic Developer Pass"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md"
          >
            {/* 3D Tilt Holographic Pass Container */}
            <div
              onMouseMove={handleMove}
              onMouseLeave={() =>
                setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })
              }
              style={{
                transform: `perspective(1000px) rotateX(${tilt.rx.toFixed(
                  2
                )}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
                transition: tilt.active
                  ? 'transform 80ms ease-out'
                  : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="relative overflow-hidden rounded-3xl border border-cyan-300/35 bg-gradient-to-br from-[#0e1938] via-[#070c1b] to-[#120d29] p-6 shadow-[0_30px_80px_-20px_rgba(34,211,238,0.38)] will-change-transform"
            >
              {/* Iridescent Foil Reflection Layer */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                style={{
                  opacity: tilt.active ? 0.9 : 0.35,
                  background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(34,211,238,0.26), rgba(139,92,246,0.14) 42%, transparent 72%)`,
                }}
              />

              {/* Top Strip */}
              <div className="relative z-10 flex items-center justify-between border-b border-white/12 pb-3.5">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-cyan-300" />
                  <span className="font-mono-tabular text-[10px] tracking-[0.22em] text-cyan-200 uppercase">
                    DEVELOPER ACCESS PASS
                  </span>
                </div>
                <button
                  type="button"
                  data-testid="close-holo-id-btn"
                  onClick={onClose}
                  aria-label="Close Holographic ID Pass"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-slate-200 hover:border-cyan-300/60 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Identity Row */}
              <div className="relative z-10 mt-5 flex items-center gap-4">
                <img
                  src={profile.photoUrl}
                  alt={profile.name}
                  className="h-20 w-20 rounded-2xl object-cover object-top ring-2 ring-cyan-300/50"
                />
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-bold tracking-tight text-white">
                    {profile.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-cyan-200">
                    {profile.role}
                  </p>
                  <p className="mt-1 font-mono-tabular text-[10px] text-violet-300">
                    JIS University · Medha Sandhani Tech Lead
                  </p>
                </div>
              </div>

              {/* Metadata & Matrix Badge */}
              <div className="relative z-10 mt-5 grid grid-cols-12 items-center gap-3 rounded-2xl border border-white/10 bg-[#050814]/75 p-3.5">
                <div className="col-span-8 space-y-1.5 font-mono-tabular text-[11px]">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>BASE</span>
                    <span className="text-slate-100">{profile.location}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>IST CLOCK</span>
                    <span
                      data-testid="holo-ist-clock"
                      className="inline-flex items-center gap-1 text-cyan-200"
                    >
                      <Clock className="h-3 w-3" />
                      {istTime}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>REPOS</span>
                    <span className="text-slate-100">7 Public · 4 Live</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>MOTTO</span>
                    <span className="truncate text-violet-200">{profile.motto}</span>
                  </div>
                </div>

                {/* Geometric Identity Matrix */}
                <div className="col-span-4 flex justify-end">
                  <svg
                    viewBox="0 0 70 70"
                    className="h-16 w-16 rounded-lg border border-cyan-400/35 bg-[#040712] p-1"
                    aria-hidden="true"
                  >
                    {qrCells.map((cell, idx) =>
                      cell.active ? (
                        <rect
                          key={idx}
                          x={cell.col * 10 + 1}
                          y={cell.row * 10 + 1}
                          width="8"
                          height="8"
                          rx="1.5"
                          fill={idx % 3 === 0 ? '#22D3EE' : '#e2e8f0'}
                        />
                      ) : null
                    )}
                  </svg>
                </div>
              </div>

              {/* Actions */}
              <div className="relative z-10 mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  data-testid="holo-download-vcard-btn"
                  onClick={handleDownloadVCard}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] px-3.5 py-2.5 text-xs font-semibold text-[#05070F] hover:opacity-95 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Save vCard (.vcf)</span>
                </button>
                <button
                  type="button"
                  data-testid="holo-copy-profile-btn"
                  onClick={handleCopyProfile}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-xs font-medium text-slate-100 hover:border-cyan-300/55 hover:text-white cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-cyan-300" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-cyan-300" />
                      <span>Copy Card</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
