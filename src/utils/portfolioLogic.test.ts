import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFibonacciSpherePoints,
  computeScrollSectionState,
  filterProjectsByCategory,
  filterTimelineByType,
  getParticleBudget,
  interpolateCameraWaypoint,
  validateContactForm,
} from './portfolioLogic';
import { portfolioConfig } from '../config/portfolio.config';

test('computeScrollSectionState identifies active section and clamped progress', () => {
  const sections = [
    { id: 'hero', top: 0 },
    { id: 'about', top: 900 },
    { id: 'skills', top: 1800 },
    { id: 'contact', top: 2700 },
  ];

  const atTop = computeScrollSectionState(0, sections, 2700, 900);
  assert.equal(atTop.activeId, 'hero');
  assert.equal(atTop.progress, 0);

  const midAbout = computeScrollSectionState(750, sections, 2700, 900);
  assert.equal(midAbout.activeId, 'about');
  assert.ok(midAbout.progress > 0.25 && midAbout.progress < 0.3);

  const pastBottom = computeScrollSectionState(3200, sections, 2700, 900);
  assert.equal(pastBottom.activeId, 'contact');
  assert.equal(pastBottom.progress, 1);
});

test('interpolateCameraWaypoint smoothly descends through vertical 3D zones', () => {
  const start = interpolateCameraWaypoint(0);
  assert.deepEqual(start.position, [0.3, 0.3, 8.2]);

  const end = interpolateCameraWaypoint(1);
  assert.deepEqual(end.position, [0.0, -28.0, 6.8]);

  const mid = interpolateCameraWaypoint(0.5);
  assert.ok(mid.position[1] < -10 && mid.position[1] > -20);
});

test('computeFibonacciSpherePoints places nodes on exact sphere radius', () => {
  const radius = 2.4;
  const pts = computeFibonacciSpherePoints(10, radius);
  assert.equal(pts.length, 10);

  for (const [x, y, z] of pts) {
    const dist = Math.hypot(x, y, z);
    assert.ok(Math.abs(dist - radius) < 0.01, `Expected radius ${radius}, got ${dist}`);
  }
});

test('validateContactForm rejects empty/invalid inputs and accepts valid data', () => {
  const empty = validateContactForm({ name: '', email: 'bad', message: 'hi' });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.message);

  const valid = validateContactForm({
    name: 'Shuvam Jana',
    email: 'shuvamjana1@gmail.com',
    message: 'Interested in collaborating on an Arduino IoT project.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('filterProjectsByCategory filters accurately', () => {
  const all = filterProjectsByCategory(portfolioConfig.projects, 'All');
  assert.equal(all.length, portfolioConfig.projects.length);

  const aiWeb = filterProjectsByCategory(portfolioConfig.projects, 'AI & Web');
  assert.ok(aiWeb.length > 0);
  assert.ok(aiWeb.every((p) => p.category === 'AI & Web'));
});

test('filterTimelineByType separates Education, Work & Leadership, and Discipline', () => {
  const all = filterTimelineByType(portfolioConfig.experience, 'All');
  assert.equal(all.length, 6);

  const education = filterTimelineByType(portfolioConfig.experience, 'Education');
  assert.equal(education.length, 3);
  assert.ok(education.some((item) => item.company === 'Contai Model Institution'));
  assert.ok(education.some((item) => item.company === 'JIS University'));

  const discipline = filterTimelineByType(portfolioConfig.experience, 'Discipline');
  assert.equal(discipline.length, 1);
  assert.equal(discipline[0].role, 'Martial Artist');
});

test('getParticleBudget scales down for mobile and reduced motion', () => {
  const desktop = getParticleBudget({
    isMobile: false,
    prefersReducedMotion: false,
    desktopParticles: 380,
    mobileParticles: 120,
    desktopStars: 820,
    mobileStars: 220,
  });
  const mobileReduced = getParticleBudget({
    isMobile: true,
    prefersReducedMotion: true,
    desktopParticles: 380,
    mobileParticles: 120,
    desktopStars: 820,
    mobileStars: 220,
  });

  assert.equal(desktop.particles, 380);
  assert.equal(desktop.stars, 820);
  assert.equal(mobileReduced.particles, 60);
  assert.equal(mobileReduced.stars, 110);
});
