import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Github,
  Instagram,
  Linkedin,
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
import { GlassCard } from '../ui/GlassCard';
import { MagneticButton } from '../ui/MagneticButton';

interface ContactSectionProps {
  reducedMotion: boolean;
}

/**
 * Section 06 — Contact & 3D Finale Pull-back
 * Glassmorphism contact form with strict validation, animated confirmation state,
 * and glowing social/direct links.
 */
export const ContactSection: React.FC<ContactSectionProps> = ({
  reducedMotion,
}) => {
  const { profile } = portfolioConfig;

  const [form, setForm] = useState<ContactFormInput>({
    name: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormInput, string>>>(
    {}
  );
  const [submitted, setSubmitted] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (label: string, text: string) => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedField(label);
    window.setTimeout(() => setCopiedField(null), 2200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateContactForm(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    `Portfolio Inquiry from ${form.name.trim() || 'Visitor'}`
  )}&body=${encodeURIComponent(
    `${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`
  )}`;

  const whatsappDirectHref = `${profile.whatsappUrl}?text=${encodeURIComponent(
    `Hi Shuvam, I'm ${form.name.trim() || 'reaching out from your portfolio'}. ${form.message.trim()}`
  )}`;

  const channels = [
    {
      label: 'Email',
      value: profile.email,
      href: `mailto:${profile.email}`,
      icon: Mail,
    },
    {
      label: 'WhatsApp / Phone',
      value: profile.phone,
      href: profile.whatsappUrl,
      icon: MessageCircle,
    },
    {
      label: 'GitHub',
      value: 'github.com/shuvamjana1-ops',
      href: profile.github,
      icon: Github,
    },
    {
      label: 'LinkedIn',
      value: 'Shuvam Jana · LinkedIn',
      href: profile.linkedin,
      icon: Linkedin,
    },
    {
      label: 'Instagram',
      value: profile.instagramHandle,
      href: profile.instagram,
      icon: Instagram,
    },
  ];

  return (
    <section
      id="contact"
      data-testid="section-contact"
      className="relative px-5 pt-24 pb-36 sm:px-8 sm:pt-32 sm:pb-44 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-10 max-w-2xl"
        >
          <p className="font-mono-tabular text-xs tracking-[0.22em] text-cyan-300 uppercase">
            06 // CONNECT
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Let&apos;s build something durable together.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            Open to engineering collaborations, Arduino/IoT prototypes, full-stack
            builds, and technical quiz/event leadership inquiries.
          </p>
        </motion.div>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Glass Contact Form */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7"
          >
            <GlassCard brackets className="p-6 sm:p-8">
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    data-testid="contact-success"
                    initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-5 py-6 text-center"
                  >
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-300/40 bg-cyan-400/15 text-cyan-200 shadow-[0_0_28px_rgba(34,211,238,0.35)]">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                    <div>
                      <h3 className="font-display text-2xl font-bold text-white">
                        Message Prepared for Shuvam
                      </h3>
                      <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">
                        Thanks, <span className="text-white">{form.name}</span>. Your
                        inquiry passed validation—dispatch it directly via your
                        preferred channel below.
                      </p>
                    </div>

                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      <MagneticButton variant="primary" href={mailtoHref}>
                        <Mail className="h-4 w-4" />
                        <span>Send via Email</span>
                      </MagneticButton>

                      <MagneticButton
                        variant="glass"
                        href={whatsappDirectHref}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="h-4 w-4 text-cyan-300" />
                        <span>Send on WhatsApp</span>
                      </MagneticButton>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setForm({ name: '', email: '', message: '' });
                      }}
                      className="text-xs font-medium text-slate-400 underline underline-offset-4 transition-colors hover:text-cyan-300 cursor-pointer"
                    >
                      Write another message
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    noValidate
                    onSubmit={handleSubmit}
                    initial={reducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-5"
                  >
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1.5 block font-mono-tabular text-[11px] tracking-[0.16em] text-slate-300 uppercase"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          value={form.name}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, name: e.target.value }))
                          }
                          placeholder="e.g. Aarav Sen"
                          aria-invalid={Boolean(errors.name)}
                          className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400/70 focus:bg-white/[0.07] focus:outline-none"
                        />
                        {errors.name && (
                          <p
                            role="alert"
                            className="mt-1.5 text-xs text-rose-300"
                          >
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1.5 block font-mono-tabular text-[11px] tracking-[0.16em] text-slate-300 uppercase"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          value={form.email}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, email: e.target.value }))
                          }
                          placeholder="you@domain.com"
                          aria-invalid={Boolean(errors.email)}
                          className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400/70 focus:bg-white/[0.07] focus:outline-none"
                        />
                        {errors.email && (
                          <p
                            role="alert"
                            className="mt-1.5 text-xs text-rose-300"
                          >
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-1.5 block font-mono-tabular text-[11px] tracking-[0.16em] text-slate-300 uppercase"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={5}
                        value={form.message}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, message: e.target.value }))
                        }
                        placeholder="Share details about your project, IoT hardware idea, or collaboration..."
                        aria-invalid={Boolean(errors.message)}
                        className="w-full resize-none rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400/70 focus:bg-white/[0.07] focus:outline-none"
                      />
                      {errors.message && (
                        <p
                          role="alert"
                          className="mt-1.5 text-xs text-rose-300"
                        >
                          {errors.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                        <MapPin className="h-3.5 w-3.5 text-cyan-300" />
                        Based in {profile.location}
                      </span>

                      <MagneticButton
                        type="submit"
                        variant="primary"
                        testId="contact-submit-btn"
                      >
                        <span>Send Message</span>
                        <Send className="h-4 w-4" />
                      </MagneticButton>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </GlassCard>
          </motion.div>

          {/* Direct Channels & Social Glow Links */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <GlassCard className="p-6">
              <p className="font-mono-tabular text-[11px] tracking-[0.2em] text-violet-300 uppercase">
                Direct Channels
              </p>
              <h3 className="mt-1 font-heading text-xl font-bold text-white">
                Reach Shuvam Directly
              </h3>

              <div className="mt-5 space-y-2.5">
                {channels.map(({ label, value, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith('mailto:') ? undefined : '_blank'}
                    rel={
                      href.startsWith('mailto:')
                        ? undefined
                        : 'noopener noreferrer'
                    }
                    className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 transition-all hover:border-cyan-400/50 hover:bg-cyan-400/10 hover:shadow-[0_10px_28px_-14px_rgba(34,211,238,0.55)]"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-cyan-300 transition-colors group-hover:border-cyan-300/45 group-hover:text-cyan-200">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-mono-tabular text-[10px] tracking-[0.16em] text-slate-400 uppercase">
                          {label}
                        </div>
                        <div className="truncate text-sm font-medium text-slate-100 group-hover:text-white">
                          {value}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan-300" />
                  </a>
                ))}
              </div>

              {/* One-Click Quick Copy Strip */}
              <div className="mt-5 grid grid-cols-2 gap-2 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => handleCopy('email', profile.email)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-300/50 hover:text-white cursor-pointer"
                >
                  {copiedField === 'email' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-cyan-300" />
                      <span>Email Copied</span>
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
                  onClick={() => handleCopy('phone', profile.phone)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-violet-400/50 hover:text-white cursor-pointer"
                >
                  {copiedField === 'phone' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-violet-300" />
                      <span>Number Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-violet-300" />
                      <span>Copy WhatsApp</span>
                    </>
                  )}
                </button>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
