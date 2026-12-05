import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Github,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import { portfolioConfig } from '../../config/portfolio.config';
import {
  validateContactForm,
  type ContactFormInput,
} from '../../utils/portfolioLogic';
import { MagneticButton } from '../ui/MagneticButton';

interface ContactSectionProps {
  prefersReducedMotion: boolean;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  prefersReducedMotion,
}) => {
  const [formData, setFormData] = useState<ContactFormInput>({
    name: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof ContactFormInput, string>>
  >({});
  const [submittedPayload, setSubmittedPayload] =
    useState<ContactFormInput | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm(formData);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmittedPayload({ ...formData });
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <section
      id="contact"
      className="relative z-10 py-24 px-6 mx-auto max-w-6xl"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5 }}
        className="space-y-10"
      >
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-[0.2em] text-purple-400 uppercase">
            05. Direct Channel
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
            Get in Touch
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Glassmorphism Contact Form */}
          <div className="lg:col-span-7 hud-glass hud-brackets rounded-2xl p-6 sm:p-8">
            {submittedPayload ? (
              <div
                role="status"
                className="h-full flex flex-col justify-center space-y-5 py-6"
              >
                <div className="inline-flex items-center gap-3 text-cyan-300">
                  <CheckCircle2 className="w-7 h-7 shrink-0" />
                  <h3 className="font-display text-xl font-bold text-white">
                    Message Ready to Send
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Thank you,{' '}
                  <span className="font-semibold text-white">
                    {submittedPayload.name}
                  </span>
                  . Send this directly via Email or WhatsApp to reach{' '}
                  <span className="text-cyan-300">
                    {portfolioConfig.profile.name}
                  </span>
                  .
                </p>
                <div className="rounded-xl border border-cyan-500/20 bg-[#050918]/75 p-4 text-xs text-slate-300 space-y-1">
                  <div>From: {submittedPayload.email}</div>
                  <div className="text-slate-400 line-clamp-3">
                    &ldquo;{submittedPayload.message}&rdquo;
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <MagneticButton
                    variant="primary"
                    size="md"
                    href={`mailto:${portfolioConfig.profile.email}?subject=${encodeURIComponent(
                      `Portfolio Inquiry from ${submittedPayload.name}`
                    )}&body=${encodeURIComponent(
                      `${submittedPayload.message}\n\nReply to: ${submittedPayload.email}`
                    )}`}
                    prefersReducedMotion={prefersReducedMotion}
                  >
                    <Mail className="w-4 h-4" />
                    <span>Send via Email</span>
                  </MagneticButton>
                  <MagneticButton
                    variant="secondary"
                    size="md"
                    href={`${portfolioConfig.profile.whatsappUrl}?text=${encodeURIComponent(
                      `Hi Shuvam, I am ${submittedPayload.name} (${submittedPayload.email}): ${submittedPayload.message}`
                    )}`}
                    external
                    prefersReducedMotion={prefersReducedMotion}
                  >
                    <MessageCircle className="w-4 h-4 text-cyan-300" />
                    <span>Send via WhatsApp</span>
                  </MagneticButton>
                  <MagneticButton
                    variant="subtle"
                    size="md"
                    onClick={() => setSubmittedPayload(null)}
                    prefersReducedMotion={prefersReducedMotion}
                  >
                    Write Another
                  </MagneticButton>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-slate-300 mb-2"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, name: e.target.value }));
                      if (errors.name) {
                        setErrors((prev) => ({ ...prev, name: undefined }));
                      }
                    }}
                    placeholder="Enter your full name"
                    aria-invalid={Boolean(errors.name)}
                    className="w-full rounded-lg border border-cyan-500/25 bg-[#050918]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none transition-colors"
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1.5 text-xs text-rose-400">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-slate-300 mb-2"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, email: e.target.value }));
                      if (errors.email) {
                        setErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className="w-full rounded-lg border border-cyan-500/25 bg-[#050918]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none transition-colors"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1.5 text-xs text-rose-400">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-slate-300 mb-2"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        message: e.target.value,
                      }));
                      if (errors.message) {
                        setErrors((prev) => ({ ...prev, message: undefined }));
                      }
                    }}
                    placeholder="Share a project idea, IoT/Arduino build, or collaboration..."
                    aria-invalid={Boolean(errors.message)}
                    className="w-full rounded-lg border border-cyan-500/25 bg-[#050918]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none transition-colors resize-y"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1.5 text-xs text-rose-400">
                      {errors.message}
                    </p>
                  )}
                </div>

                <MagneticButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  prefersReducedMotion={prefersReducedMotion}
                >
                  <Send className="w-4 h-4" />
                  <span>Send Message</span>
                </MagneticButton>
              </form>
            )}
          </div>

          {/* Direct Channels: Email, WhatsApp, GitHub, Instagram */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="hud-glass rounded-2xl p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/15 via-purple-500/15 to-fuchsia-500/15 flex items-center justify-center shadow-[0_0_24px_rgba(6,182,212,0.22)]">
                  <svg
                    viewBox="0 0 48 48"
                    className="w-9 h-9 text-cyan-300"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <polygon points="24,4 42,14 42,34 24,44 6,34 6,14" />
                    <polygon
                      points="24,11 36,18 36,30 24,37 12,30 12,18"
                      className="text-purple-400"
                      stroke="currentColor"
                    />
                    <circle cx="24" cy="24" r="3" fill="currentColor" />
                  </svg>
                </div>

                <h3 className="font-display text-xl font-bold text-white">
                  Connect Directly
                </h3>

                <p className="text-sm text-slate-300 leading-relaxed">
                  Reach out for Arduino &amp; IoT prototypes, quiz tech collaborations with Medha Sandhani, or software engineering projects.
                </p>

                <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
                  <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>{portfolioConfig.profile.location}</span>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-cyan-500/15">
                <a
                  href={`mailto:${portfolioConfig.profile.email}`}
                  className="flex items-center justify-between rounded-xl border border-cyan-500/20 bg-[#050918]/75 px-4 py-3 text-sm text-slate-200 hover:border-cyan-400 hover:text-white hover:shadow-[0_0_20px_rgba(6,182,212,0.22)] transition-all"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="truncate">{portfolioConfig.profile.email}</span>
                  </span>
                  <span className="text-xs text-cyan-300 shrink-0">Email</span>
                </a>

                <a
                  href={portfolioConfig.profile.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-cyan-500/20 bg-[#050918]/75 px-4 py-3 text-sm text-slate-200 hover:border-cyan-400 hover:text-white hover:shadow-[0_0_20px_rgba(6,182,212,0.22)] transition-all"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <MessageCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="font-mono-tabular truncate">
                      {portfolioConfig.profile.whatsapp}
                    </span>
                  </span>
                  <span className="text-xs text-cyan-300 shrink-0">WhatsApp</span>
                </a>

                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={portfolioConfig.profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl border border-purple-500/25 bg-[#050918]/75 px-4 py-3 text-sm font-medium text-slate-200 hover:border-purple-400 hover:text-white hover:shadow-[0_0_20px_rgba(139,92,246,0.25)] transition-all"
                  >
                    <Github className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>GitHub</span>
                  </a>

                  <a
                    href={portfolioConfig.profile.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl border border-fuchsia-500/25 bg-[#050918]/75 px-4 py-3 text-sm font-medium text-slate-200 hover:border-fuchsia-400 hover:text-white hover:shadow-[0_0_20px_rgba(236,72,153,0.25)] transition-all"
                  >
                    <Instagram className="w-4 h-4 text-fuchsia-400 shrink-0" />
                    <span>Instagram</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
