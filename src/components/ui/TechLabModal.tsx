import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Cpu,
  ExternalLink,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  ROVER_OBSTACLES,
  analyzeUrlSentinel,
  computeUltrasonicDistance,
  stepRoverSimulation,
  type RoverState,
} from '../../utils/futuristicFeatures';
import { synthAudio } from '../../utils/synthAudio';
import { GlassCard } from './GlassCard';

interface TechLabModalProps {
  open: boolean;
  initialTab?: 'rover' | 'sentinel';
  onClose: () => void;
}

const INITIAL_ROVER: RoverState = {
  x: 0,
  y: 0,
  headingDeg: 0,
  speed: 0,
  batteryPct: 96,
  ultrasonicCm: computeUltrasonicDistance(0, 0, 0),
  imuPitchDeg: 0.4,
  imuRollDeg: -0.2,
  watchdogOk: true,
  packetSeq: 101,
};

const SENTINEL_PRESETS = [
  {
    label: 'Safe GitHub',
    url: 'https://github.com/shuvamjana1-ops/SENTINEL_1.0',
  },
  {
    label: 'Suspicious Redirect',
    url: 'http://portal-login-check.example.xyz/auth?redirect=https://other.site',
  },
  {
    label: 'High-Risk Phishing',
    url: 'http://secure-paypal-verify-login.account.evil.xyz:8080/update.exe?next=http://192.168.1.9',
  },
];

/**
 * Interactive Live Engineering Sandbox grounded in Shuvam Jana's authentic builds:
 * 1) ASTRA-X Rover Telemetry & Ultrasonic Radar Simulator
 * 2) SENTINEL 1.0 Explainable 13-Rule URL Threat Inspector
 */
