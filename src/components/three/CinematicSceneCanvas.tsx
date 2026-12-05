import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, ChromaticAberration, EffectComposer } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { portfolioConfig } from '../../config/portfolio.config';
import {
  computeSectionParticleState,
  getSceneBudget,
  interpolateCameraSpline,
} from '../../utils/portfolioLogic';
import { checkWebGLAvailable } from '../../utils/webglDetector';
import {
  THEME_PRESETS,
  type ThemePresetId,
} from '../../utils/terminalEngine';
import type { CrystalFormId } from '../../utils/futuristicFeatures';
import {
  SKYBOX_KEYFRAMES,
  interpolateSkyboxPalette,
  type SkyboxOverrideMode,
} from '../../utils/skyboxPalette';

interface CinematicSceneCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  crystalOrbitRef?: React.MutableRefObject<{ x: number; y: number }>;
  activeIndex: number;
  isSoftwareGl: boolean;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  liteMode: boolean;
  themePreset: ThemePresetId;
  skyboxOverride?: SkyboxOverrideMode;
  explodedCrystal: boolean;
  pulseSignal: number;
  warpMode?: boolean;
  xrayMode?: boolean;
  crystalForm?: CrystalFormId;
  zeroGravity?: boolean;
}

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0.2, 0.05, 0);
const _dummy = new THREE.Object3D();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _particlePrimary = new THREE.Color();
const _particleSecondary = new THREE.Color();
const _particleBlend = new THREE.Color();
const _skyZenith = new THREE.Color();
const _skyHorizon = new THREE.Color();
const _skyNadir = new THREE.Color();
const _skyGlow = new THREE.Color();
const _skyEclipseRim = new THREE.Color();
const _skyAurora = new THREE.Color();
const _skyFog = new THREE.Color();
const _skyHemi = new THREE.Color();
const _skySunDir = new THREE.Vector3();
const _meteorColor = new THREE.Color();

/**
 * Generates a soft radial-glow CanvasTexture so particle streams render as crisp luminous orbs.
 */
function createOrbTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.38, 'rgba(255, 255, 255, 0.8)');
    grad.addColorStop(0.75, 'rgba(255, 255, 255, 0.16)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a linear-space brushed titanium roughness/bump CanvasTexture.
 */
function createBrushedMetalMap(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      const shade = 104 + Math.round(((y * 29) % 48) + Math.sin(y * 0.45) * 14);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, size, 1);
    }
    ctx.strokeStyle = 'rgba(220,220,220,0.18)';
    for (let i = 0; i < 42; i++) {
      const yy = (i * 19) % size;
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.lineTo(size, yy);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/**
 * Generates an sRGB procedural photovoltaic solar-cell array CanvasTexture for the ASTRA-X rover.
 */
function createSolarPanelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#091a38';
    ctx.fillRect(0, 0, w, h);

    // Individual silicon cells
    const cols = 8;
    const rows = 4;
    const cw = w / cols;
    const ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#0d2650' : '#0b2045';
        ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
      }
    }

    // Fine silver busbars
    ctx.strokeStyle = 'rgba(148, 210, 255, 0.45)';
    ctx.lineWidth = 1;
    for (let c = 1; c < cols; c++) {
      ctx.beginPath();
      ctx.moveTo(c * cw, 0);
      ctx.lineTo(c * cw, h);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * ch);
      ctx.lineTo(w, r * ch);
      ctx.stroke();
    }

    // Crisp outer frame
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w - 4, h - 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  return tex;
}

/**
 * Generates a soft radial contact shadow CanvasTexture for grounding 3D assemblies.
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 4, half, half, half);
    grad.addColorStop(0, 'rgba(2, 6, 18, 0.82)');
    grad.addColorStop(0.55, 'rgba(2, 6, 18, 0.34)');
    grad.addColorStop(1, 'rgba(2, 6, 18, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Configures RoomEnvironment IBL reflections, ACES Filmic tone mapping, and depth fog.
 */
function SceneSetup() {
  const { gl, scene } = useThree();

  useEffect(() => {
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.08;

    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.fog = new THREE.FogExp2(portfolioConfig.theme.background, 0.032);

    return () => {
      envTex.dispose();
      pmrem.dispose();
      scene.environment = null;
    };
  }, [gl, scene]);

  return null;
}

