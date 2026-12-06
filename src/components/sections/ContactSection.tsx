import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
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
  buildWhatsAppSendUrl,
  formatWhatsAppPayload,
  MAX_SENDER_NAME_LENGTH,
  MAX_WHATSAPP_MESSAGE_LENGTH,
  validateWhatsAppMessage,
} from '../../utils/whatsappMessage';
import { GlassCard } from '../ui/GlassCard';

interface ContactSectionProps {
  reducedMotion: boolean;
}

const QUICK_PROMPTS = [
  {
    label: 'Say hello',
    text: 'Hi Shuvam, I saw your portfolio and would love to connect.',
  },
  {
    label: 'Collaborate',
    text: "Let's collaborate on a web or Arduino IoT project.",
  },
  {
    label: 'Project question',
    text: 'I have a question about one of your GitHub builds.',
  },
];

/**
 * Section 06 — Direct Contact Bar & WhatsApp Message Box
 * Preserves the compact single-row contact pill bar and adds a sleek
 * direct-to-WhatsApp message composer underneath.
 */
export const ContactSection: React.FC<ContactSectionProps> = () => {
  const { profile } = portfolioConfig;
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | 'msg' | null>(null);
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [sentNotice, setSentNotice] = useState(false);

  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const sendLinkRef = useRef<HTMLAnchorElement>(null);

  const handleCopy = (field: 'email' | 'phone' | 'msg', text: string) => {
    if (!text.trim()) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 2000);
  };

  const validation = useMemo(
    () => validateWhatsAppMessage({ senderName, message }),
    [senderName, message]
  );

  const whatsappSendUrl = useMemo(
    () =>
      buildWhatsAppSendUrl({
        whatsappUrlOrPhone: profile.whatsappUrl,
        senderName,
        message,
      }),
    [profile.whatsappUrl, senderName, message]
  );

  const formattedPreview = useMemo(
    () => formatWhatsAppPayload({ senderName, message }),
    [senderName, message]
  );

  const handleSendAttempt = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!validation.valid || !whatsappSendUrl) {
      e.preventDefault();
      setValidationError(
        validation.error || 'Type a message first to send on WhatsApp.'
      );
      messageInputRef.current?.focus();
      return;
    }
    setValidationError(null);
    setSentNotice(true);
    window.setTimeout(() => setSentNotice(false), 3500);
  };

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (validation.valid && whatsappSendUrl) {
        sendLinkRef.current?.click();
      } else {
        setValidationError(
          validation.error || 'Type a message first to send on WhatsApp.'
        );
      }
    }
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
      <div className="mx-auto max-w-6xl">
        <GlassCard
          brackets
          data-testid="contact-pill-bar"
          className="px-5 py-5 sm:px-6 sm:py-6"
        >
          {/* Row 1: Compact Single-Row Contact Pill Bar */}
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="shrink-0">
              <div className="flex items-center gap-2 font-mono-tabular text-[10px] tracking-[0.18em] text-slate-400 uppercase">
                <span>06 · Contact</span>
                <span className="text-slate-600">·</span>
                <span className="inline-flex items-center gap-1 text-slate-300">
                  <MapPin className="h-3 w-3 text-sky-300" />
                  {profile.location}
                </span>
              </div>
              <h2 className="mt-0.5 font-display text-lg font-bold tracking-tight text-white">
                Get in Touch
              </h2>
            </div>

            <div
              className="flex flex-wrap items-center gap-1.5 xl:flex-nowrap"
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
                      ? 'bg-slate-100 font-semibold text-[#05070F] hover:bg-white'
                      : 'border border-white/15 bg-white/[0.05] text-slate-100 hover:border-white/35 hover:bg-white/[0.1] hover:text-white'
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
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium whitespace-nowrap text-slate-200 transition-colors hover:border-white/35 hover:bg-white/[0.1] hover:text-white cursor-pointer"
              >
                {copiedField === 'email' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                    <span className="text-emerald-200">Email Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-400" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>

              <button
                type="button"
                data-testid="contact-pill-copy-phone"
                onClick={() => handleCopy('phone', profile.phone)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium whitespace-nowrap text-slate-200 transition-colors hover:border-white/35 hover:bg-white/[0.1] hover:text-white cursor-pointer"
              >
                {copiedField === 'phone' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                    <span className="text-emerald-200">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-400" />
                    <span>Copy Number</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Row 2: Direct WhatsApp Message Box */}
          <div
            data-testid="whatsapp-message-box"
            className="mt-5 border-t border-white/10 pt-5"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                <h3 className="font-heading text-sm font-semibold text-white">
                  Send a WhatsApp Message
                </h3>
                <span className="hidden font-mono-tabular text-[11px] text-slate-400 sm:inline">
                  · Direct to {profile.phone}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {QUICK_PROMPTS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setMessage(preset.text);
                      setValidationError(null);
                      messageInputRef.current?.focus();
                    }}
                    className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-white cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3.5 grid gap-3 lg:grid-cols-12">
              <div className="lg:col-span-3">
                <label
                  htmlFor="whatsapp-sender-name"
                  className="mb-1.5 block font-mono-tabular text-[10px] tracking-[0.14em] text-slate-400 uppercase"
                >
                  Your Name (optional)
                </label>
                <input
                  id="whatsapp-sender-name"
                  data-testid="whatsapp-name-input"
                  type="text"
                  maxLength={MAX_SENDER_NAME_LENGTH}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="e.g. Rohan"
                  className="w-full rounded-xl border border-white/12 bg-[#050814]/85 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400/60 focus:outline-none"
                />
              </div>

              <div className="lg:col-span-9">
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="whatsapp-message-input"
                    className="font-mono-tabular text-[10px] tracking-[0.14em] text-slate-400 uppercase"
                  >
                    Message
                  </label>
                  <span className="font-mono-tabular text-[10px] text-slate-500">
                    {message.length} / {MAX_WHATSAPP_MESSAGE_LENGTH}
                  </span>
                </div>
                <textarea
                  id="whatsapp-message-input"
                  ref={messageInputRef}
                  data-testid="whatsapp-message-input"
                  rows={2}
                  maxLength={MAX_WHATSAPP_MESSAGE_LENGTH}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  onKeyDown={handleComposerKeyDown}
                  placeholder="Type your message here — clicking Send opens WhatsApp pre-filled to Shuvam..."
                  className="w-full resize-none rounded-xl border border-white/12 bg-[#050814]/85 px-3.5 py-2.5 text-sm leading-relaxed text-white placeholder:text-slate-500 focus:border-emerald-400/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="min-h-[20px] text-xs" aria-live="polite">
                {validationError ? (
                  <span
                    data-testid="whatsapp-error"
                    className="text-rose-300"
                  >
                    {validationError}
                  </span>
                ) : sentNotice ? (
                  <span
                    data-testid="whatsapp-sent-notice"
                    className="text-emerald-300"
                  >
                    Opening WhatsApp with your message to {profile.phone}.
                  </span>
                ) : (
                  <span className="text-slate-400">
                    Opens WhatsApp directly with your typed message ready to send (Ctrl+Enter).
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {formattedPreview && (
                  <button
                    type="button"
                    data-testid="whatsapp-copy-msg-btn"
                    onClick={() => handleCopy('msg', formattedPreview)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                  >
                    {copiedField === 'msg' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-300" />
                        <span className="text-emerald-200">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-slate-400" />
                        <span>Copy Text</span>
                      </>
                    )}
                  </button>
                )}

                <a
                  ref={sendLinkRef}
                  href={whatsappSendUrl ?? profile.whatsappUrl}
                  data-testid="whatsapp-send-btn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-disabled={!validation.valid}
                  onClick={handleSendAttempt}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                    validation.valid
                      ? 'bg-emerald-400 text-[#04100A] hover:bg-emerald-300'
                      : 'border border-white/12 bg-white/[0.06] text-slate-400 hover:border-white/25 hover:text-slate-200'
                  }`}
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send to WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
};
