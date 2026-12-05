import React, { useRef, useState } from 'react';

export type MagneticButtonVariant = 'primary' | 'secondary' | 'subtle';
export type MagneticButtonSize = 'sm' | 'md' | 'lg';

interface MagneticButtonProps {
  children: React.ReactNode;
  variant?: MagneticButtonVariant;
  size?: MagneticButtonSize;
  href?: string;
  external?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
  className?: string;
  prefersReducedMotion?: boolean;
}

const SIZE_CLASSES: Record<MagneticButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs gap-1.5',
  md: 'px-5 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3.5 text-sm sm:text-[15px] gap-2.5',
};

const VARIANT_CLASSES: Record<MagneticButtonVariant, string> = {
  primary:
    'cta-sheen bg-cyan-300 text-[#050814] font-semibold border border-cyan-200/90 shadow-[0_10px_28px_-8px_rgba(34,211,238,0.5),inset_0_1px_0_rgba(255,255,255,0.75)] hover:bg-cyan-200 hover:shadow-[0_14px_34px_-8px_rgba(34,211,238,0.68),inset_0_1px_0_rgba(255,255,255,0.9)] active:scale-[0.98]',
  secondary:
    'cta-sheen bg-[#0b1329]/90 text-slate-100 font-medium border border-slate-500/45 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-cyan-300/75 hover:bg-[#101c3a] hover:text-white active:scale-[0.98]',
  subtle:
    'bg-[#070d20]/85 text-slate-200 font-medium border border-slate-700/80 hover:border-cyan-400/60 hover:bg-[#0c1530] hover:text-white active:scale-[0.98]',
};

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  href,
  external = false,
  onClick,
  type = 'button',
  ariaLabel,
  className = '',
  prefersReducedMotion = false,
}) => {
  const elementRef = useRef<HTMLElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse' || !elementRef.current) {
      return;
    }
    const rect = elementRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({
      x: Number((relX * 8).toFixed(2)),
      y: Number((relY * 6).toFixed(2)),
    });
  };

  const handlePointerLeave = () => {
    if (offset.x !== 0 || offset.y !== 0) {
      setOffset({ x: 0, y: 0 });
    }
  };

  const baseClasses = `group relative inline-flex items-center justify-center rounded-xl overflow-hidden tracking-wide transition-[background-color,border-color,color,box-shadow,transform] duration-200 cursor-pointer whitespace-nowrap shrink-0 select-none ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${className}`;

  const magneticStyle: React.CSSProperties | undefined = prefersReducedMotion
    ? undefined
    : {
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      };

  const content = (
    <>
      <span
        aria-hidden="true"
        className="cta-sheen-beam pointer-events-none absolute inset-0"
      />
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </>
  );

  if (href) {
    return (
      <a
        ref={(node) => {
          elementRef.current = node;
        }}
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        aria-label={ariaLabel}
        onClick={onClick}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={magneticStyle}
        className={baseClasses}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={(node) => {
        elementRef.current = node;
      }}
      type={type}
      aria-label={ariaLabel}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={magneticStyle}
      className={baseClasses}
    >
      {content}
    </button>
  );
};