const SKYBOX_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalDir;

  void main() {
    vLocalDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKYBOX_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uZenithColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uNadirColor;
  uniform vec3 uGlowColor;
  uniform vec3 uEclipseRimColor;
  uniform vec3 uAuroraColor;
  uniform vec3 uSunDir;
  uniform float uTime;
  uniform float uGlowIntensity;
  uniform float uWarpFactor;
  uniform float uPulseFlash;

  varying vec3 vLocalDir;

  void main() {
    vec3 dir = normalize(vLocalDir);
    float elevation = dir.y;

    // Smooth atmospheric vertical gradient: nadir -> horizon -> zenith
    float upperMix = smoothstep(-0.10, 0.52, elevation);
    float lowerMix = smoothstep(-0.50, 0.04, elevation);
    vec3 sky = mix(uNadirColor, uHorizonColor, lowerMix);
    sky = mix(sky, uZenithColor, upperMix);

    // Subtle luminous horizon band (calibrated in linear space so midnight contrast stays rich)
    float horizonBand = exp(-pow((elevation + 0.05) * 4.4, 2.0));
    sky += uHorizonColor * horizonBand * 0.35;

    // Soft directional celestial aura + eclipsed orb with atmospheric corona
    vec3 sunDir = normalize(uSunDir);
    float sunDot = max(dot(dir, sunDir), 0.0);
    float wideAura = pow(sunDot, 3.0) * 0.062;
    float tightCore = pow(sunDot, 11.0) * 0.052;
    sky += uGlowColor * (wideAura + tightCore) * uGlowIntensity;

    // Distant astronomical eclipse disc with a razor-fine, subtle atmospheric corona
    float eclipseCore = smoothstep(0.9980, 0.9987, sunDot);
    float outsideMoon = 1.0 - eclipseCore;
    float eclipseRing = exp(-pow((sunDot - 0.9979) * 1150.0, 2.0)) * outsideMoon;
    float softCorona = pow(sunDot, 36.0) * 0.045 * outsideMoon;
    sky *= (1.0 - eclipseCore * 0.72);
    sky += uEclipseRimColor * (eclipseRing * (0.18 + uPulseFlash * 0.28) + softCorona * (0.85 + uPulseFlash * 0.6));

    // Flowing multi-band celestial aurora curtains drifting across upper hemisphere
    float az = atan(dir.x, -dir.z + 1e-4);
    float curtainWave = sin(az * 3.2 + uTime * (0.18 + uWarpFactor * 0.35) + sin(az * 1.7 - uTime * 0.12) * 1.4);
    float curtainFold = sin(az * 7.0 - uTime * 0.24 + elevation * 4.5);
    float auroraShape = smoothstep(0.24, 0.98, curtainWave * 0.6 + curtainFold * 0.4);
    float auroraVert = exp(-pow((elevation - 0.25) * 4.8, 2.0));
    sky += uAuroraColor * auroraShape * auroraVert * (0.042 + uWarpFactor * 0.055 + uPulseFlash * 0.05);

    // Organic, low-contrast celestial nebula wisps (zero texture dependency)
    float wispA = sin(dir.x * 3.6 + dir.z * 2.2 + uTime * 0.14) * cos(dir.y * 5.2 - uTime * 0.09);
    float wispB = sin(dir.z * 4.4 - dir.x * 2.8 - uTime * 0.11);
    float nebulaMask = smoothstep(0.22, 0.95, (wispA * 0.55 + wispB * 0.45) * 0.5 + 0.5);
    float bandFade = exp(-pow((elevation - 0.08) * 3.0, 2.0));
    sky += mix(uHorizonColor, uGlowColor, 0.38) * nebulaMask * bandFade * (0.045 + uWarpFactor * 0.04);

    // Subtle deep-sky zenith starlight shimmer
    float gridHash = fract(sin(dot(floor(dir * 165.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    float microStar = step(0.9968, gridHash) * smoothstep(-0.08, 0.35, elevation);
    float twinkle = 0.65 + 0.35 * sin(uTime * 1.4 + gridHash * 62.83);
    sky += vec3(0.75, 0.88, 1.0) * microStar * twinkle * 0.18;

    gl_FragColor = vec4(sky, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const FRESNEL_AURA_VERTEX = /* glsl */ `
  varying vec3 vNormalDir;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalDir = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRESNEL_AURA_FRAGMENT = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uTime;
  uniform float uPulse;

  varying vec3 vNormalDir;
  varying vec3 vViewDir;

  void main() {
    float ndotv = clamp(dot(normalize(vNormalDir), normalize(vViewDir)), 0.0, 1.0);
    float rim = pow(1.0 - ndotv, 2.85);
    float shimmer = 0.5 + 0.5 * sin(uTime * 1.8 + vNormalDir.y * 5.0 + vNormalDir.x * 3.0);
    vec3 col = mix(uColorA, uColorB, shimmer);
    float alpha = rim * (0.42 + uPulse * 0.45);
    gl_FragColor = vec4(col * (1.1 + uPulse * 0.6), alpha);
  }
`;

/**
 * Dynamic Celestial Skybox Dome: camera-centered procedural GLSL atmosphere with
 * eclipsed celestial orb, atmospheric corona, aurora curtains, and subtle scroll transitions.
 */
function DynamicCelestialSkybox({
  scrollProgressRef,
  themePreset,
  skyboxOverride,
  pulseSignal,
  isSoftwareGl,
  prefersReducedMotion,
  warpMode,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  themePreset: ThemePresetId;
  skyboxOverride: SkyboxOverrideMode;
  pulseSignal: number;
  isSoftwareGl: boolean;
  prefersReducedMotion: boolean;
  warpMode: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const pulseFlashRef = useRef(0);
  const { camera, scene } = useThree();

  useEffect(() => {
    if (pulseSignal > 0) {
      pulseFlashRef.current = 1;
    }
  }, [pulseSignal]);

  const initialSky = useMemo(
    () => interpolateSkyboxPalette(0, themePreset, skyboxOverride),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const skyGeo = useMemo(() => new THREE.SphereGeometry(88, 40, 28), []);
  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uZenithColor: { value: new THREE.Color(initialSky.zenith) },
          uHorizonColor: { value: new THREE.Color(initialSky.horizon) },
          uNadirColor: { value: new THREE.Color(initialSky.nadir) },
          uGlowColor: { value: new THREE.Color(initialSky.glow) },
          uEclipseRimColor: { value: new THREE.Color(initialSky.eclipseRim) },
          uAuroraColor: { value: new THREE.Color(initialSky.auroraColor) },
          uSunDir: { value: new THREE.Vector3(...initialSky.sunDir) },
          uTime: { value: 0 },
          uGlowIntensity: { value: initialSky.glowIntensity },
          uWarpFactor: { value: 0 },
          uPulseFlash: { value: 0 },
        },
        vertexShader: SKYBOX_VERTEX_SHADER,
        fragmentShader: SKYBOX_FRAGMENT_SHADER,
        side: THREE.BackSide,
        depthWrite: false,
        depthTest: false,
        fog: false,
      }),
    [initialSky]
  );

  useEffect(() => {
    return () => {
      skyGeo.dispose();
      skyMat.dispose();
    };
  }, [skyGeo, skyMat]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.1);
    const snapImmediate = prefersReducedMotion || isSoftwareGl;
    const smoothLerp = snapImmediate ? 1 : Math.min(1, dt * 4.4);
    pulseFlashRef.current = THREE.MathUtils.damp(pulseFlashRef.current, 0, 3.2, dt);

    // Keep dome centered around the spline camera so horizon stays infinitely distant
    if (meshRef.current) {
      meshRef.current.position.copy(camera.position);
      if (!prefersReducedMotion) {
        meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.008;
      }
    }

    const sky = interpolateSkyboxPalette(
      scrollProgressRef.current,
      themePreset,
      skyboxOverride
    );
    _skyZenith.set(sky.zenith);
    _skyHorizon.set(sky.horizon);
    _skyNadir.set(sky.nadir);
    _skyGlow.set(sky.glow);
    _skyEclipseRim.set(sky.eclipseRim);
    _skyAurora.set(sky.auroraColor);
    _skyFog.set(sky.fog);
    _skySunDir.set(sky.sunDir[0], sky.sunDir[1], sky.sunDir[2]);

    const u = skyMat.uniforms;
    (u.uZenithColor.value as THREE.Color).lerp(_skyZenith, smoothLerp);
    (u.uHorizonColor.value as THREE.Color).lerp(_skyHorizon, smoothLerp);
    (u.uNadirColor.value as THREE.Color).lerp(_skyNadir, smoothLerp);
    (u.uGlowColor.value as THREE.Color).lerp(_skyGlow, smoothLerp);
    (u.uEclipseRimColor.value as THREE.Color).lerp(_skyEclipseRim, smoothLerp);
    (u.uAuroraColor.value as THREE.Color).lerp(_skyAurora, smoothLerp);
    (u.uSunDir.value as THREE.Vector3).lerp(_skySunDir, smoothLerp);
    u.uGlowIntensity.value = snapImmediate
      ? sky.glowIntensity
      : THREE.MathUtils.damp(
          u.uGlowIntensity.value as number,
          sky.glowIntensity,
          4.0,
          dt
        );
    u.uWarpFactor.value = snapImmediate
      ? warpMode
        ? 1
        : 0
      : THREE.MathUtils.damp(
          u.uWarpFactor.value as number,
          warpMode ? 1 : 0,
          4.2,
          dt
        );
    u.uPulseFlash.value = pulseFlashRef.current;
    if (!prefersReducedMotion) {
      u.uTime.value = state.clock.getElapsedTime();
    }

    // Harmonize exponential scene fog smoothly with the active skybox atmosphere
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerp(_skyFog, smoothLerp);
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={skyGeo}
      material={skyMat}
      renderOrder={-10}
      frustumCulled={false}
    />
  );
}

/**
 * 3D Shooting Star / Meteor Shower gliding diagonally across deep space,
 * tinted by the active celestial skybox palette and boosted by Warp or Pulse.
 */
function CelestialMeteorShower({
  scrollProgressRef,
  themePreset,
  skyboxOverride,
  pulseSignal,
  prefersReducedMotion,
  warpMode,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  themePreset: ThemePresetId;
  skyboxOverride: SkyboxOverrideMode;
  pulseSignal: number;
  prefersReducedMotion: boolean;
  warpMode: boolean;
}) {
  const count = 10;
  const instRef = useRef<THREE.InstancedMesh>(null);
  const burstRef = useRef(0);
  const { camera } = useThree();

  useEffect(() => {
    if (pulseSignal > 0) {
      burstRef.current = 1;
    }
  }, [pulseSignal]);

  const meteorGeo = useMemo(() => {
    const geo = new THREE.ConeGeometry(0.028, 2.2, 5);
    geo.rotateZ(Math.PI * 0.72);
    return geo;
  }, []);

  const meteorMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#67e8f9',
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        fog: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        phase: (i * 0.37) % 1,
        speed: 0.14 + (i % 4) * 0.045,
        startX: -14 + ((i * 5.7) % 28),
        startY: 5.5 + ((i * 2.9) % 10),
        depth: -26 - (i % 5) * 4.5,
        lengthScale: 0.75 + (i % 3) * 0.42,
      })),
    []
  );

  useEffect(() => {
    return () => {
      meteorGeo.dispose();
      meteorMat.dispose();
    };
  }, [meteorGeo, meteorMat]);

  useFrame((state, rawDelta) => {
    if (!instRef.current) return;
    const dt = Math.min(rawDelta, 0.1);
    burstRef.current = THREE.MathUtils.damp(burstRef.current, 0, 2.4, dt);

    const sky = interpolateSkyboxPalette(
      scrollProgressRef.current,
      themePreset,
      skyboxOverride
    );
    _meteorColor.set(sky.eclipseRim);
    meteorMat.color.lerp(_meteorColor, Math.min(1, dt * 4.5));
    meteorMat.opacity = prefersReducedMotion
      ? 0.28
      : Math.min(0.92, 0.56 + burstRef.current * 0.35 + (warpMode ? 0.22 : 0));

    const t = prefersReducedMotion ? 1.8 : state.clock.getElapsedTime();
    const speedMult = (warpMode ? 2.4 : 1.0) + burstRef.current * 1.4;

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const cycle = (t * s.speed * speedMult + s.phase) % 1;
      // Show sleek shooting streak during first 38% of each staggered orbit cycle
      const activeWindow = Math.max(0, 1 - cycle / 0.38);
      const easeFade = activeWindow > 0 ? Math.sin(activeWindow * Math.PI) : 0;

      if (easeFade <= 0.01) {
        _dummy.position.set(0, -100, -100);
        _dummy.scale.setScalar(0.0001);
      } else {
        const travel = (1 - activeWindow) * 24;
        _dummy.position.set(
          camera.position.x + s.startX + travel * 0.88,
          camera.position.y + s.startY - travel * 0.46,
          camera.position.z + s.depth
        );
        _dummy.rotation.set(0, 0, -0.06);
        const streakStretch = s.lengthScale * (1 + (warpMode ? 0.9 : 0) + burstRef.current * 0.7);
        _dummy.scale.set(
          easeFade * streakStretch,
          easeFade * (0.9 + burstRef.current * 0.4),
          easeFade
        );
      }
      _dummy.updateMatrix();
      instRef.current.setMatrixAt(i, _dummy.matrix);
    }
    instRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={instRef}
      args={[meteorGeo, meteorMat, count]}
      frustumCulled={false}
      renderOrder={-4}
    />
  );
}

/**
 * Demand-frame pacer for Software WebGL so headless Chromium never starves UI interaction.
 */
