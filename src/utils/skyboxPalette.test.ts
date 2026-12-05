import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SKYBOX_KEYFRAMES,
  getNextSkyboxOverride,
  getSkyboxOverrideLabel,
  interpolateSkyboxPalette,
  lerpHexColor,
} from './skyboxPalette';

const HEX_RE = /^#[0-9a-f]{6}$/i;

test('lerpHexColor blends hex channels accurately and clamps t', () => {
  assert.equal(lerpHexColor('#000000', '#ffffff', 0), '#000000');
  assert.equal(lerpHexColor('#000000', '#ffffff', 1), '#ffffff');
  assert.equal(lerpHexColor('#000000', '#64c8ff', 0.5), '#326480');
  assert.equal(lerpHexColor('#102030', '#405060', -0.5), '#102030');
  assert.equal(lerpHexColor('#102030', '#405060', 1.5), '#405060');
});

test('interpolateSkyboxPalette maps Hero (0.0) to Deep Space Blues, Skills (0.29) to Nebula Violet, and Projects (0.48) to Golden Horizon', () => {
  const heroSky = interpolateSkyboxPalette(0);
  assert.equal(heroSky.moodId, 'deep-space');
  assert.equal(heroSky.label, 'Deep Space Blues');
  assert.equal(heroSky.horizon, SKYBOX_KEYFRAMES[0].horizon);
  assert.match(heroSky.eclipseRim, HEX_RE);
  assert.match(heroSky.auroraColor, HEX_RE);
  assert.match(heroSky.glowRgb, /^\d+, \d+, \d+$/);

  const skillsSky = interpolateSkyboxPalette(0.29);
  assert.equal(skillsSky.moodId, 'nebula-violet');
  assert.equal(skillsSky.label, 'Nebula Violet');

  const projectsSky = interpolateSkyboxPalette(0.48);
  assert.equal(projectsSky.moodId, 'golden-horizon');
  assert.equal(projectsSky.label, 'Golden Horizon');
  assert.equal(projectsSky.glow, '#f59e0b');
  assert.ok(projectsSky.glowIntensity > heroSky.glowIntensity);

  // Mid-Projects scroll should remain in the warm Golden Horizon mood
  const midProjectsSky = interpolateSkyboxPalette(0.56);
  assert.equal(midProjectsSky.moodId, 'golden-horizon');

  const contactSky = interpolateSkyboxPalette(1.0);
  assert.equal(contactSky.moodId, 'starlight-horizon');
});

test('interpolateSkyboxPalette produces valid interpolated colors and normalized sunDir across scroll range', () => {
  for (const progress of [-0.1, 0, 0.15, 0.29, 0.48, 0.62, 0.8, 1.2]) {
    const state = interpolateSkyboxPalette(progress);
    assert.match(state.zenith, HEX_RE);
    assert.match(state.horizon, HEX_RE);
    assert.match(state.nadir, HEX_RE);
    assert.match(state.glow, HEX_RE);
    assert.match(state.eclipseRim, HEX_RE);
    assert.match(state.auroraColor, HEX_RE);
    assert.match(state.fog, HEX_RE);
    assert.match(state.hemiSky, HEX_RE);
    const len = Math.hypot(...state.sunDir);
    assert.ok(Math.abs(len - 1) < 0.001, `Expected unit sunDir, got length ${len}`);
  }
});

test('interpolateSkyboxPalette gently harmonizes with non-default theme presets without losing section mood', () => {
  const base = interpolateSkyboxPalette(0.48, 'cyan');
  const emerald = interpolateSkyboxPalette(0.48, 'emerald');
  assert.equal(emerald.moodId, 'golden-horizon');
  assert.notEqual(emerald.glow, base.glow);
  assert.match(emerald.horizon, HEX_RE);
});

test('skyboxOverride locks mood cleanly and getNextSkyboxOverride cycles back to auto', () => {
  const lockedGold = interpolateSkyboxPalette(0.0, 'cyan', 'golden-horizon');
  assert.equal(lockedGold.moodId, 'golden-horizon');
  assert.equal(lockedGold.glow, '#f59e0b');
  assert.equal(getSkyboxOverrideLabel('auto'), 'Auto (Scroll)');
  assert.equal(getSkyboxOverrideLabel('golden-horizon'), 'Golden Horizon');

  let mode = getNextSkyboxOverride('auto');
  assert.equal(mode, 'deep-space');
  const visited = new Set<string>([mode]);
  for (let i = 0; i < 6; i++) {
    mode = getNextSkyboxOverride(mode);
    visited.add(mode);
  }
  assert.ok(visited.has('auto'));
  assert.ok(visited.has('golden-horizon'));
  assert.ok(visited.has('starlight-horizon'));
});
