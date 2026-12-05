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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const PORTFOLIO_SYSTEM_INSTRUCTION =
  buildPortfolioSystemInstruction(portfolioConfig);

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

function classifyGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(raw)) {
    return {
      status: 403,
      message:
        'Gemini API authorization failed. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(raw)) {
    return {
      status: 429,
      message:
        'Rate limit reached for the current Gemini API quota. Please wait a moment and try again.',
    };
  }
  if (/NOT_FOUND|404/i.test(raw)) {
    return {
      status: 404,
      message: 'Requested Gemini model is unavailable right now.',
    };
  }
  return {
    status: 500,
    message: raw || 'Unable to complete Gemini request.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
      models: ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
    });
  });

  app.post('/api/gemini/chat', async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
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
            'Gemini API key is not configured. Check Settings > Secrets to attach GEMINI_API_KEY.',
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
          error: 'Gemini returned an empty reply. Please try rephrasing.',
        });
        return;
      }

      res.json({ reply, model, mode });
    } catch (err) {
      const { status, message } = classifyGeminiError(err);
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