function SoftwareGlPacer({
  isSoftwareGl,
  scrollProgressRef,
  activeIndex,
  themePreset,
  skyboxOverride,
  explodedCrystal,
  pulseSignal,
  warpMode,
  xrayMode,
  crystalForm,
  zeroGravity,
}: {
  isSoftwareGl: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  activeIndex: number;
  themePreset: ThemePresetId;
  skyboxOverride: SkyboxOverrideMode;
  explodedCrystal: boolean;
  pulseSignal: number;
  warpMode: boolean;
  xrayMode: boolean;
  crystalForm: CrystalFormId;
  zeroGravity: boolean;
}) {
  const { gl, invalidate } = useThree();

  useEffect(() => {
    if (!isSoftwareGl) return;
    invalidate();
  }, [
    activeIndex,
    themePreset,
    skyboxOverride,
    explodedCrystal,
    pulseSignal,
    warpMode,
    xrayMode,
    crystalForm,
    zeroGravity,
    isSoftwareGl,
    invalidate,
  ]);

  useEffect(() => {
    if (!isSoftwareGl) return;
    invalidate();

    let active = true;
    let timerId = 0;
    let lastScroll = scrollProgressRef.current;

    const onScroll = () => {
      if (Math.abs(scrollProgressRef.current - lastScroll) > 0.002) {
        lastScroll = scrollProgressRef.current;
        invalidate();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const scheduleNext = () => {
      if (!active) return;
      const ctx = gl.getContext() as WebGL2RenderingContext | null;
      if (ctx && typeof ctx.fenceSync === 'function') {
        const sync = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
        ctx.flush();
        const poll = () => {
          if (!active) {
            if (sync) ctx.deleteSync(sync);
            return;
          }
          const state = sync
            ? ctx.getSyncParameter(sync, ctx.SYNC_STATUS)
            : ctx.SIGNALED;
          if (state === ctx.UNSIGNALED) {
            timerId = window.setTimeout(poll, 10);
          } else {
            if (sync) ctx.deleteSync(sync);
            timerId = window.setTimeout(() => {
              if (!active) return;
              invalidate();
              scheduleNext();
            }, 140);
          }
        };
        timerId = window.setTimeout(poll, 10);
      } else {
        timerId = window.setTimeout(() => {
          if (!active) return;
          invalidate();
          scheduleNext();
        }, 160);
      }
    };

    scheduleNext();

    return () => {
      active = false;
      window.clearTimeout(timerId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [gl, invalidate, isSoftwareGl, scrollProgressRef]);

  return null;
}

/**
 * Spline Camera Rig + Dynamic Scene-Moment Lighting Rig.
 */
function SplineCameraAndLighting({
  scrollProgressRef,
  pointerRef,
  isMobile,
  prefersReducedMotion,
  themePreset,
  skyboxOverride,
  warpMode,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  themePreset: ThemePresetId;
  skyboxOverride: SkyboxOverrideMode;
  warpMode: boolean;
}) {
  const { camera } = useThree();
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const keyLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.1);
    const waypoint = interpolateCameraSpline(scrollProgressRef.current);

    const parallax = prefersReducedMotion ? 0 : warpMode ? 0.62 : 0.42;
    const px = pointerRef.current.x * parallax;
    const py = pointerRef.current.y * parallax;

    _targetPos.set(
      waypoint.position[0] + px,
      waypoint.position[1] + py,
      waypoint.position[2] + (isMobile ? 1.5 : 0) - (warpMode ? 0.55 : 0)
    );
    _targetLook.set(
      waypoint.target[0] + px * 0.24,
      waypoint.target[1] + py * 0.24,
      waypoint.target[2]
    );

    const damp = prefersReducedMotion ? 18 : 4.8;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, damp, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, damp, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, damp, dt);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = warpMode ? 62 : 46;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 4.5, dt);
        camera.updateProjectionMatrix();
      }
    }

    _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _targetLook.x, damp, dt);
    _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _targetLook.y, damp, dt);
    _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _targetLook.z, damp, dt);
    camera.lookAt(_currentLook);

    // Smoothly transition lighting colors for each section's scene moment & active skybox mood
    const sectionIdx = Math.min(
      portfolioConfig.sections.length - 1,
      Math.max(0, waypoint.segmentIndex)
    );
    const moment = portfolioConfig.sections[sectionIdx];
    const preset = THEME_PRESETS[themePreset];
    const sky = interpolateSkyboxPalette(
      scrollProgressRef.current,
      themePreset,
      skyboxOverride
    );
    _colorA.set(themePreset === 'cyan' ? moment.lightColor : preset.primary);
    _colorB.set(themePreset === 'cyan' ? moment.rimColor : preset.secondary);
    _skyHemi.set(sky.hemiSky);

    if (hemiLightRef.current) {
      hemiLightRef.current.color.lerp(_skyHemi, Math.min(1, dt * 3.8));
    }
    if (keyLightRef.current) {
      keyLightRef.current.color.lerp(_colorA, Math.min(1, dt * 4.5));
      keyLightRef.current.position.set(
        camera.position.x + 3.5,
        camera.position.y + 2.5,
        camera.position.z - 2
      );
    }
    if (rimLightRef.current) {
      rimLightRef.current.color.lerp(_colorB, Math.min(1, dt * 4.5));
      rimLightRef.current.position.set(
        camera.position.x - 4.5,
        camera.position.y - 1.5,
        camera.position.z - 4
      );
    }
  });

  return (
    <>
      {/* Celestial sky/ground hemisphere fill paired with warm studio directional key light */}
      <hemisphereLight ref={hemiLightRef} args={['#93c5fd', '#080d1e', 0.72]} />
      <directionalLight position={[6.5, 10.5, 8.5]} intensity={1.85} color="#fff2dc" />
      <pointLight
        ref={keyLightRef}
        position={[4, 3, 6]}
        intensity={2.6}
        distance={26}
        color={portfolioConfig.theme.cyan}
      />
      <pointLight
        ref={rimLightRef}
        position={[-4, -2, 3]}
        intensity={2.2}
        distance={26}
        color={portfolioConfig.theme.violet}
      />
    </>
  );
}

/**
 * Scene Moment 1 (Hero): Distorted Refractive Glass Crystal Core + Wireframe Shell + Orbiting Rings.
 */