export const TechLabModal: React.FC<TechLabModalProps> = ({
  open,
  initialTab = 'rover',
  onClose,
}) => {
  const [tab, setTab] = useState<'rover' | 'sentinel'>(initialTab);
  const [rover, setRover] = useState<RoverState>(INITIAL_ROVER);
  const [trail, setTrail] = useState<Array<{ x: number; y: number }>>([{ x: 0, y: 0 }]);
  const [urlInput, setUrlInput] = useState(SENTINEL_PRESETS[2].url);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (tab === 'rover') {
        if (e.key === 'w' || e.key === 'ArrowUp') {
          e.preventDefault();
          driveRover('forward');
        } else if (e.key === 's' || e.key === 'ArrowDown') {
          e.preventDefault();
          driveRover('reverse');
        } else if (e.key === 'a' || e.key === 'ArrowLeft') {
          e.preventDefault();
          driveRover('left');
        } else if (e.key === 'd' || e.key === 'ArrowRight') {
          e.preventDefault();
          driveRover('right');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, tab, onClose]);

  const driveRover = (
    cmd: 'forward' | 'reverse' | 'left' | 'right' | 'stop' | 'reset'
  ) => {
    synthAudio.playClick();
    setRover((prev) => {
      const next = stepRoverSimulation(prev, cmd);
      if (cmd === 'reset') {
        setTrail([{ x: 0, y: 0 }]);
      } else if (next.x !== prev.x || next.y !== prev.y) {
        setTrail((t) => [...t.slice(-24), { x: next.x, y: next.y }]);
      }
      return next;
    });
  };

  const sentinelResult = useMemo(() => analyzeUrlSentinel(urlInput), [urlInput]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          data-testid="tech-lab-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-[#05070F]/84 p-4 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Live Engineering Tech Lab"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl"
          >
            <GlassCard brackets className="max-h-[90vh] overflow-y-auto p-5 sm:p-6">
              {/* Header */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                <div>
                  <span className="font-mono-tabular text-[10px] tracking-[0.2em] text-cyan-300 uppercase">
                    INTERACTIVE SANDBOX · LIVE SIMULATIONS
                  </span>
                  <h3 className="mt-0.5 font-display text-xl font-bold text-white">
                    Shuvam&apos;s Engineering Tech Lab
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <div
                    role="tablist"
                    aria-label="Tech Lab simulations"
                    className="flex items-center gap-1 rounded-xl border border-white/12 bg-white/[0.04] p-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      data-testid="lab-tab-rover"
                      aria-selected={tab === 'rover'}
                      onClick={() => setTab('rover')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        tab === 'rover'
                          ? 'bg-cyan-400/20 text-cyan-100 ring-1 ring-cyan-400/45'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Cpu className="h-3.5 w-3.5" />
                      <span>ASTRA-X Rover</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      data-testid="lab-tab-sentinel"
                      aria-selected={tab === 'sentinel'}
                      onClick={() => setTab('sentinel')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        tab === 'sentinel'
                          ? 'bg-violet-500/22 text-violet-100 ring-1 ring-violet-400/50'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Shield className="h-3.5 w-3.5" />
                      <span>SENTINEL 1.0</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    data-testid="close-tech-lab-btn"
                    onClick={onClose}
                    aria-label="Close Engineering Tech Lab"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-slate-200 hover:border-cyan-300/50 hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {tab === 'rover' ? (
                <div className="grid gap-5 lg:grid-cols-12" data-testid="lab-panel-rover">
                  {/* Left: Lunar Radar Grid Canvas (SVG) */}
                  <div className="lg:col-span-7">
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-cyan-400/25 bg-[#040814]">
                      <svg
                        viewBox="-105 -105 210 210"
                        className="h-full w-full"
                        role="img"
                        aria-label="ASTRA-X planetary rover radar field"
                      >
                        {/* Polar Radar Rings */}
                        {[30, 60, 90].map((r) => (
                          <circle
                            key={r}
                            cx="0"
                            cy="0"
                            r={r}
                            fill="none"
                            stroke="rgba(34,211,238,0.14)"
                            strokeWidth="0.7"
                            strokeDasharray="3 3"
                          />
                        ))}
                        <line x1="-100" y1="0" x2="100" y2="0" stroke="rgba(34,211,238,0.12)" strokeWidth="0.6" />
                        <line x1="0" y1="-100" x2="0" y2="100" stroke="rgba(34,211,238,0.12)" strokeWidth="0.6" />

                        {/* Obstacles */}
                        {ROVER_OBSTACLES.map((ob, idx) => (
                          <g key={idx}>
                            <circle
                              cx={ob.x}
                              cy={ob.y}
                              r={ob.r}
                              fill="rgba(139,92,246,0.18)"
                              stroke="rgba(139,92,246,0.65)"
                              strokeWidth="1.2"
                            />
                            <text
                              x={ob.x}
                              y={ob.y + 3}
                              textAnchor="middle"
                              fill="#c4b5fd"
                              fontSize="6"
                              fontFamily="monospace"
                            >
                              OBS-{idx + 1}
                            </text>
                          </g>
                        ))}

                        {/* Rover Breadcrumb Trail */}
                        {trail.length > 1 && (
                          <polyline
                            fill="none"
                            stroke="#22D3EE"
                            strokeWidth="1.4"
                            strokeOpacity="0.6"
                            points={trail.map((pt) => `${pt.x},${pt.y}`).join(' ')}
                          />
                        )}

                        {/* Rover Chassis + Ultrasonic Scan Cone */}
                        <g transform={`translate(${rover.x}, ${rover.y}) rotate(${rover.headingDeg})`}>
                          <path
                            d={`M 0 0 L -14 ${-Math.min(72, rover.ultrasonicCm * 0.35)} L 14 ${-Math.min(
                              72,
                              rover.ultrasonicCm * 0.35
                            )} Z`}
                            fill={
                              rover.ultrasonicCm < 35
                                ? 'rgba(244,63,94,0.28)'
                                : 'rgba(34,211,238,0.2)'
                            }
                          />
                          <rect
                            x="-7"
                            y="-9"
                            width="14"
                            height="18"
                            rx="3"
                            fill="#0f172a"
                            stroke="#22D3EE"
                            strokeWidth="1.5"
                          />
                          <polygon points="0,-13 -4,-6 4,-6" fill="#22D3EE" />
                        </g>
                      </svg>

                      <div className="pointer-events-none absolute top-3 left-3 rounded-lg border border-cyan-400/30 bg-[#05070F]/85 px-2.5 py-1 font-mono-tabular text-[10px] text-cyan-200">
                        ARDUINO UNO WIFI · HC-SR04 RADAR
                      </div>
                      <div className="pointer-events-none absolute right-3 bottom-3 rounded-lg border border-white/12 bg-[#05070F]/85 px-2.5 py-1 font-mono-tabular text-[10px] text-slate-300">
                        USE WASD / ARROWS OR THRUSTER PAD
                      </div>
                    </div>
                  </div>

                  {/* Right: Live Telemetry Readouts + Thruster Controls */}
                  <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                    <div className="grid grid-cols-2 gap-2.5 font-mono-tabular">
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                        <div className="text-[10px] text-slate-400">COORDINATES</div>
                        <div
                          data-testid="rover-coords"
                          className="mt-1 text-sm font-semibold text-cyan-200"
                        >
                          X:{rover.x.toFixed(1)} · Y:{rover.y.toFixed(1)}
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                        <div className="text-[10px] text-slate-400">ULTRASONIC</div>
                        <div
                          data-testid="rover-ultrasonic"
                          className={`mt-1 text-sm font-semibold ${
                            rover.ultrasonicCm < 35 ? 'text-rose-300' : 'text-emerald-300'
                          }`}
                        >
                          {rover.ultrasonicCm} cm
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                        <div className="text-[10px] text-slate-400">HEADING / IMU</div>
                        <div className="mt-1 text-sm font-semibold text-violet-200">
                          {rover.headingDeg}° · P{rover.imuPitchDeg}°
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                        <div className="text-[10px] text-slate-400">WATCHDOG / BAT</div>
                        <div className="mt-1 text-sm font-semibold text-slate-100">
                          {rover.watchdogOk ? 'OK' : 'BRAKE'} · {rover.batteryPct}%
                        </div>
                      </div>
                    </div>

                    {/* FastAPI Heartbeat Packet Preview */}
                    <div className="rounded-xl border border-white/10 bg-[#050814] p-3 font-mono-tabular text-[11px] text-cyan-200/90">
                      <div className="mb-1 text-[10px] text-slate-400">
                        FASTAPI WEBSOCKET PACKET #{rover.packetSeq}
                      </div>
                      <code className="block break-all text-slate-200">
                        {`{"seq":${rover.packetSeq},"hdg":${rover.headingDeg},"us_cm":${rover.ultrasonicCm},"wd":${rover.watchdogOk}}`}
                      </code>
                    </div>

                    {/* Thruster D-Pad */}
                    <div className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/[0.025] p-3">
                      <button
                        type="button"
                        data-testid="rover-btn-forward"
                        onClick={() => driveRover('forward')}
                        aria-label="Drive rover forward"
                        className="inline-flex h-9 w-24 items-center justify-center gap-1 rounded-lg border border-cyan-400/45 bg-cyan-400/15 text-xs font-medium text-cyan-100 hover:bg-cyan-400/25 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                        <span>Forward</span>
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          data-testid="rover-btn-left"
                          onClick={() => driveRover('left')}
                          aria-label="Turn rover left"
                          className="inline-flex h-9 w-20 items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/[0.05] text-xs text-slate-200 hover:border-cyan-300/50 hover:text-white cursor-pointer"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                          <span>Left</span>
                        </button>
                        <button
                          type="button"
                          data-testid="rover-btn-reset"
                          onClick={() => driveRover('reset')}
                          aria-label="Reset rover position"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-violet-400/40 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25 cursor-pointer"
                          title="Reset Rover"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          data-testid="rover-btn-right"
                          onClick={() => driveRover('right')}
                          aria-label="Turn rover right"
                          className="inline-flex h-9 w-20 items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/[0.05] text-xs text-slate-200 hover:border-cyan-300/50 hover:text-white cursor-pointer"
                        >
                          <span>Right</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        data-testid="rover-btn-reverse"
                        onClick={() => driveRover('reverse')}
                        aria-label="Drive rover reverse"
                        className="inline-flex h-9 w-24 items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/[0.05] text-xs text-slate-200 hover:border-cyan-300/50 hover:text-white cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                        <span>Reverse</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4" data-testid="lab-panel-sentinel">
                  {/* URL Input + Quick Test Samples */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      data-testid="sentinel-url-input"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="Enter any URL to inspect across all 13 SENTINEL structural rules..."
                      aria-label="URL to inspect with SENTINEL 1.0"
                      className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 font-mono-tabular text-xs text-white placeholder:text-slate-400 focus:border-cyan-400/60 focus:outline-none"
                    />
                    <a
                      href="https://sentinel-1-0.shuvamjana1.workers.dev"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] px-4 py-2.5 text-xs font-semibold text-[#05070F] whitespace-nowrap"
                    >
                      <span>Open Full App</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tabular text-[10px] text-slate-400 uppercase">
                      Test Samples:
                    </span>
                    {SENTINEL_PRESETS.map((sample) => (
                      <button
                        key={sample.label}
                        type="button"
                        onClick={() => setUrlInput(sample.url)}
                        className="rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono-tabular text-[11px] text-cyan-200 hover:border-cyan-300/50 hover:bg-cyan-400/12 cursor-pointer"
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>

                  {/* Risk Summary Banner */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/12 bg-white/[0.03] p-4">
                    <div className="flex items-center gap-3">
                      {sentinelResult.verdict === 'HIGH RISK' ? (
                        <ShieldAlert className="h-8 w-8 text-rose-400" />
                      ) : sentinelResult.verdict === 'SUSPICIOUS' ? (
                        <AlertTriangle className="h-8 w-8 text-amber-300" />
                      ) : (
                        <ShieldCheck className="h-8 w-8 text-emerald-300" />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            data-testid="sentinel-verdict"
                            className={`font-mono-tabular text-sm font-bold ${
                              sentinelResult.verdict === 'HIGH RISK'
                                ? 'text-rose-300'
                                : sentinelResult.verdict === 'SUSPICIOUS'
                                  ? 'text-amber-200'
                                  : 'text-emerald-300'
                            }`}
                          >
                            {sentinelResult.verdict}
                          </span>
                          <span className="font-mono-tabular text-xs text-slate-400">
                            · {sentinelResult.triggeredCount}/13 rules triggered
                          </span>
                        </div>
                        <p className="font-mono-tabular text-[11px] text-slate-300">
                          Host: {sentinelResult.normalizedHost}
                        </p>
                      </div>
                    </div>

                    <div className="text-right font-mono-tabular">
                      <div className="text-[10px] text-slate-400">RISK SCORE</div>
                      <div
                        data-testid="sentinel-score"
                        className="text-2xl font-bold text-white"
                      >
                        {sentinelResult.score}
                        <span className="text-xs text-slate-400">/100</span>
                      </div>
                    </div>
                  </div>

                  {/* 13-Rule Explainable Grid */}
                  <div className="grid max-h-60 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                    {sentinelResult.rules.map((rule) => (
                      <div
                        key={rule.id}
                        className={`rounded-xl border p-3 text-xs ${
                          rule.triggered
                            ? 'border-rose-400/45 bg-rose-500/10'
                            : 'border-white/10 bg-white/[0.02]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tabular text-[10px] font-semibold text-cyan-300">
                            {rule.id} · {rule.name}
                          </span>
                          {rule.triggered ? (
                            <span className="font-mono-tabular text-[10px] font-bold text-rose-300">
                              +{rule.weight}
                            </span>
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400/80" />
                          )}
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-slate-300">
                          {rule.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </GlassCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
