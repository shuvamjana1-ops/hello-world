import test from 'node:test';
import assert from 'node:assert/strict';
import { portfolioConfig } from '../config/portfolio.config';
import {
  analyzeUrlSentinel,
  compareProjects,
  computeAchievements,
  computeSkillRadarAxes,
  getNextCrystalForm,
  parseVoiceCommand,
  stepRoverSimulation,
  type RoverState,
} from './futuristicFeatures';

test('getNextCrystalForm cycles cleanly across crystal -> knot -> helix -> crystal', () => {
  assert.equal(getNextCrystalForm('crystal'), 'knot');
  assert.equal(getNextCrystalForm('knot'), 'helix');
  assert.equal(getNextCrystalForm('helix'), 'crystal');
});

test('analyzeUrlSentinel classifies clean HTTPS URL as SAFE with 0 triggered rules', () => {
  const result = analyzeUrlSentinel('https://github.com/shuvamjana1-ops');
  assert.equal(result.verdict, 'SAFE');
  assert.equal(result.score, 0);
  assert.equal(result.rules.length, 13);
  assert.equal(result.triggeredCount, 0);
});

test('analyzeUrlSentinel flags multi-signal phishing URL as HIGH RISK with explainable rules', () => {
  const result = analyzeUrlSentinel(
    'http://secure-login-paypal-verify.account.evil.xyz:8080/update.exe?redirect=https://x.com'
  );
  assert.equal(result.verdict, 'HIGH RISK');
  assert.ok(result.score >= 45);
  assert.ok(result.triggeredCount >= 5);
  assert.equal(result.rules.length, 13);
});

test('stepRoverSimulation moves rover forward, updates heading, and respects reset', () => {
  const initial: RoverState = {
    x: 0,
    y: 0,
    headingDeg: 0,
    speed: 0,
    batteryPct: 95,
    ultrasonicCm: 180,
    imuPitchDeg: 0,
    imuRollDeg: 0,
    watchdogOk: true,
    packetSeq: 1,
  };

  const moved = stepRoverSimulation(initial, 'forward');
  assert.ok(moved.y < initial.y);
  assert.equal(moved.packetSeq, 2);

  const turned = stepRoverSimulation(moved, 'right');
  assert.equal(turned.headingDeg, 18);

  const reset = stepRoverSimulation(turned, 'reset');
  assert.equal(reset.x, 0);
  assert.equal(reset.y, 0);
  assert.equal(reset.headingDeg, 0);
});

test('compareProjects computes shared stack and synergy score accurately', () => {
  const sentinel = portfolioConfig.projects[0];
  const astra = portfolioConfig.projects[1];
  const comparison = compareProjects(sentinel, astra);
  assert.ok(comparison.sharedStack.includes('TypeScript'));
  assert.ok(comparison.uniqueToA.length > 0);
  assert.ok(comparison.uniqueToB.length > 0);
  assert.ok(comparison.synergyScore > 0 && comparison.synergyScore <= 100);
});

test('computeSkillRadarAxes computes averages across all 4 skill groups', () => {
  const axes = computeSkillRadarAxes(
    portfolioConfig.skills,
    portfolioConfig.skillGroups
  );
  assert.equal(axes.length, 4);
  assert.ok(axes.every((a) => a.average >= 70 && a.average <= 100));
});

test('parseVoiceCommand maps natural spoken phrases to structured intents', () => {
  assert.equal(parseVoiceCommand('engage warp speed').action, 'warp');
  assert.equal(parseVoiceCommand('turn on x-ray hologram').action, 'xray');
  assert.equal(parseVoiceCommand('open rover lab').action, 'lab');
  assert.equal(parseVoiceCommand('switch to emerald theme').payload, 'emerald');
  assert.equal(parseVoiceCommand('go to projects').payload, 'projects');
});

test('computeAchievements tracks unlocked badges and completion percentage', () => {
  const summary = computeAchievements(
    ['hero', 'about', 'skills', 'projects', 'experience', 'contact'],
    ['pulse', 'warp', 'lab'],
    6
  );
  assert.equal(summary.unlockedCount, 4);
  assert.equal(summary.totalCount, 8);
  assert.equal(summary.completionPct, 50);
});