function HeroCrystalCenterpiece({
  scrollProgressRef,
  pointerRef,
  crystalOrbitRef,
  isSoftwareGl,
  prefersReducedMotion,
  themePreset,
  explodedCrystal,
  pulseSignal,
  warpMode,
  xrayMode,
  crystalForm,
  zeroGravity,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  crystalOrbitRef?: React.MutableRefObject<{ x: number; y: number }>;
  isSoftwareGl: boolean;
  prefersReducedMotion: boolean;
  themePreset: ThemePresetId;
  explodedCrystal: boolean;
  pulseSignal: number;
  warpMode: boolean;
  xrayMode: boolean;
  crystalForm: CrystalFormId;
  zeroGravity: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const auraRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const cageRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const gyroTicksRef = useRef<THREE.InstancedMesh>(null);
  const dronesRef = useRef<THREE.Group>(null);
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const shockwaveEchoRef = useRef<THREE.Mesh>(null);
  const pulseEnergyRef = useRef(0);
  const preset = THEME_PRESETS[themePreset];

  const gyroTickGeo = useMemo(() => new THREE.BoxGeometry(0.022, 0.018, 0.14), []);
  const gyroTickMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#67e8f9',
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );
  const auraGeo = useMemo(() => new THREE.IcosahedronGeometry(1.52, 3), []);
  const auraMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColorA: { value: new THREE.Color('#22d3ee') },
          uColorB: { value: new THREE.Color('#8b5cf6') },
          uTime: { value: 0 },
          uPulse: { value: 0 },
        },
        vertexShader: FRESNEL_AURA_VERTEX,
        fragmentShader: FRESNEL_AURA_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => {
    if (!gyroTicksRef.current) return;
    const tickCount = 24;
    for (let i = 0; i < tickCount; i++) {
      const ang = (i / tickCount) * Math.PI * 2;
      const isCardinal = i % 6 === 0;
      const r = 2.48;
      _dummy.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
      _dummy.rotation.set(0, -ang + Math.PI / 2, 0);
      _dummy.scale.set(isCardinal ? 1.8 : 1, isCardinal ? 1.5 : 1, isCardinal ? 1.9 : 1);
      _dummy.updateMatrix();
      gyroTicksRef.current.setMatrixAt(i, _dummy.matrix);
    }
    gyroTicksRef.current.instanceMatrix.needsUpdate = true;
    gyroTicksRef.current.computeBoundingSphere();
  }, []);

  useEffect(() => {
    if (pulseSignal > 0) {
      pulseEnergyRef.current = 1;
    }
  }, [pulseSignal]);

  const { gl } = useThree();
  const brushedMap = useMemo(
    () => createBrushedMetalMap(gl.capabilities.getMaxAnisotropy()),
    [gl]
  );

  const { crystalGeo, knotGeo, helixGeo, cageGeo, collarGeo, clampGeo } = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1.32, 3);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const wave =
        1 +
        0.09 * Math.sin(v.x * 2.8 + v.y * 2.1) +
        0.07 * Math.cos(v.z * 3.1 - v.x * 1.9);
      v.multiplyScalar(wave);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();

    // Alternate sculptural morph geometries: Torus Singularity & Neural Helix
    const knot = new THREE.TorusKnotGeometry(0.96, 0.28, 128, 22, 2, 3);
    const helix = new THREE.TorusKnotGeometry(0.92, 0.16, 128, 18, 3, 5);

    // Precision lathe-turned equatorial gimbal collar (composite mechanical detail)
    const collarProfile = [
      new THREE.Vector2(1.88, -0.07),
      new THREE.Vector2(2.04, -0.05),
      new THREE.Vector2(2.07, 0.0),
      new THREE.Vector2(2.04, 0.05),
      new THREE.Vector2(1.88, 0.07),
      new THREE.Vector2(1.84, 0.03),
      new THREE.Vector2(1.84, -0.03),
    ];
    const latheCollar = new THREE.LatheGeometry(collarProfile, 64);

    // Beveled node clamp bracket via ExtrudeGeometry
    const clampShape = new THREE.Shape();
    clampShape.moveTo(-0.14, -0.07);
    clampShape.lineTo(0.14, -0.07);
    clampShape.lineTo(0.18, 0.0);
    clampShape.lineTo(0.14, 0.07);
    clampShape.lineTo(-0.14, 0.07);
    clampShape.lineTo(-0.18, 0.0);
    clampShape.closePath();

    const extrudedClamp = new THREE.ExtrudeGeometry(clampShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    extrudedClamp.center();

    return {
      crystalGeo: geo,
      knotGeo: knot,
      helixGeo: helix,
      cageGeo: new THREE.IcosahedronGeometry(1.74, 1),
      collarGeo: latheCollar,
      clampGeo: extrudedClamp,
    };
  }, []);

  const activeMainGeo =
    crystalForm === 'knot' ? knotGeo : crystalForm === 'helix' ? helixGeo : crystalGeo;

  useEffect(() => {
    return () => {
      crystalGeo.dispose();
      knotGeo.dispose();
      helixGeo.dispose();
      cageGeo.dispose();
      collarGeo.dispose();
      clampGeo.dispose();
      brushedMap.dispose();
      gyroTickGeo.dispose();
      gyroTickMat.dispose();
      auraGeo.dispose();
      auraMat.dispose();
    };
  }, [
    crystalGeo,
    knotGeo,
    helixGeo,
    cageGeo,
    collarGeo,
    clampGeo,
    brushedMap,
    gyroTickGeo,
    gyroTickMat,
    auraGeo,
    auraMat,
  ]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.1);
    const t = state.clock.getElapsedTime();
    const scrollTwist = scrollProgressRef.current * Math.PI * 3;

    pulseEnergyRef.current = THREE.MathUtils.damp(pulseEnergyRef.current, 0, 3.2, dt);
    const pulse = pulseEnergyRef.current;

    const targetCrystalScale = (explodedCrystal ? 0.78 : 1.0) + pulse * 0.12;
    const targetCoreScale = (explodedCrystal ? 0.94 : 0.56) + pulse * 0.24;
    const targetCageScale = (explodedCrystal ? 1.44 : 1.0) + pulse * 0.18;
    const targetRing1Scale = (explodedCrystal ? 1.32 : 1.0) + pulse * 0.14;
    const targetRing2Scale = (explodedCrystal ? 1.46 : 1.0) + pulse * 0.16;

    const spinMult = (warpMode ? 2.9 : 1.0) * (zeroGravity ? -0.35 : 1.0);

    if (groupRef.current) {
      if (!prefersReducedMotion) {
        const floatAmp = zeroGravity ? 0.34 : 0.14;
        const floatSpeed = zeroGravity ? 0.45 : 0.85;
        groupRef.current.position.y = 0.15 + Math.sin(t * floatSpeed) * floatAmp;
      }
      const dragX = crystalOrbitRef?.current.x ?? 0;
      const dragY = crystalOrbitRef?.current.y ?? 0;
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        pointerRef.current.x * 0.45 + scrollTwist * 0.35 + dragX,
        4.2,
        dt
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -pointerRef.current.y * 0.32 + dragY,
        4.2,
        dt
      );
    }
    if (crystalRef.current) {
      const s = THREE.MathUtils.damp(crystalRef.current.scale.x, targetCrystalScale, 5.5, dt);
      crystalRef.current.scale.setScalar(s);
      if (!prefersReducedMotion) {
        crystalRef.current.rotation.y += dt * (0.22 + pulse * 0.9) * spinMult;
        crystalRef.current.rotation.z += dt * 0.08 * spinMult;
      }
    }
    if (coreRef.current) {
      const s = THREE.MathUtils.damp(coreRef.current.scale.x, targetCoreScale, 5.5, dt);
      coreRef.current.scale.setScalar(s);
      if (!prefersReducedMotion) {
        coreRef.current.rotation.y -= dt * (explodedCrystal ? 0.8 : 0.35) * spinMult;
        coreRef.current.rotation.x += dt * 0.45 * spinMult;
      }
    }
    if (cageRef.current) {
      const s = THREE.MathUtils.damp(cageRef.current.scale.x, targetCageScale, 5.0, dt);
      cageRef.current.scale.setScalar(s);
      if (!prefersReducedMotion) {
        cageRef.current.rotation.y -= dt * (explodedCrystal ? 0.44 : 0.18) * spinMult;
        cageRef.current.rotation.x += dt * 0.11 * spinMult;
      }
    }
    if (ring1Ref.current) {
      const s = THREE.MathUtils.damp(ring1Ref.current.scale.x, targetRing1Scale, 5.0, dt);
      ring1Ref.current.scale.setScalar(s);
      if (!prefersReducedMotion) {
        ring1Ref.current.rotation.z += dt * (explodedCrystal ? 0.65 : 0.28) * spinMult;
      }
    }
    if (ring2Ref.current) {
      const s = THREE.MathUtils.damp(ring2Ref.current.scale.x, targetRing2Scale, 5.0, dt);
      ring2Ref.current.scale.setScalar(s);
      if (!prefersReducedMotion) {
        ring2Ref.current.rotation.x -= dt * (explodedCrystal ? 0.55 : 0.24) * spinMult;
      }
    }
    if (gyroTicksRef.current) {
      const targetGyro = (explodedCrystal ? 1.38 : 1.0) + pulse * 0.14;
      const gs = THREE.MathUtils.damp(gyroTicksRef.current.scale.x, targetGyro, 5.0, dt);
      gyroTicksRef.current.scale.setScalar(gs);
      if (!prefersReducedMotion) {
        gyroTicksRef.current.rotation.y -= dt * (0.28 + pulse * 0.65) * spinMult;
      }
      _colorA.set(preset.primary);
      gyroTickMat.color.lerp(_colorA, Math.min(1, dt * 5));
    }
    if (auraRef.current) {
      const auraScale = (explodedCrystal ? 1.24 : 1.02) + pulse * 0.22;
      const as = THREE.MathUtils.damp(auraRef.current.scale.x, auraScale, 5.0, dt);
      auraRef.current.scale.setScalar(as);
      _colorA.set(preset.primary);
      _colorB.set(preset.secondary);
      (auraMat.uniforms.uColorA.value as THREE.Color).lerp(_colorA, Math.min(1, dt * 4));
      (auraMat.uniforms.uColorB.value as THREE.Color).lerp(_colorB, Math.min(1, dt * 4));
      auraMat.uniforms.uPulse.value = pulse;
      if (!prefersReducedMotion) {
        auraMat.uniforms.uTime.value = t;
      }
    }
    if (dronesRef.current && !prefersReducedMotion) {
      dronesRef.current.rotation.y +=
        dt * (0.42 + pulse * 1.45 + (explodedCrystal ? 0.35 : 0)) * spinMult;
      dronesRef.current.rotation.z = Math.sin(t * 0.5) * (zeroGravity ? 0.55 : 0.25);
      const droneScale = explodedCrystal ? 1.28 : zeroGravity ? 1.18 : 1.0 + pulse * 0.18;
      dronesRef.current.scale.setScalar(
        THREE.MathUtils.damp(dronesRef.current.scale.x, droneScale, 5.0, dt)
      );
    }
    if (shockwaveRef.current) {
      const waveScale = 1.1 + (1 - pulse) * 2.55;
      shockwaveRef.current.scale.setScalar(waveScale);
      const mat = shockwaveRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = pulse > 0.03 ? pulse * 0.72 : 0;
    }
    if (shockwaveEchoRef.current) {
      const echoScale = 0.9 + (1 - pulse) * 3.1;
      shockwaveEchoRef.current.scale.setScalar(echoScale);
      const mat = shockwaveEchoRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = pulse > 0.05 ? pulse * 0.48 : 0;
    }
  });

  return (
    <group ref={groupRef} position={[2.75, 0.15, -1.8]}>
      {/* Distorted Refractive Glass / Morphable Crystal Sculpture */}
      <mesh ref={crystalRef} geometry={activeMainGeo}>
        <meshPhysicalMaterial
          color={xrayMode ? preset.primary : '#0f2547'}
          metalness={isSoftwareGl ? 0.72 : 0.14}
          roughness={0.08}
          transmission={isSoftwareGl || xrayMode ? 0 : 0.86}
          thickness={1.45}
          ior={1.48}
          iridescence={0.75}
          iridescenceIOR={1.35}
          clearcoat={1}
          clearcoatRoughness={0.06}
          emissive={xrayMode ? preset.primary : preset.crystalEmissive}
          emissiveIntensity={xrayMode ? 1.15 : explodedCrystal ? 0.64 : 0.42}
          wireframe={xrayMode}
          transparent={explodedCrystal || xrayMode}
          opacity={xrayMode ? 0.76 : explodedCrystal ? 0.52 : 1}
        />
      </mesh>

      {/* Luminous Inner Faceted Core */}
      <mesh ref={coreRef} scale={0.56}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={preset.primary}
          emissive={preset.primary}
          emissiveIntensity={explodedCrystal || xrayMode ? 1.75 : 1.2}
          roughness={0.22}
          metalness={0.4}
          wireframe={xrayMode}
          flatShading
        />
      </mesh>

      {/* Iridescent Fresnel Holographic Energy Aura Shell */}
      <mesh ref={auraRef} geometry={auraGeo} material={auraMat} renderOrder={2} />

      {/* Glowing Wireframe Outer Shell */}
      <mesh ref={cageRef} geometry={cageGeo}>
        <meshBasicMaterial
          color={xrayMode ? preset.secondary : preset.primary}
          wireframe
          transparent
          opacity={xrayMode ? 0.62 : explodedCrystal ? 0.52 : 0.28}
        />
      </mesh>

      {/* Twin Orbiting Brushed-Titanium Gimbal Rings + Lathe Collar & 4 Beveled Clamps */}
      <group ref={ring1Ref as unknown as React.RefObject<THREE.Group>} rotation={[Math.PI / 3, 0.25, 0]}>
        <mesh>
          <torusGeometry args={[2.18, 0.022, 16, 96]} />
          <meshStandardMaterial
            color={preset.primary}
            emissive={preset.primary}
            emissiveIntensity={0.82}
            metalness={0.9}
            roughness={0.34}
            roughnessMap={brushedMap}
            bumpMap={brushedMap}
            bumpScale={0.015}
          />
        </mesh>
        <mesh geometry={collarGeo} rotation={[Math.PI / 2, 0, 0]} scale={[1.06, 1, 1.06]}>
          <meshStandardMaterial
            color="#1e293b"
            metalness={0.92}
            roughness={0.42}
            roughnessMap={brushedMap}
            bumpMap={brushedMap}
            bumpScale={0.01}
          />
        </mesh>
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang) => (
          <mesh
            key={ang}
            geometry={clampGeo}
            position={[Math.cos(ang) * 2.18, Math.sin(ang) * 2.18, 0]}
            rotation={[0, 0, ang]}
          >
            <meshStandardMaterial
              color="#334155"
              metalness={0.65}
              roughness={0.55}
              emissive={preset.primary}
              emissiveIntensity={0.22}
            />
          </mesh>
        ))}
      </group>

      <mesh ref={ring2Ref} rotation={[-Math.PI / 4, -0.45, 0]}>
        <torusGeometry args={[2.56, 0.016, 16, 110]} />
        <meshStandardMaterial
          color={preset.secondary}
          emissive={preset.secondary}
          emissiveIntensity={0.85}
          metalness={0.86}
          roughness={0.32}
          roughnessMap={brushedMap}
        />
      </mesh>

      {/* 24-Tick Precision Orbital Gyroscope Compass Ring */}
      <instancedMesh
        ref={gyroTicksRef}
        args={[gyroTickGeo, gyroTickMat, 24]}
        rotation={[0.38, 0, -0.22]}
        frustumCulled={false}
      />

      {/* Orbiting Luminous Satellite Drone Nodes */}
      <group ref={dronesRef}>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, idx) => (
          <group
            key={ang}
            position={[
              Math.cos(ang) * 2.75,
              Math.sin(ang * 2) * 0.65,
              Math.sin(ang) * 2.75,
            ]}
          >
            <mesh scale={0.14}>
              <octahedronGeometry args={[1, 0]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? preset.primary : preset.secondary}
                emissive={idx % 2 === 0 ? preset.primary : preset.secondary}
                emissiveIntensity={1.65}
                roughness={0.2}
                metalness={0.5}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={0.24}>
              <torusGeometry args={[1, 0.08, 8, 24]} />
              <meshBasicMaterial
                color={idx % 2 === 0 ? preset.primary : preset.secondary}
                transparent
                opacity={0.7}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Primary & Secondary Concentric Harmonic Shockwave Rings */}
      <mesh ref={shockwaveRef} rotation={[Math.PI / 2.2, 0.15, 0]}>
        <ringGeometry args={[1.45, 1.54, 64]} />
        <meshBasicMaterial
          color={preset.primary}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={shockwaveEchoRef} rotation={[-Math.PI / 3, -0.25, 0]}>
        <ringGeometry args={[1.65, 1.72, 64]} />
        <meshBasicMaterial
          color={preset.secondary}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/**
 * Scene Moments 2–6: Floating 3D sculptures that transform along the spline scroll journey.
 */
