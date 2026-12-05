import assert from 'node:assert/strict';
import test from 'node:test';
import { portfolioConfig } from '../config/portfolio.config';
import {
  buildResumePlainText,
  computeExplorerProgress,
  computeScrollSectionState,
  computeSectionParticleState,
  filterProjectsByCategory,
  filterTimelineByType,
  findProjectsBySkill,
  getSceneBudget,
  groupSkillsByCategory,
  interpolateCameraSpline,
  SECTION_WAYPOINTS,
  validateContactForm,
} from './portfolioLogic';

test('interpolateCameraSpline flies smoothly along all 6 waypoints and pulls back at Contact', () => {
  const start = interpolateCameraSpline(0);
  const mid = interpolateCameraSpline(0.5);
  const end = interpolateCameraSpline(1);

  assert.deepEqual(start.position, SECTION_WAYPOINTS[0].position);
  assert.deepEqual(end.position, SECTION_WAYPOINTS[SECTION_WAYPOINTS.length - 1].position);
  assert.ok(start.position[1] > mid.position[1]);
  assert.ok(mid.position[1] > end.position[1]);
  // Dramatic pull-back at Contact finale
  assert.ok(end.position[2] > start.position[2] + 2);
});

test('computeScrollSectionState calculates active section index and percentage', () => {
  const sections = [
    { id: 'hero', top: 0 },
    { id: 'about', top: 900 },
    { id: 'skills', top: 1800 },
    { id: 'projects', top: 2700 },
  ];
  const state = computeScrollSectionState(1550, sections, 3100, 900);
  assert.equal(state.activeId, 'skills');
  assert.equal(state.activeIndex, 2);
  assert.equal(state.percent, 50);

  const bottom = computeScrollSectionState(3100, sections, 3100, 900);
  assert.equal(bottom.activeId, 'projects');
  assert.equal(bottom.activeIndex, 3);
  assert.equal(bottom.percent, 100);
});

test('groupSkillsByCategory organizes all skills into the 4 glass cards', () => {
  const grouped = groupSkillsByCategory(
    portfolioConfig.skills,
    portfolioConfig.skillGroups
  );
  assert.equal(Object.keys(grouped).length, 4);
  assert.ok(grouped['Frontend'].length >= 2);
  assert.ok(grouped['Backend'].length >= 2);
  assert.ok(grouped['Hardware & IoT'].length >= 2);
  assert.ok(grouped['Tools & Craft'].length >= 2);
});

test('filterProjectsByCategory and filterTimelineByType filter accurately', () => {
  const iot = filterProjectsByCategory(portfolioConfig.projects, 'IoT & Hardware');
  assert.equal(iot.length, 1);
  assert.equal(iot[0].id, 'astra-x');

  const edu = filterTimelineByType(portfolioConfig.experience, 'Education');
  assert.equal(edu.length, 3);
  const disc = filterTimelineByType(portfolioConfig.experience, 'Discipline');
  assert.equal(disc.length, 1);
});

test('validateContactForm rejects invalid entries and accepts valid input', () => {
  assert.equal(
    validateContactForm({ name: 'A', email: 'invalid', message: 'hi' }).valid,
    false
  );
  assert.equal(
    validateContactForm({
      name: 'Shuvam Jana',
      email: 'shuvamjana1@gmail.com',
      message: 'Let us collaborate on an Arduino IoT telemetry project.',
    }).valid,
    true
  );
});

test('getSceneBudget scales down shards, particles, and stars for mobile & reduced motion', () => {
  const desktop = getSceneBudget({
    isMobile: false,
    prefersReducedMotion: false,
    desktopShards: 44,
    mobileShards: 18,
    desktopParticles: 340,
    mobileParticles: 110,
    desktopStars: 640,
    mobileStars: 180,
  });
  const mobileReduced = getSceneBudget({
    isMobile: true,
    prefersReducedMotion: true,
    desktopShards: 44,
    mobileShards: 18,
    desktopParticles: 340,
    mobileParticles: 110,
    desktopStars: 640,
    mobileStars: 180,
  });
  assert.ok(mobileReduced.shards < desktop.shards);
  assert.ok(mobileReduced.particles < desktop.particles);
  assert.ok(mobileReduced.stars < desktop.stars);
});

