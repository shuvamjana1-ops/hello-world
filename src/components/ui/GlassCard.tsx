import React from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  brackets?: boolean;
  hoverGlow?: boolean;
}

/**
 * Corporate-futuristic glassmorphism container with translucent surface,
 * 1px gradient hairline border, subtle SVG noise, and optional HUD corner brackets.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  brackets = false,
  hoverGlow = false,
  className = '',
  ...rest
}) => {
  return (
    <div
      className={[
        'glass-panel glass-noise rounded-2xl',
        brackets ? 'hud-brackets' : '',
        hoverGlow
          ? 'transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_28px_70px_-18px_rgba(34,211,238,0.22)]'
          : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
};