function CorridorSceneMoments({
  scrollProgressRef,
  prefersReducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  prefersReducedMotion: boolean;
}) {
  const { gl } = useThree();
  const aboutRef = useRef<THREE.Group>(null);
  const skillsRingRef = useRef<THREE.Group>(null);
  const probeRef = useRef<THREE.Group>(null);
  const timelineRef = useRef<THREE.Group>(null);
  const finaleRef = useRef<THREE.Group>(null);

  const skillOrbAngles = useMemo(
    () => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2),
    []
  );

  // Composite procedural geometries & CanvasTextures for the ASTRA-X Rover and Corridor Sculptures
  const {
    roverHullGeo,
    roverDishGeo,
    roverBoomGeo,
    emitterCapGeo,
    solarTex,
    brushedTex,
    shadowTex,
  } = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();

    // Beveled trapezoidal chassis hull via ExtrudeGeometry
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-0.56, -0.24);
    hullShape.lineTo(0.56, -0.24);
    hullShape.lineTo(0.46, 0.24);
    hullShape.lineTo(-0.46, 0.24);
    hullShape.closePath();
    const hull = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.78,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.045,
      bevelSegments: 3,
    });
    hull.center();

    // High-gain telemetry parabolic dish via LatheGeometry
    const dishPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.11, 0.025),
      new THREE.Vector2(0.24, 0.09),
      new THREE.Vector2(0.32, 0.18),
      new THREE.Vector2(0.3, 0.19),
      new THREE.Vector2(0.1, 0.045),
      new THREE.Vector2(0.0, 0.02),
    ];
    const dish = new THREE.LatheGeometry(dishPoints, 32);

    // Curved telemetry antenna boom via TubeGeometry
    const boomCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, 0.24, -0.18),
      new THREE.Vector3(-0.34, 0.56, -0.26),
      new THREE.Vector3(-0.18, 0.78, -0.22),
    ]);
    const boom = new THREE.TubeGeometry(boomCurve, 24, 0.024, 10, false);

    // Lathe-turned conduit emitter end-cap
    const capPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.26, 0.0),
      new THREE.Vector2(0.22, 0.14),
      new THREE.Vector2(0.1, 0.24),
      new THREE.Vector2(0.0, 0.26),
    ];
    const cap = new THREE.LatheGeometry(capPoints, 28);

    return {
      roverHullGeo: hull,
      roverDishGeo: dish,
      roverBoomGeo: boom,
      emitterCapGeo: cap,
      solarTex: createSolarPanelTexture(maxAniso),
      brushedTex: createBrushedMetalMap(maxAniso),
      shadowTex: createContactShadowTexture(),
    };
  }, [gl]);

  useEffect(() => {
    return () => {
      roverHullGeo.dispose();
      roverDishGeo.dispose();
      roverBoomGeo.dispose();
      emitterCapGeo.dispose();
      solarTex.dispose();
      brushedTex.dispose();
      shadowTex.dispose();
    };
  }, [roverHullGeo, roverDishGeo, roverBoomGeo, emitterCapGeo, solarTex, brushedTex, shadowTex]);

  useFrame((state, rawDelta) => {
    if (prefersReducedMotion) return;
    const dt = Math.min(rawDelta, 0.1);
    const t = state.clock.getElapsedTime();
    const s = scrollProgressRef.current;

    if (aboutRef.current) {
      aboutRef.current.rotation.y = t * 0.25 + s * Math.PI * 4;
      aboutRef.current.rotation.x = Math.sin(s * Math.PI * 3) * 0.35;
    }
    if (skillsRingRef.current) {
      skillsRingRef.current.rotation.y = -t * 0.22 + s * Math.PI * 3;
      skillsRingRef.current.rotation.z = 0.28 + Math.sin(t * 0.5) * 0.08;
    }
    if (probeRef.current) {
      probeRef.current.rotation.y = -0.5 + t * 0.2 + s * Math.PI * 2.5;
      probeRef.current.position.y = -19.6 + Math.sin(t * 0.8) * 0.12;
    }
    if (timelineRef.current) {
      timelineRef.current.rotation.y = t * 0.24 + s * Math.PI * 2.2;
    }
    if (finaleRef.current) {
      finaleRef.current.rotation.y -= dt * 0.22;
      finaleRef.current.rotation.x = Math.sin(t * 0.35) * 0.18;
    }
  });

  const roverWheels: Array<[number, number, number]> = [
    [-0.56, -0.34, 0.32],
    [0.56, -0.34, 0.32],
    [-0.56, -0.34, -0.32],
    [0.56, -0.34, -0.32],
  ];

  return (
    <>
      {/* Moment 2 (About): Scroll-Rotating Kinetic Gyro Sculpture */}
      <group ref={aboutRef} position={[2.6, -6.5, -1.6]}>
        <mesh>
          <dodecahedronGeometry args={[0.92, 0]} />
          <meshPhysicalMaterial
            color="#0b1530"
            metalness={0.9}
            roughness={0.18}
            roughnessMap={brushedTex}
            clearcoat={1}
            emissive="#22D3EE"
            emissiveIntensity={0.28}
            flatShading
          />
        </mesh>
        <mesh rotation={[Math.PI / 2.5, 0.3, 0]}>
          <torusGeometry args={[1.62, 0.026, 14, 80]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#22D3EE"
            emissiveIntensity={0.75}
            metalness={0.85}
            roughness={0.44}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[2.02, 0.018, 14, 92]} />
          <meshStandardMaterial
            color="#8B5CF6"
            emissive="#8B5CF6"
            emissiveIntensity={0.7}
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* Moment 3 (Skills): Interactive Orbiting 3D Skill Ring */}
      <group ref={skillsRingRef} position={[-2.7, -13.0, -1.8]}>
        <mesh>
          <octahedronGeometry args={[0.78, 0]} />
          <meshPhysicalMaterial
            color="#111834"
            metalness={0.92}
            roughness={0.16}
            emissive="#8B5CF6"
            emissiveIntensity={0.4}
            flatShading
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.1, 0.018, 12, 96]} />
          <meshStandardMaterial
            color="#22D3EE"
            emissive="#22D3EE"
            emissiveIntensity={0.7}
            metalness={0.85}
            roughness={0.42}
          />
        </mesh>
        {skillOrbAngles.map((angle, idx) => (
          <mesh
            key={angle}
            position={[Math.cos(angle) * 2.1, 0, Math.sin(angle) * 2.1]}
          >
            <octahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#22D3EE' : '#8B5CF6'}
              emissive={idx % 2 === 0 ? '#22D3EE' : '#8B5CF6'}
              emissiveIntensity={0.95}
              metalness={0.6}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* Moment 4 (Projects): 10-Part Composite Procedural ASTRA-X Telemetry Rover */}
      <group ref={probeRef} position={[2.8, -19.6, -1.5]}>
        {/* 1. Primary Beveled Chassis Hull (ExtrudeGeometry) */}
        <mesh geometry={roverHullGeo}>
          <meshPhysicalMaterial
            color="#102042"
            metalness={0.88}
            roughness={0.32}
            roughnessMap={brushedTex}
            bumpMap={brushedTex}
            bumpScale={0.012}
            clearcoat={0.7}
            emissive="#0e7490"
            emissiveIntensity={0.22}
          />
        </mesh>

        {/* 2. Matte Thermal Deck Cowl (contrasting roughness >= 0.25 delta) */}
        <mesh position={[0, 0.29, 0]}>
          <boxGeometry args={[0.72, 0.09, 0.56]} />
          <meshStandardMaterial
            color="#1e293b"
            metalness={0.22}
            roughness={0.74}
          />
        </mesh>

        {/* 3. LiDAR Mast & Glowing Optical Lens */}
        <mesh position={[0.2, 0.48, 0.16]}>
          <cylinderGeometry args={[0.045, 0.065, 0.34, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.28} />
        </mesh>
        <mesh position={[0.2, 0.67, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.11, 0.13, 0.16, 20]} />
          <meshStandardMaterial color="#0f172a" metalness={0.4} roughness={0.65} />
        </mesh>
        <mesh position={[0.2, 0.67, 0.27]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.072, 0.072, 0.03, 20]} />
          <meshStandardMaterial
            color="#22D3EE"
            emissive="#22D3EE"
            emissiveIntensity={1.45}
            roughness={0.12}
            metalness={0.1}
          />
        </mesh>

        {/* 4. Curved Telemetry Antenna Boom (TubeGeometry) + High-Gain Dish (LatheGeometry) */}
        <mesh geometry={roverBoomGeo}>
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.26} />
        </mesh>
        <mesh
          geometry={roverDishGeo}
          position={[-0.18, 0.8, -0.22]}
          rotation={[0.55, 0.3, -0.25]}
        >
          <meshStandardMaterial
            color="#e2e8f0"
            metalness={0.82}
            roughness={0.34}
            emissive="#38bdf8"
            emissiveIntensity={0.18}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* 5 & 6. Dual Photovoltaic Solar Array Wings with Procedural CanvasTexture */}
        <mesh position={[-1.28, 0.06, 0]}>
          <boxGeometry args={[1.28, 0.04, 0.56]} />
          <meshStandardMaterial
            map={solarTex}
            metalness={0.55}
            roughness={0.26}
            emissive="#0ea5e9"
            emissiveIntensity={0.18}
          />
        </mesh>
        <mesh position={[1.28, 0.06, 0]}>
          <boxGeometry args={[1.28, 0.04, 0.56]} />
          <meshStandardMaterial
            map={solarTex}
            metalness={0.55}
            roughness={0.26}
            emissive="#0ea5e9"
            emissiveIntensity={0.18}
          />
        </mesh>

        {/* 7–10. Four Rocker-Bogie Wheels (Matte Rubber Treads + Metallic Hubcaps) */}
        {roverWheels.map(([wx, wy, wz], idx) => (
          <group key={idx} position={[wx, wy, wz]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.17, 0.17, 0.14, 18]} />
              <meshStandardMaterial color="#111827" roughness={0.86} metalness={0.1} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.085, 0.085, 0.155, 16]} />
              <meshStandardMaterial
                color="#64748b"
                metalness={0.92}
                roughness={0.22}
                emissive="#22D3EE"
                emissiveIntensity={0.25}
              />
            </mesh>
          </group>
        ))}

        {/* Orbital Telemetry Ring */}
        <mesh rotation={[Math.PI / 2.2, 0.35, 0]}>
          <torusGeometry args={[2.1, 0.014, 12, 92]} />
          <meshStandardMaterial
            color="#3B82F6"
            emissive="#22D3EE"
            emissiveIntensity={0.65}
          />
        </mesh>

        {/* Soft Radial Contact Shadow Pad Grounding the Rover */}
        <mesh position={[0, -0.54, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.3, 1.7]} />
          <meshBasicMaterial
            map={shadowTex}
            transparent
            opacity={0.48}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Moment 5 (Experience): Vertical Timeline Energy Conduit with Lathe Emitter Caps */}
      <group ref={timelineRef} position={[-2.6, -26.0, -1.6]}>
        <mesh>
          <cylinderGeometry args={[0.05, 0.05, 4.4, 16]} />
          <meshStandardMaterial
            color="#94a3b8"
            metalness={0.9}
            roughness={0.22}
            roughnessMap={brushedTex}
            emissive="#22D3EE"
            emissiveIntensity={0.4}
          />
        </mesh>
        <mesh geometry={emitterCapGeo} position={[0, 2.2, 0]}>
          <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.5} />
        </mesh>
        <mesh geometry={emitterCapGeo} position={[0, -2.2, 0]} rotation={[Math.PI, 0, 0]}>
          <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.5} />
        </mesh>
        {[-1.7, -1.0, -0.3, 0.4, 1.1, 1.75].map((yOff, idx) => (
          <mesh key={yOff} position={[0, yOff, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.56 + (idx % 3) * 0.16, 0.02, 12, 48]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#22D3EE' : '#8B5CF6'}
              emissive={idx % 2 === 0 ? '#22D3EE' : '#8B5CF6'}
              emissiveIntensity={0.75}
            />
          </mesh>
        ))}
      </group>

      {/* Moment 6 (Contact Finale): Grand Concentric Portal Revealed on Pull-Back */}
      <group ref={finaleRef} position={[0, -32.2, -2.8]}>
        <mesh>
          <icosahedronGeometry args={[0.92, 0]} />
          <meshPhysicalMaterial
            color="#0b1530"
            metalness={0.92}
            roughness={0.14}
            clearcoat={1}
            emissive="#3B82F6"
            emissiveIntensity={0.45}
            flatShading
          />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[2.25, 0.024, 16, 96]} />
          <meshStandardMaterial
            color="#22D3EE"
            emissive="#22D3EE"
            emissiveIntensity={0.85}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 4, -0.35, 0]}>
          <torusGeometry args={[2.95, 0.018, 16, 110]} />
          <meshStandardMaterial
            color="#8B5CF6"
            emissive="#8B5CF6"
            emissiveIntensity={0.8}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2.2, 0.5, 0]}>
          <torusGeometry args={[3.65, 0.012, 16, 120]} />
          <meshStandardMaterial
            color="#3B82F6"
            emissive="#3B82F6"
            emissiveIntensity={0.65}
          />
        </mesh>
      </group>
    </>
  );
}