test('buildResumePlainText contains authentic user details and real GitHub links', () => {
  const resume = buildResumePlainText(portfolioConfig);
  assert.ok(resume.includes('SHUVAM JANA'));
  assert.ok(resume.includes('JIS University'));
  assert.ok(resume.includes('Contai Model Institution'));
  assert.ok(resume.includes('Medha Sandhani Quiz Organization'));
  assert.ok(resume.includes('https://chai-khata.shuvamjana1.workers.dev'));
});

test('computeSectionParticleState shifts color, intensity, opacity, and parallax per section and scroll progress', () => {
  const aboutQuiet = computeSectionParticleState({
    activeIndex: 1,
    scrollProgress: 0.2,
    scrollVelocity: 0,
    sections: portfolioConfig.sections,
  });
  const projectsScrolling = computeSectionParticleState({
    activeIndex: 3,
    scrollProgress: 0.65,
    scrollVelocity: 0.6,
    sections: portfolioConfig.sections,
  });
  const contactFinale = computeSectionParticleState({
    activeIndex: 5,
    scrollProgress: 1,
    scrollVelocity: 0,
    sections: portfolioConfig.sections,
  });

  assert.equal(aboutQuiet.primaryColor, portfolioConfig.sections[1].lightColor);
  assert.equal(projectsScrolling.primaryColor, portfolioConfig.sections[3].lightColor);
  assert.equal(contactFinale.primaryColor, portfolioConfig.sections[5].lightColor);
  assert.ok(projectsScrolling.intensity > aboutQuiet.intensity);
  assert.ok(projectsScrolling.streamOpacity > aboutQuiet.streamOpacity);
  assert.ok(projectsScrolling.swirlSpeed > aboutQuiet.swirlSpeed);
  assert.ok(contactFinale.parallaxY > projectsScrolling.parallaxY);
  assert.ok(projectsScrolling.parallaxY > aboutQuiet.parallaxY);
});

test('findProjectsBySkill matches real projects for hardware, mobile, and backend skills', () => {
  const arduinoSkill = portfolioConfig.skills.find((s) => s.id === 'arduino-iot')!;
  const arduinoMatches = findProjectsBySkill(arduinoSkill, portfolioConfig.projects);
  assert.ok(arduinoMatches.some((p) => p.id === 'astra-x'));

  const mobileSkill = portfolioConfig.skills.find((s) => s.id === 'pwa-mobile')!;
  const mobileMatches = findProjectsBySkill(mobileSkill, portfolioConfig.projects);
  assert.ok(mobileMatches.some((p) => p.id === 'sehat-sathi'));
  assert.ok(mobileMatches.some((p) => p.id === 'chai-khata'));
});

test('computeExplorerProgress computes discovery milestones and architect rank cleanly', () => {
  const initial = computeExplorerProgress(['hero', 'hero'], []);
  assert.equal(initial.visitedCount, 1);
  assert.equal(initial.allSectionsExplored, false);
  assert.equal(initial.rankLabel, 'Scout');

  const mid = computeExplorerProgress(['hero', 'about', 'skills'], ['explode']);
  assert.equal(mid.visitedCount, 3);
  assert.equal(mid.rankLabel, 'Navigator');

  const complete = computeExplorerProgress(
    ['hero', 'about', 'skills', 'projects', 'experience', 'contact'],
    ['explode', 'chat', 'terminal']
  );
  assert.equal(complete.visitedCount, 6);
  assert.equal(complete.allSectionsExplored, true);
  assert.equal(complete.percent, 100);
  assert.equal(complete.rankLabel, 'Core Architect');
});

