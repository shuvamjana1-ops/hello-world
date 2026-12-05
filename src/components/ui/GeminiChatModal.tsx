import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Bot,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  User,
  X,
  Zap,
} from 'lucide-react';
import type { ChatModelMode } from '../../utils/geminiChatHelpers';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  modelLabel?: string;
}

interface GeminiChatModalProps {
  open: boolean;
  onClose: () => void;
  queuedPrompt?: { id: number; text: string } | null;
  onClearQueuedPrompt?: () => void;
}

const STARTER_PROMPTS = [
  'Which of Shuvam’s projects have live demos?',
  'Explain the ASTRA-X Arduino rover architecture',
  'Summarize Shuvam’s education & Medha Sandhani role',
];

const INITIAL_WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'model',
  text: 'Hey! Ask me anything about my projects, JIS University coursework, Contai Model Institution background, Medha Sandhani quiz tech, or Arduino IoT builds.',
  modelLabel: 'Portfolio Q&A',
};

/**
 * Multi-turn Gemini chatbot drawer/modal backed by server-side /api/gemini/chat.
 * Maintains conversation history across turns and lets visitors switch between
 * General (gemini-4-hydrogen) and Fast (gemini-3.1-flash-lite) modes.
 */
export const GeminiChatModal: React.FC<GeminiChatModalProps> = ({
  open,
  onClose,
  queuedPrompt = null,
  onClearQueuedPrompt,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_WELCOME]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<ChatModelMode>('general');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const threadEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastQueuedIdRef = useRef<number | null>(null);
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;

  useEffect(() => {
    if (!open) return;
    window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
    };

    // Pass prior conversation turns (excluding the initial static greeting) as multi-turn history
    const historyPayload = messagesRef.current
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: historyPayload,
          mode,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        model?: string;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setError(
          data.error ||
            'Could not reach the Q&A service right now. Please try again.'
        );
        return;
      }

      const modelMsg: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: data.reply,
        modelLabel:
          data.model === 'gemini-3.1-flash-lite'
            ? 'Quick reply'
            : 'Detailed reply',
      };
      setMessages((prev) => [...prev, modelMsg]);
    } catch {
      setError('Network error while reaching the Q&A endpoint.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open || !queuedPrompt) return;
    if (lastQueuedIdRef.current === queuedPrompt.id) return;
    lastQueuedIdRef.current = queuedPrompt.id;
    onClearQueuedPrompt?.();
    void sendMessage(queuedPrompt.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, queuedPrompt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setMessages([INITIAL_WELCOME]);
    setError(null);
    setInput('');
    inputRef.current?.focus();
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          data-testid="gemini-chat-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[96] flex items-center justify-center bg-[#04060d]/80 p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gemini-chat-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[min(640px,88vh)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#080d1c]/96 shadow-[0_28px_72px_-16px_rgba(0,0,0,0.9)]"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0b1226] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-400/15 text-cyan-200">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <h2
                    id="gemini-chat-title"
                    className="font-display text-sm font-bold text-white sm:text-base"
                  >
                    Portfolio Q&A
                  </h2>
                  <p className="font-mono-tabular text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                    Ask about Shuvam’s work & projects
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Reply Speed Toggle */}
                <div
                  role="group"
                  aria-label="Select reply style"
                  className="inline-flex rounded-xl border border-white/12 bg-[#050814] p-0.5"
                >
                  <button
                    type="button"
                    data-testid="chat-mode-general"
                    aria-pressed={mode === 'general'}
                    onClick={() => setMode('general')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      mode === 'general'
                        ? 'bg-white/[0.12] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>Detailed</span>
                  </button>
                  <button
                    type="button"
                    data-testid="chat-mode-fast"
                    aria-pressed={mode === 'fast'}
                    onClick={() => setMode('fast')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      mode === 'fast'
                        ? 'bg-white/[0.12] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Zap className="h-3 w-3" />
                    <span>Quick</span>
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="chat-reset-btn"
                  onClick={handleReset}
                  title="Reset conversation"
                  aria-label="Reset conversation"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-slate-300 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  data-testid="close-gemini-chat"
                  onClick={onClose}
                  aria-label="Close Portfolio Q&A"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-slate-300 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Message Thread */}
            <div
              data-testid="gemini-chat-thread"
              aria-live="polite"
              className="flex-1 space-y-4 overflow-y-auto px-5 py-4"
            >
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${
                      isUser ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                        isUser
                          ? 'border-violet-400/40 bg-violet-500/20 text-violet-200'
                          : 'border-cyan-400/35 bg-cyan-400/15 text-cyan-200'
                      }`}
                    >
                      {isUser ? (
                        <User className="h-3.5 w-3.5" />
                      ) : (
                        <Bot className="h-3.5 w-3.5" />
                      )}
                    </div>

                    <div
                      className={`max-w-[82%] rounded-2xl border px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? 'border-violet-400/30 bg-violet-500/18 text-white'
                          : 'border-white/10 bg-[#0e162e] text-slate-100'
                      }`}
                    >
                      {msg.text}
                      {!isUser && msg.modelLabel && (
                        <div className="mt-2 font-mono-tabular text-[10px] tracking-wider text-slate-400 uppercase">
                          {msg.modelLabel}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-start gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cyan-400/35 bg-cyan-400/15 text-cyan-200">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#0e162e] px-4 py-3 text-xs text-slate-300">
                    Replying...
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  data-testid="gemini-chat-error"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/12 px-4 py-3 text-xs text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                  <span>{error}</span>
                </div>
              )}

              <div ref={threadEndRef} />
            </div>

            {/* Starter Prompt Suggestions (shown when conversation is fresh) */}
            {messages.length <= 1 && (
              <div className="flex flex-wrap gap-2 border-t border-white/8 bg-[#090f21] px-5 py-2.5">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    disabled={loading}
                    className="rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-left text-[11px] text-slate-200 transition-colors hover:border-cyan-300/45 hover:bg-cyan-400/10 hover:text-white cursor-pointer disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="flex items-end gap-2.5 border-t border-white/10 bg-[#0b1226] px-4 py-3"
            >
              <textarea
                ref={inputRef}
                data-testid="gemini-chat-input"
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void sendMessage(input);
                  }
                }}
                placeholder="Ask about Shuvam’s projects, Arduino IoT builds, skills, or background..."
                aria-label="Ask Portfolio Q&A"
                className="max-h-28 min-h-[40px] flex-1 resize-none rounded-xl border border-white/15 bg-[#050814] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-white/40 focus:outline-none"
              />

              <button
                type="submit"
                data-testid="gemini-chat-send"
                disabled={loading || !input.trim()}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-slate-100 px-4 text-xs font-semibold text-[#05070F] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send</span>
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