/**
 * Instanced Floating Glass Shards + Scroll-Reactive Section-Tinted Particle Streams +
 * Floating Ambient Bokeh Field + Deep Starfield.
 */
function FloatingGlassShardsAndStreams({
  scrollProgressRef,
  pointerRef,
  activeIndex,
  themePreset,
  isMobile,
  prefersReducedMotion,
  warpMode,
  xrayMode,
  zeroGravity,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  activeIndex: number;
  themePreset: ThemePresetId;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  warpMode: boolean;
  xrayMode: boolean;
  zeroGravity: boolean;
}) {
  const shardsRef = useRef<THREE.InstancedMesh>(null);
  const shardMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const streamMatRef = useRef<THREE.PointsMaterial>(null);
  const ambientDustRef = useRef<THREE.Points>(null);
  const ambientMatRef = useRef<THREE.PointsMaterial>(null);
  const starFieldRef = useRef<THREE.Points>(null);

  const prevScrollRef = useRef(0);
  const smoothVelocityRef = useRef(0);
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  const budget = useMemo(
    () =>
      getSceneBudget({
        isMobile,
        prefersReducedMotion,
        desktopShards: portfolioConfig.theme.desktopShards,
        mobileShards: portfolioConfig.theme.mobileShards,
        desktopParticles: portfolioConfig.theme.desktopParticles,
        mobileParticles: portfolioConfig.theme.mobileParticles,
        desktopStars: portfolioConfig.theme.desktopStars,
        mobileStars: portfolioConfig.theme.mobileStars,
      }),
    [isMobile, prefersReducedMotion]
  );

  const orbTex = useMemo(() => createOrbTexture(), []);
  const shardGeo = useMemo(() => new THREE.OctahedronGeometry(0.24, 0), []);

  const shardSeeds = useMemo(
    () =>
      Array.from({ length: budget.shards }, (_, i) => {
        const angle = (i / budget.shards) * Math.PI * 10;
        const radius = 3.2 + (i % 5) * 1.15;
        return {
          x: Math.cos(angle) * radius,
          y: 4.5 - (i / budget.shards) * 40,
          z: Math.sin(angle) * radius - 3.2,
          scale: 0.55 + (i % 4) * 0.32,
          speed: 0.2 + (i % 3) * 0.14,
        };
      }),
    [budget.shards]
  );

  const { particleGeo, ambientGeo, starGeo } = useMemo(() => {
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(budget.particles * 3);
    const pCol = new Float32Array(budget.particles * 3);
    // Neutral-luminous vertex variation so PointsMaterial color shifts cleanly per section
    const c1 = new THREE.Color('#ffffff');
    const c2 = new THREE.Color('#dbeafe');
    const c3 = new THREE.Color('#e0f2fe');
    const palette = [c1, c2, c3];

    for (let i = 0; i < budget.particles; i++) {
      const angle = (i * 2.39996) % (Math.PI * 2);
      const r = 2.4 + ((i * 37) % 100) / 100 * 8.4;
      pPos[i * 3] = Math.cos(angle) * r;
      pPos[i * 3 + 1] = 6 - (i / budget.particles) * 44;
      pPos[i * 3 + 2] = Math.sin(angle) * r - 2.5;
      const col = palette[i % palette.length];
      pCol[i * 3] = col.r;
      pCol[i * 3 + 1] = col.g;
      pCol[i * 3 + 2] = col.b;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));

    // Subtle foreground/midground floating ambient energy motes that react to scroll depth
    const ambientCount = Math.max(36, Math.round(budget.particles * 0.45));
    const aGeo = new THREE.BufferGeometry();
    const aPos = new Float32Array(ambientCount * 3);
    for (let i = 0; i < ambientCount; i++) {
      const goldenAngle = i * 2.3999632;
      const spread = 1.6 + ((i * 53) % 100) / 100 * 6.8;
      aPos[i * 3] = Math.cos(goldenAngle) * spread;
      aPos[i * 3 + 1] = 5 - (i / ambientCount) * 43;
      aPos[i * 3 + 2] = Math.sin(goldenAngle) * (spread * 0.65) + 1.4;
    }
    aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));

    const sGeo = new THREE.BufferGeometry();
    const sPos = new Float32Array(budget.stars * 3);
    for (let i = 0; i < budget.stars; i++) {
      const r = 15 + Math.random() * 24;
      const theta = Math.random() * Math.PI * 2;
      sPos[i * 3] = Math.cos(theta) * r;
      sPos[i * 3 + 1] = 12 - Math.random() * 58;
      sPos[i * 3 + 2] = Math.sin(theta) * r - 5;
    }
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    return { particleGeo: pGeo, ambientGeo: aGeo, starGeo: sGeo };
  }, [budget.particles, budget.stars]);

  useEffect(() => {
    const inst = shardsRef.current;
    if (!inst) return;
    shardSeeds.forEach((s, i) => {
      _dummy.position.set(s.x, s.y, s.z);
      _dummy.rotation.set(i * 0.4, i * 0.7, i * 0.2);
      _dummy.scale.set(s.scale, s.scale * 1.55, s.scale * 0.45);
      _dummy.updateMatrix();
      inst.setMatrixAt(i, _dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
  }, [shardSeeds]);

  useEffect(() => {
    return () => {
      orbTex.dispose();
      shardGeo.dispose();
      particleGeo.dispose();
      ambientGeo.dispose();
      starGeo.dispose();
    };
  }, [orbTex, shardGeo, particleGeo, ambientGeo, starGeo]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.1);
    const t = state.clock.getElapsedTime();
    const progress = scrollProgressRef.current;

    // Smoothly track scroll velocity for subtle kinetic particle energy burst
    const scrollDelta = Math.abs(progress - prevScrollRef.current);
    prevScrollRef.current = progress;
    const instantVel = Math.min(1, scrollDelta * 45);
    smoothVelocityRef.current = THREE.MathUtils.lerp(
      smoothVelocityRef.current,
      instantVel,
      1 - Math.exp(-5 * dt)
    );

    const preset = THEME_PRESETS[themePreset];
    const particleState = computeSectionParticleState({
      activeIndex: activeIndexRef.current,
      scrollProgress: progress,
      scrollVelocity: smoothVelocityRef.current,
      sections: portfolioConfig.sections,
      themePrimary: themePreset === 'cyan' ? undefined : preset.primary,
      themeSecondary: themePreset === 'cyan' ? undefined : preset.secondary,
    });

    // Blend section primary & secondary colors subtly with scroll progress
    _particlePrimary.set(particleState.primaryColor);
    _particleSecondary.set(particleState.secondaryColor);
    // Boost luminance gently with section intensity so active section glow shifts clearly
    const brightnessScalar = 0.78 + particleState.intensity * 0.34;
    _particleBlend
      .copy(_particlePrimary)
      .lerp(_particleSecondary, 0.22 + Math.sin(progress * Math.PI * 2) * 0.12)
      .multiplyScalar(brightnessScalar);

    const colorLerp = 1 - Math.exp(-3.5 * dt);

    if (streamMatRef.current) {
      streamMatRef.current.color.lerp(_particleBlend, colorLerp);
      streamMatRef.current.opacity = THREE.MathUtils.lerp(
        streamMatRef.current.opacity,
        particleState.streamOpacity,
        colorLerp
      );
      streamMatRef.current.size = THREE.MathUtils.lerp(
        streamMatRef.current.size,
        particleState.streamSize,
        colorLerp
      );
    }

    if (ambientMatRef.current) {
      _particleSecondary.multiplyScalar(0.8 + particleState.intensity * 0.35);
      ambientMatRef.current.color.lerp(_particleSecondary, colorLerp);
      ambientMatRef.current.opacity = THREE.MathUtils.lerp(
        ambientMatRef.current.opacity,
        particleState.ambientOpacity,
        colorLerp
      );
      ambientMatRef.current.size = THREE.MathUtils.lerp(
        ambientMatRef.current.size,
        particleState.ambientSize,
        colorLerp
      );
    }

    if (shardMatRef.current) {
      shardMatRef.current.emissive.lerp(_particlePrimary, colorLerp);
      shardMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        shardMatRef.current.emissiveIntensity,
        0.16 + particleState.intensity * 0.16,
        colorLerp
      );
    }

    if (prefersReducedMotion) return;

    const inst = shardsRef.current;
    if (inst) {
      const px = pointerRef.current.x * 2.4;
      const py = pointerRef.current.y * 1.8;
      const zStretch = warpMode ? 4.4 : 1.0;
      const driftDir = zeroGravity ? -0.45 : 1.0;
      shardSeeds.forEach((s, i) => {
        const dx = s.x - px;
        const distSq = dx * dx + 2.5;
        const repelX = (dx / distSq) * (zeroGravity ? 1.45 : 0.45);
        const yFloat = Math.sin(t * s.speed * (warpMode ? 2.4 : 1) + i) * (zeroGravity ? 0.65 : 0.22);
        _dummy.position.set(s.x + repelX, s.y + yFloat + py * 0.12, s.z);
        _dummy.rotation.set(
          t * s.speed * 0.6 * driftDir + i,
          t * s.speed * driftDir + i,
          0.3
        );
        _dummy.scale.set(s.scale, s.scale * 1.55, s.scale * 0.45 * zStretch);
        _dummy.updateMatrix();
        inst.setMatrixAt(i, _dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
    }

    if (particlesRef.current) {
      const warpMult = warpMode ? 5.2 : zeroGravity ? -0.6 : 1.0;
      particlesRef.current.rotation.y += dt * particleState.swirlSpeed * warpMult;
      particlesRef.current.position.y = THREE.MathUtils.lerp(
        particlesRef.current.position.y,
        particleState.parallaxY * 0.55 + Math.sin(t * 0.45) * 0.18,
        1 - Math.exp(-3 * dt)
      );
      const targetScaleZ = warpMode ? 2.4 : 1.0;
      particlesRef.current.scale.z = THREE.MathUtils.damp(
        particlesRef.current.scale.z,
        targetScaleZ,
        4.5,
        dt
      );
    }

    if (ambientDustRef.current) {
      const warpBoost = warpMode ? 4.2 : 1.0;
      ambientDustRef.current.rotation.y =
        -progress * 1.15 - t * (0.014 + smoothVelocityRef.current * 0.04) * warpBoost;
      ambientDustRef.current.position.y = THREE.MathUtils.lerp(
        ambientDustRef.current.position.y,
        particleState.parallaxY + Math.cos(t * 0.6) * 0.25,
        1 - Math.exp(-3.2 * dt)
      );
      const breath =
        1 +
        Math.sin(t * 0.8 + progress * Math.PI * 3) * 0.035 +
        smoothVelocityRef.current * 0.04 +
        (warpMode ? 0.12 : 0);
      ambientDustRef.current.scale.set(breath, 1, warpMode ? breath * 1.65 : breath);
    }

    if (starFieldRef.current) {
      starFieldRef.current.rotation.y += dt * (warpMode ? 0.42 : zeroGravity ? -0.025 : 0.008);
      const starTargetZ = warpMode ? 2.8 : 1.0;
      starFieldRef.current.scale.z = THREE.MathUtils.damp(
        starFieldRef.current.scale.z,
        starTargetZ,
        4.0,
        dt
      );
    }
  });

  return (
    <>
      <instancedMesh ref={shardsRef} args={[shardGeo, undefined, budget.shards]}>
        <meshPhysicalMaterial
          ref={shardMatRef}
          color={xrayMode ? '#22D3EE' : '#132548'}
          metalness={0.85}
          roughness={0.14}
          clearcoat={1}
          emissive="#22D3EE"
          emissiveIntensity={xrayMode ? 0.85 : 0.22}
          wireframe={xrayMode}
          transparent
          opacity={xrayMode ? 0.65 : 0.78}
          flatShading
        />
      </instancedMesh>

      {/* Primary Scroll-Reactive Particle Stream */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          ref={streamMatRef}
          size={warpMode ? 0.22 : 0.14}
          map={orbTex}
          color="#22D3EE"
          vertexColors
          transparent
          alphaTest={0.01}
          opacity={0.72}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Secondary Subtle Floating Ambient Bokeh Field (Section-Intensity Reactive) */}
      <points ref={ambientDustRef} geometry={ambientGeo}>
        <pointsMaterial
          ref={ambientMatRef}
          size={warpMode ? 0.34 : 0.26}
          map={orbTex}
          color="#8B5CF6"
          transparent
          alphaTest={0.01}
          opacity={0.46}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <points ref={starFieldRef} geometry={starGeo}>
        <pointsMaterial
          size={warpMode ? 0.24 : 0.15}
          map={orbTex}
          color={warpMode ? '#67e8f9' : '#cbd5e1'}
          transparent
          alphaTest={0.01}
          opacity={warpMode ? 0.82 : 0.5}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}

export const CinematicSceneCanvas: React.FC<CinematicSceneCanvasProps> = ({
  scrollProgressRef,
  crystalOrbitRef,
  activeIndex,
  isSoftwareGl,
  isMobile,
  prefersReducedMotion,
  liteMode,
  themePreset,
  skyboxOverride = 'auto',
  explodedCrystal,
  pulseSignal,
  warpMode = false,
  xrayMode = false,
  crystalForm = 'crystal',
  zeroGravity = false,
}) => {
  const [webglReady, setWebglReady] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const aberrationOffset = useMemo(() => new THREE.Vector2(0.00045, 0.00045), []);
  const preset = THEME_PRESETS[themePreset];

  useEffect(() => {
    setWebglReady(checkWebGLAvailable());
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerRef.current.y = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const sectionSkyFrame =
    SKYBOX_KEYFRAMES[
      Math.min(SKYBOX_KEYFRAMES.length - 1, Math.max(0, activeIndex))
    ] ?? SKYBOX_KEYFRAMES[0];
  const skyboxMood =
    skyboxOverride !== 'auto'
      ? SKYBOX_KEYFRAMES.find((k) => k.moodId === skyboxOverride) ?? sectionSkyFrame
      : sectionSkyFrame;

  // Lite Mode or No-WebGL celestial atmospheric backdrop synced to active section
  if (liteMode || !webglReady || contextLost) {
    const liteSky = interpolateSkyboxPalette(
      skyboxMood.stop,
      themePreset,
      skyboxOverride
    );
    return (
      <div
        data-testid="lite-mode-backdrop"
        data-skybox-mood={skyboxMood.moodId}
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden transition-colors duration-700"
        style={{
          background: `linear-gradient(180deg, ${liteSky.zenith} 0%, ${liteSky.horizon} 55%, ${liteSky.nadir} 100%)`,
        }}
      >
        <div
          className="absolute -top-40 right-[-10%] w-[560px] h-[560px] rounded-full blur-3xl opacity-20 transition-colors duration-700"
          style={{ backgroundColor: liteSky.glow }}
        />
        <div
          className="absolute top-[38%] -left-32 w-[520px] h-[520px] rounded-full blur-3xl opacity-15 transition-colors duration-700"
          style={{ backgroundColor: preset.secondary }}
        />
        <div
          className="absolute bottom-0 right-[15%] w-[460px] h-[460px] rounded-full blur-3xl opacity-15 transition-colors duration-700"
          style={{ backgroundColor: liteSky.horizon }}
        />
      </div>
    );
  }

  const enablePostprocessing = !isSoftwareGl && !isMobile && !prefersReducedMotion;

  return (
    <div
      data-testid="cinematic-3d-canvas"
      data-warp-mode={warpMode ? 'true' : 'false'}
      data-xray-mode={xrayMode ? 'true' : 'false'}
      data-crystal-form={crystalForm}
      data-zero-gravity={zeroGravity ? 'true' : 'false'}
      data-skybox-mood={skyboxMood.moodId}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    >
      <Canvas
        frameloop={isSoftwareGl ? 'demand' : 'always'}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        camera={{ position: [0.4, 0.35, 8.2], fov: 46, near: 0.1, far: 130 }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          alpha: false,
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          dom.addEventListener('webglcontextlost', (ev) => {
            ev.preventDefault();
            setContextLost(true);
          });
          dom.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        <color attach="background" args={[portfolioConfig.theme.background]} />
        <SceneSetup />
        <DynamicCelestialSkybox
          scrollProgressRef={scrollProgressRef}
          themePreset={themePreset}
          skyboxOverride={skyboxOverride}
          pulseSignal={pulseSignal}
          isSoftwareGl={isSoftwareGl}
          prefersReducedMotion={prefersReducedMotion}
          warpMode={warpMode}
        />
        <CelestialMeteorShower
          scrollProgressRef={scrollProgressRef}
          themePreset={themePreset}
          skyboxOverride={skyboxOverride}
          pulseSignal={pulseSignal}
          prefersReducedMotion={prefersReducedMotion}
          warpMode={warpMode}
        />
        <SoftwareGlPacer
          isSoftwareGl={isSoftwareGl}
          scrollProgressRef={scrollProgressRef}
          activeIndex={activeIndex}
          themePreset={themePreset}
          skyboxOverride={skyboxOverride}
          explodedCrystal={explodedCrystal}
          pulseSignal={pulseSignal}
          warpMode={warpMode}
          xrayMode={xrayMode}
          crystalForm={crystalForm}
          zeroGravity={zeroGravity}
        />
        <SplineCameraAndLighting
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          isMobile={isMobile}
          prefersReducedMotion={prefersReducedMotion}
          themePreset={themePreset}
          skyboxOverride={skyboxOverride}
          warpMode={warpMode}
        />
        <HeroCrystalCenterpiece
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          crystalOrbitRef={crystalOrbitRef}
          isSoftwareGl={isSoftwareGl}
          prefersReducedMotion={prefersReducedMotion}
          themePreset={themePreset}
          explodedCrystal={explodedCrystal}
          pulseSignal={pulseSignal}
          warpMode={warpMode}
          xrayMode={xrayMode}
          crystalForm={crystalForm}
          zeroGravity={zeroGravity}
        />
        <CorridorSceneMoments
          scrollProgressRef={scrollProgressRef}
          prefersReducedMotion={prefersReducedMotion}
        />
        <FloatingGlassShardsAndStreams
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          activeIndex={activeIndex}
          themePreset={themePreset}
          isMobile={isMobile}
          prefersReducedMotion={prefersReducedMotion}
          warpMode={warpMode}
          xrayMode={xrayMode}
          zeroGravity={zeroGravity}
        />

        {enablePostprocessing && (
          <EffectComposer multisampling={0}>
            <Bloom
              mipmapBlur
              intensity={warpMode ? 0.68 : 0.45}
              luminanceThreshold={0.78}
              luminanceSmoothing={0.22}
            />
            <ChromaticAberration
              blendFunction={BlendFunction.NORMAL}
              offset={aberrationOffset}
              radialModulation={false}
              modulationOffset={0.15}
            />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
};
