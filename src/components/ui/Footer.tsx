import React from 'react';
import { portfolioConfig } from '../../config/portfolio.config';

export const Footer: React.FC = () => {
  return (
    <footer className="relative z-10 border-t border-cyan-500/15 bg-[#040714]/85 px-6 py-8">
      <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display font-semibold text-slate-200 tracking-wider">
            {portfolioConfig.profile.name}
          </span>
          <span aria-hidden="true">·</span>
          <span>{portfolioConfig.profile.role}</span>
          <span aria-hidden="true">·</span>
          <span>{portfolioConfig.profile.location}</span>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <a
            href={`mailto:${portfolioConfig.profile.email}`}
            className="hover:text-cyan-300 transition-colors"
          >
            Email
          </a>
          <a
            href={portfolioConfig.profile.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-cyan-300 transition-colors"
          >
            WhatsApp
          </a>
          <a
            href={portfolioConfig.profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-cyan-300 transition-colors"
          >
            GitHub
          </a>
          <a
            href={portfolioConfig.profile.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-cyan-300 transition-colors"
          >
            Instagram
          </a>
        </div>
      </div>
    </footer>
  );
};
