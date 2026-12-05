import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Github,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { portfolioConfig } from '../../config/portfolio.config';
import { GlassCard } from '../ui/GlassCard';

interface ContactSectionProps {
  reducedMotion: boolean;
}

/**
 * Section 06 — Compact Contact Bar
 * Sleek minimal glass bar with pill buttons for direct contact and social channels.
 */
export const ContactSection: React.FC<ContactSectionProps> = ({
  reducedMotion,
}) => {
  const { profile } = portfolioConfig;
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const handleCopy = (field: 'email' | 'phone', text: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 2000);
  };

  const pillLinks = [
    {
      id: 'email',
      label: 'Email',
      href: `mailto:${profile.email}`,
      icon: Mail,
      accent: true,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      href: profile.whatsappUrl,
      icon: MessageCircle,
      accent: false,
    },
    {
      id: 'github',
      label: 'GitHub',
      href: profile.github,
      icon: Github,
      accent: false,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: profile.linkedin,
      icon: Linkedin,
      accent: false,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: profile.instagram,
      icon: Instagram,
      accent: false,
    },
  ];

  return (
    <section
      id="contact"
      data-testid="section-contact"
      className="relative px-5 pt-16 pb-28 sm:px-8 sm:pt-20 sm:pb-32 lg:px-12"
    >
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
        >
          <GlassCard
            brackets
            data-testid="contact-pill-bar"
            className="px-5 py-4 sm:px-6 sm:py-5"
          >
            <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
              <div className="shrink-0">
                <div className="flex items-center gap-2 font-mono-tabular text-[10px] tracking-[0.2em] text-cyan-300 uppercase">
                  <span>06 // CONNECT</span>
                  <span className="text-slate-600">·</span>
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <MapPin className="h-3 w-3 text-cyan-300" />
                    {profile.location}
                  </span>
                </div>
                <h2 className="mt-0.5 font-display text-lg font-bold tracking-tight text-white">
                  Reach Shuvam Directly
                </h2>
              </div>

              {/* Pill Buttons Only */}
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Direct contact and social pill links"
              >
                {pillLinks.map(({ id, label, href, icon: Icon, accent }) => (
                  <a
                    key={id}
                    href={href}
                    data-testid={`contact-pill-${id}`}
                    target={href.startsWith('mailto:') ? undefined : '_blank'}
                    rel={
                      href.startsWith('mailto:')
                        ? undefined
                        : 'noopener noreferrer'
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all ${
                      accent
                        ? 'bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] font-semibold text-[#05070F] shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:opacity-95'
                        : 'border border-white/15 bg-white/[0.05] text-slate-100 hover:border-cyan-400/60 hover:bg-cyan-400/12 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{label}</span>
                  </a>
                ))}

                <button
                  type="button"
                  data-testid="contact-pill-copy-email"
                  onClick={() => handleCopy('email', profile.email)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium whitespace-nowrap text-slate-200 transition-colors hover:border-cyan-300/60 hover:bg-cyan-400/10 hover:text-white cursor-pointer"
                >
                  {copiedField === 'email' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-cyan-300" />
                      <span className="text-cyan-200">Email Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-cyan-300" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  data-testid="contact-pill-copy-phone"
                  onClick={() => handleCopy('phone', profile.phone)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium whitespace-nowrap text-slate-200 transition-colors hover:border-violet-400/60 hover:bg-violet-500/12 hover:text-white cursor-pointer"
                >
                  {copiedField === 'phone' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-violet-300" />
                      <span className="text-violet-200">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-violet-300" />
                      <span>Copy Number</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </section>
  );
};

