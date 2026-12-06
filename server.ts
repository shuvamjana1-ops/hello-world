import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { portfolioConfig } from './src/config/portfolio.config.ts';
import {
  buildPortfolioSystemInstruction,
  resolveChatModel,
  sanitizeChatHistory,
} from './src/utils/geminiChatHelpers.ts';
import {
  classifySafeApiError,
  createSlidingWindowRateLimiter,
} from './src/utils/serverSecurity.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const PORTFOLIO_SYSTEM_INSTRUCTION =
  buildPortfolioSystemInstruction(portfolioConfig);

const checkChatRateLimit = createSlidingWindowRateLimiter({
  maxRequests: 20,
  windowMs: 60_000,
});

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), geolocation=(), payment=()'
    );
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/gemini/chat', async (req, res) => {
    try {
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      const limit = checkChatRateLimit(clientIp);
      if (!limit.allowed) {
        res.setHeader('Retry-After', String(limit.retryAfterSec));
        res.status(429).json({
          error: 'Too many requests right now. Please wait a moment and try again.',
        });
        return;
      }

      if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        res.status(400).json({ error: 'Invalid request body.' });
        return;
      }

      const body = req.body as {
        message?: unknown;
        history?: unknown;
        mode?: unknown;
      };
      const message =
        typeof body.message === 'string' ? body.message.trim() : '';

      if (!message) {
        res.status(400).json({ error: 'Please enter a message to send.' });
        return;
      }

      if (message.length > 3000) {
        res
          .status(400)
          .json({ error: 'Message is too long (maximum 3000 characters).' });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'The Q&A service is not configured right now. Please try again later.',
        });
        return;
      }

      const { mode, model } = resolveChatModel(
        typeof body.mode === 'string' ? body.mode : undefined
      );
      const history = sanitizeChatHistory(body.history);

      const chat = ai.chats.create({
        model,
        history,
        config: {
          systemInstruction: PORTFOLIO_SYSTEM_INSTRUCTION,
          ...(model === 'gemini-4-hydrogen'
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
        },
      });

      const response = await chat.sendMessage({ message });
      const reply = (response.text ?? '').trim();

      if (!reply) {
        res.status(502).json({
          error: 'No reply was generated. Please try rephrasing your question.',
        });
        return;
      }

      res.json({ reply, model, mode });
    } catch (err) {
      const { status, message } = classifySafeApiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
