import assert from 'node:assert/strict';
import test from 'node:test';
import { portfolioConfig } from '../config/portfolio.config';
import {
  buildPortfolioSystemInstruction,
  resolveChatModel,
  sanitizeChatHistory,
} from './geminiChatHelpers';

test('resolveChatModel maps modes cleanly to valid free-tier Gemini models', () => {
  assert.deepEqual(resolveChatModel('general'), {
    mode: 'general',
    model: 'gemini-4-hydrogen',
  });
  assert.deepEqual(resolveChatModel('fast'), {
    mode: 'fast',
    model: 'gemini-3.1-flash-lite',
  });
  assert.deepEqual(resolveChatModel('unknown'), {
    mode: 'general',
    model: 'gemini-4-hydrogen',
  });
});

test('sanitizeChatHistory trims invalid entries and ensures history starts with a user turn', () => {
  const result = sanitizeChatHistory([
    { role: 'model', text: 'Welcome greeting that should not lead history' },
    { role: 'user', text: 'Tell me about ASTRA-X' },
    { role: 'invalid', text: 'Ignored' },
    { role: 'model', text: '   ' },
    { role: 'model', text: 'ASTRA-X is an Arduino Uno WiFi + FastAPI rover.' },
  ]);

  assert.equal(result.length, 2);
  assert.equal(result[0].role, 'user');
  assert.equal(result[0].parts[0].text, 'Tell me about ASTRA-X');
  assert.equal(result[1].role, 'model');
  assert.equal(
    result[1].parts[0].text,
    'ASTRA-X is an Arduino Uno WiFi + FastAPI rover.'
  );
});

test('buildPortfolioSystemInstruction grounds assistant in authentic Shuvam Jana data', () => {
  const instruction = buildPortfolioSystemInstruction(portfolioConfig);
  assert.ok(instruction.includes('SHUVAM JANA'));
  assert.ok(instruction.includes('JIS University'));
  assert.ok(instruction.includes('Contai Model Institution'));
  assert.ok(instruction.includes('Medha Sandhani Quiz Organization'));
  assert.ok(instruction.includes('https://chai-khata.shuvamjana1.workers.dev'));
  assert.ok(instruction.includes('ASTRA-X Rover Mission Control'));
});
