import React from 'react';
import { Github, Instagram, Linkedin, Mail, MessageCircle } from 'lucide-react';
import { portfolioConfig } from '../../config/portfolio.config';

export const Footer: React.FC = () => {
  const { profile } = portfolioConfig;

  const socials = [
    {
      label: 'GitHub',
      href: profile.github,
      icon: Github,
    },
    {
      label: 'LinkedIn',
      href: profile.linkedin,
      icon: Linkedin,
    },
    {
      label: 'WhatsApp',
      href: profile.whatsappUrl,
      icon: MessageCircle,
    },
    {
      label: 'Instagram',
      href: profile.instagram,
      icon: Instagram,
    },
    {
      label: 'Email',
      href: `mailto:${profile.email}`,
      icon: Mail,
    },
  ];

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#05070F]/85 px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="text-center sm:text-left">
          <p className="font-display text-sm font-semibold tracking-[0.14em] text-white">
            {profile.name}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            © 2026 Shuvam Jana · Built in {profile.location} · {profile.motto}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {socials.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith('mailto:') ? undefined : '_blank'}
              rel={href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
              aria-label={label}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-slate-300 transition-colors hover:border-cyan-300/50 hover:bg-cyan-400/10 hover:text-cyan-200"
            >
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};
