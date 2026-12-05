import React, { useRef, useState } from 'react';

type MagneticVariant = 'primary' | 'glass' | 'subtle';

interface BaseProps {
  children: React.ReactNode;
  variant?: MagneticVariant;
  className?: string;
  strength?: number;
  ariaLabel?: string;
  testId?: string;
}

interface AnchorProps extends BaseProps {
  href: string;
  download?: string | boolean;
  target?: string;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  type?: never;
  disabled?: never;
}

interface ButtonProps extends BaseProps {
  href?: undefined;
  download?: never;
  target?: never;
  rel?: never;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

export type MagneticButtonProps = AnchorProps | ButtonProps;

const VARIANT_CLASSES: Record<MagneticVariant, string> = {
  primary:
    'bg-slate-100 text-[#05070F] font-semibold shadow-[0_10px_28px_-10px_rgba(255,255,255,0.3)] hover:bg-white hover:shadow-[0_14px_34px_-10px_rgba(255,255,255,0.42)]',
  glass:
    'glass-panel text-slate-100 hover:text-white hover:shadow-[0_14px_36px_-14px_rgba(56,189,248,0.28)]',
  subtle:
    'border border-white/15 bg-white/[0.04] text-slate-200 hover:border-white/35 hover:bg-white/[0.08] hover:text-white',
};

/**
 * Magnetic hover glass CTA button with compositor-only sheen beam.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = (props) => {
  const {
    children,
    variant = 'glass',
    className = '',
    strength = 0.22,
    ariaLabel,
    testId,
  } = props;

  const ref = useRef<HTMLElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({
      x: Math.max(-10, Math.min(10, dx)),
      y: Math.max(-8, Math.min(8, dy)),
    });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const sharedClasses = [
    'cta-sheen group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-xl px-6 py-3.5 text-sm tracking-wide transition-[transform,box-shadow,color,border-color,background-color] duration-200 will-change-transform select-none cursor-pointer',
    VARIANT_CLASSES[variant],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const transformStyle: React.CSSProperties = {
    transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
  };

  const innerContent = (
    <>
      <span
        aria-hidden="true"
        className="cta-sheen-beam pointer-events-none absolute inset-0"
      />
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </>
  );

  if (typeof props.href === 'string') {
    return (
      <a
        ref={(node) => {
          ref.current = node;
        }}
        href={props.href}
        download={props.download}
        target={props.target}
        rel={props.rel}
        onClick={props.onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={transformStyle}
        aria-label={ariaLabel}
        data-testid={testId}
        className={sharedClasses}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      ref={(node) => {
        ref.current = node;
      }}
      type={props.type ?? 'button'}
      disabled={props.disabled}
      onClick={props.onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={transformStyle}
      aria-label={ariaLabel}
      data-testid={testId}
      className={`${sharedClasses} disabled:cursor-not-allowed disabled:opacity-50`}
    >
      {innerContent}
    </button>
  );
};
