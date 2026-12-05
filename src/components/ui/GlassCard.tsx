import React from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  brackets?: boolean;
  hoverGlow?: boolean;
}

/**
 * Corporate-futuristic glassmorphism container with translucent surface,
 * 1px gradient hairline border, subtle SVG noise, optional HUD corner brackets,
 * and zero-rerender cursor-tracked holographic spotlight when hoverGlow is enabled.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  brackets = false,
  hoverGlow = false,
  className = '',
  onMouseMove,
  onMouseLeave,
  ...rest
}) => {
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (hoverGlow) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = Math.round(((e.clientX - rect.left) / Math.max(1, rect.width)) * 100);
      const y = Math.round(((e.clientY - rect.top) / Math.max(1, rect.height)) * 100);
      e.currentTarget.style.setProperty('--gx', `${x}%`);
      e.currentTarget.style.setProperty('--gy', `${y}%`);
      e.currentTarget.style.setProperty('--glow-opacity', '1');
    }
    onMouseMove?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    if (hoverGlow) {
      e.currentTarget.style.setProperty('--glow-opacity', '0');
    }
    onMouseLeave?.(e);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={[
        'glass-panel glass-noise rounded-2xl',
        brackets ? 'hud-brackets' : '',
        hoverGlow
          ? 'overflow-hidden transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_28px_70px_-18px_rgba(34,211,238,0.22)]'
          : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {hoverGlow && (
        <div
          aria-hidden="true"
          className="glass-spotlight pointer-events-none absolute inset-0 rounded-2xl"
        />
      )}
      <div className="relative z-[1] flex-1 h-full">{children}</div>
    </div>
  );
};
