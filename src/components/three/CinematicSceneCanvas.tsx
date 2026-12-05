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

interface CinematicSceneCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  activeIndex: number;
  isSoftwareGl: boolean;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  liteMode: boolean;
  themePreset: ThemePresetId;
  explodedCrystal: boolean;
  pulseSignal: number;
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

/**
 * Demand-frame pacer for Software WebGL so headless Chromium never starves UI interaction.
 */
function SoftwareGlPacer({
  isSoftwareGl,
  scrollProgressRef,
  activeIndex,
  themePreset,
}: {
  isSoftwareGl: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  activeIndex: number;
  themePreset: ThemePresetId;
}) {
  const { gl, invalidate } = useThree();

  useEffect(() => {
    if (!isSoftwareGl) return;
    invalidate();
  }, [activeIndex, themePreset, isSoftwareGl, invalidate]);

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
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  themePreset: ThemePresetId;
}) {
  const { camera } = useThree();
  const keyLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.1);
    const waypoint = interpolateCameraSpline(scrollProgressRef.current);

    const parallax = prefersReducedMotion ? 0 : 0.42;
    const px = pointerRef.current.x * parallax;
    const py = pointerRef.current.y * parallax;

    _targetPos.set(
      waypoint.position[0] + px,
      waypoint.position[1] + py,
      waypoint.position[2] + (isMobile ? 1.5 : 0)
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

    _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _targetLook.x, damp, dt);
    _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _targetLook.y, damp, dt);
    _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _targetLook.z, damp, dt);
    camera.lookAt(_currentLook);

    // Smoothly transition lighting colors for each section's scene moment & active preset
    const sectionIdx = Math.min(
      portfolioConfig.sections.length - 1,
      Math.max(0, waypoint.segmentIndex)
    );
    const moment = portfolioConfig.sections[sectionIdx];
    const preset = THEME_PRESETS[themePreset];
    _colorA.set(themePreset === 'cyan' ? moment.lightColor : preset.primary);
    _colorB.set(themePreset === 'cyan' ? moment.rimColor : preset.secondary);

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
      <hemisphereLight args={['#bae6fd', '#090d1f', 0.65]} />
      <directionalLight position={[6, 10, 8]} intensity={1.65} color="#f8fafc" />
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
  isSoftwareGl,
  prefersReducedMotion,
  themePreset,
  explodedCrystal,
  pulseSignal,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isSoftwareGl: boolean;
  prefersReducedMotion: boolean;
  themePreset: ThemePresetId;
  explodedCrystal: boolean;
  pulseSignal: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const cageRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const pulseEnergyRef = useRef(0);
  const preset = THEME_PRESETS[themePreset];

  useEffect(() => {
    if (pulseSignal > 0) {
      pulseEnergyRef.current = 1;
    }
  }, [pulseSignal]);

  const { crystalGeo, cageGeo } = useMemo(() => {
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
    return {
      crystalGeo: geo,
      cageGeo: new THREE.IcosahedronGeometry(1.74, 1),
    };
  }, []);

  useEffect(() => {
    return () => {
      crystalGeo.dispose();
      cageGeo.dispose();
    };
  }, [crystalGeo, cageGeo]);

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

    if (groupRef.current) {
      if (!prefersReducedMotion) {
        groupRef.current.position.y = 0.15 + Math.sin(t * 0.85) * 0.14;
      }
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        pointerRef.current.x * 0.45 + scrollTwist * 0.35,
        3.5,
        dt
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -pointerRef.current.y * 0.32,
        3.5,
        dt
      );
    }
    if (crystalRef.current) {
      const s = THREE.MathUtils.damp(crystalRef.current.scale.x, targetCrystalScale, 5.5, dt);
      crystalRef.current.scale.setScalar(s);
      if (!prefersReducedMotion) {
        crystalRef.current.rotation.y += dt * (0.22 + pulse * 0.9);
        crystalRef.current.rotation.z += dt * 0.08;
      }
    }
    if (coreRef.current) {
      const s = THREE.MathUtils.damp(coreRef.current.scale.x, targetCoreScale, 5.5, dt);
      coreRef.current.scale.setScalar(s);
      if (!prefersReducedMotion) {
        coreRef.current.rotation.y -= dt * (explodedCrystal ? 0.8 : 0.35);
        coreRef.current.rotation.x += dt * 0.45;
      }
    }
    if (cageRef.current) {
      const s = THREE.MathUtils.damp(cageRef.current.scale.x, targetCageScale, 5.0, dt);
      cageRef.current.scale.setScalar(s);
      if (!prefersReducedMotion) {
        cageRef.current.rotation.y -= dt * (explodedCrystal ? 0.44 : 0.18);
        cageRef.current.rotation.x += dt * 0.11;
      }
    }
    if (ring1Ref.current) {
      const s = THREE.MathUtils.damp(ring1Ref.current.scale.x, targetRing1Scale, 5.0, dt);
      ring1Ref.current.scale.setScalar(s);
      if (!prefersReducedMotion) {
        ring1Ref.current.rotation.z += dt * (explodedCrystal ? 0.65 : 0.28);
      }
    }
    if (ring2Ref.current) {
      const s = THREE.MathUtils.damp(ring2Ref.current.scale.x, targetRing2Scale, 5.0, dt);
      ring2Ref.current.scale.setScalar(s);
      if (!prefersReducedMotion) {
        ring2Ref.current.rotation.x -= dt * (explodedCrystal ? 0.55 : 0.24);
      }
    }
    if (shockwaveRef.current) {
      const waveScale = 1.1 + (1 - pulse) * 2.4;
      shockwaveRef.current.scale.setScalar(waveScale);
      const mat = shockwaveRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = pulse > 0.03 ? pulse * 0.65 : 0;
    }
  });

  return (
    <group ref={groupRef} position={[2.75, 0.15, -1.8]}>
      {/* Distorted Refractive Glass / Crystal Sphere */}
      <mesh ref={crystalRef} geometry={crystalGeo}>
        <meshPhysicalMaterial
          color="#0f2547"
          metalness={isSoftwareGl ? 0.72 : 0.14}
          roughness={0.08}
          transmission={isSoftwareGl ? 0 : 0.86}
          thickness={1.45}
          ior={1.48}
          iridescence={0.75}
          iridescenceIOR={1.35}
          clearcoat={1}
          clearcoatRoughness={0.06}
          emissive={preset.crystalEmissive}
          emissiveIntensity={explodedCrystal ? 0.64 : 0.42}
          transparent={explodedCrystal}
          opacity={explodedCrystal ? 0.52 : 1}
        />
      </mesh>

      {/* Luminous Inner Faceted Core */}
      <mesh ref={coreRef} scale={0.56}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={preset.primary}
          emissive={preset.primary}
          emissiveIntensity={explodedCrystal ? 1.75 : 1.2}
          roughness={0.18}
          flatShading
        />
      </mesh>

      {/* Glowing Wireframe Outer Shell */}
      <mesh ref={cageRef} geometry={cageGeo}>
        <meshBasicMaterial
          color={preset.primary}
          wireframe
          transparent
          opacity={explodedCrystal ? 0.52 : 0.28}
        />
      </mesh>

      {/* Twin Orbiting Rings */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.25, 0]}>
        <torusGeometry args={[2.18, 0.018, 16, 96]} />
        <meshStandardMaterial
          color={preset.primary}
          emissive={preset.primary}
          emissiveIntensity={0.95}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-Math.PI / 4, -0.45, 0]}>
        <torusGeometry args={[2.56, 0.014, 16, 110]} />
        <meshStandardMaterial
          color={preset.secondary}
          emissive={preset.secondary}
          emissiveIntensity={0.9}
          metalness={0.8}
          roughness={0.22}
        />
      </mesh>

      {/* Shockwave Pulse Ring */}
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
  const aboutRef = useRef<THREE.Group>(null);
  const skillsRingRef = useRef<THREE.Group>(null);
  const probeRef = useRef<THREE.Group>(null);
  const timelineRef = useRef<THREE.Group>(null);
  const finaleRef = useRef<THREE.Group>(null);

  const skillOrbAngles = useMemo(
    () => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2),
    []
  );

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
      probeRef.current.position.y = -19.6 + Math.sin(t * 0.8) * 0.14;
    }
    if (timelineRef.current) {
      timelineRef.current.rotation.y = t * 0.24 + s * Math.PI * 2.2;
    }
    if (finaleRef.current) {
      finaleRef.current.rotation.y -= dt * 0.22;
      finaleRef.current.rotation.x = Math.sin(t * 0.35) * 0.18;
    }
  });

  return (
    <>
      {/* Moment 2 (About): Scroll-Rotating Kinetic Gyro Sculpture */}
      <group ref={aboutRef} position={[2.6, -6.5, -1.6]}>
        <mesh>
          <dodecahedronGeometry args={[0.92, 0]} />
          <meshPhysicalMaterial
            color="#0b1530"
            metalness={0.9}
            roughness={0.16}
            clearcoat={1}
            emissive="#22D3EE"
            emissiveIntensity={0.28}
            flatShading
          />
        </mesh>
        <mesh rotation={[Math.PI / 2.5, 0.3, 0]}>
          <torusGeometry args={[1.62, 0.024, 14, 80]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#22D3EE"
            emissiveIntensity={0.75}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[2.02, 0.016, 14, 92]} />
          <meshStandardMaterial
            color="#8B5CF6"
            emissive="#8B5CF6"
            emissiveIntensity={0.7}
            metalness={0.85}
            roughness={0.2}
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

      {/* Moment 4 (Projects): Composite Procedural Telemetry Rover / Probe */}
      <group ref={probeRef} position={[2.8, -19.6, -1.5]}>
        <mesh>
          <boxGeometry args={[1.05, 0.58, 0.85]} />
          <meshPhysicalMaterial
            color="#0e1a36"
            metalness={0.9}
            roughness={0.2}
            clearcoat={0.9}
            emissive="#0e7490"
            emissiveIntensity={0.28}
          />
        </mesh>
        <mesh position={[0, 0, 0.45]}>
          <cylinderGeometry args={[0.15, 0.19, 0.1, 20]} />
          <meshStandardMaterial
            color="#22D3EE"
            emissive="#22D3EE"
            emissiveIntensity={1.1}
          />
        </mesh>
        <mesh position={[-1.4, 0, 0]}>
          <boxGeometry args={[1.38, 0.045, 0.58]} />
          <meshPhysicalMaterial
            color="#102542"
            metalness={0.85}
            roughness={0.18}
            emissive="#22D3EE"
            emissiveIntensity={0.24}
          />
        </mesh>
        <mesh position={[1.4, 0, 0]}>
          <boxGeometry args={[1.38, 0.045, 0.58]} />
          <meshPhysicalMaterial
            color="#102542"
            metalness={0.85}
            roughness={0.18}
            emissive="#22D3EE"
            emissiveIntensity={0.24}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2.2, 0.35, 0]}>
          <torusGeometry args={[2.1, 0.014, 12, 92]} />
          <meshStandardMaterial
            color="#3B82F6"
            emissive="#22D3EE"
            emissiveIntensity={0.65}
          />
        </mesh>
      </group>

      {/* Moment 5 (Experience): Vertical Timeline Energy Conduit */}
      <group ref={timelineRef} position={[-2.6, -26.0, -1.6]}>
        <mesh>
          <cylinderGeometry args={[0.045, 0.045, 4.4, 14]} />
          <meshStandardMaterial
            color="#94a3b8"
            metalness={0.9}
            roughness={0.2}
            emissive="#22D3EE"
            emissiveIntensity={0.4}
          />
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
  activeIndex,
  themePreset,
  isMobile,
  prefersReducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  activeIndex: number;
  themePreset: ThemePresetId;
  isMobile: boolean;
  prefersReducedMotion: boolean;
}) {
  const shardsRef = useRef<THREE.InstancedMesh>(null);
  const shardMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const streamMatRef = useRef<THREE.PointsMaterial>(null);
  const ambientDustRef = useRef<THREE.Points>(null);
  const ambientMatRef = useRef<THREE.PointsMaterial>(null);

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
      shardSeeds.forEach((s, i) => {
        _dummy.position.set(s.x, s.y + Math.sin(t * s.speed + i) * 0.22, s.z);
        _dummy.rotation.set(t * s.speed * 0.6 + i, t * s.speed + i, 0.3);
        _dummy.scale.set(s.scale, s.scale * 1.55, s.scale * 0.45);
        _dummy.updateMatrix();
        inst.setMatrixAt(i, _dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y += dt * particleState.swirlSpeed;
      particlesRef.current.position.y = THREE.MathUtils.lerp(
        particlesRef.current.position.y,
        particleState.parallaxY * 0.55 + Math.sin(t * 0.45) * 0.18,
        1 - Math.exp(-3 * dt)
      );
    }

    if (ambientDustRef.current) {
      ambientDustRef.current.rotation.y =
        -progress * 1.15 - t * (0.014 + smoothVelocityRef.current * 0.04);
      ambientDustRef.current.position.y = THREE.MathUtils.lerp(
        ambientDustRef.current.position.y,
        particleState.parallaxY + Math.cos(t * 0.6) * 0.25,
        1 - Math.exp(-3.2 * dt)
      );
      const breath = 1 + Math.sin(t * 0.8 + progress * Math.PI * 3) * 0.035 + smoothVelocityRef.current * 0.04;
      ambientDustRef.current.scale.set(breath, 1, breath);
    }
  });

  return (
    <>
      <instancedMesh ref={shardsRef} args={[shardGeo, undefined, budget.shards]}>
        <meshPhysicalMaterial
          ref={shardMatRef}
          color="#132548"
          metalness={0.85}
          roughness={0.14}
          clearcoat={1}
          emissive="#22D3EE"
          emissiveIntensity={0.22}
          transparent
          opacity={0.78}
          flatShading
        />
      </instancedMesh>

      {/* Primary Scroll-Reactive Particle Stream */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          ref={streamMatRef}
          size={0.14}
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
          size={0.26}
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

      <points geometry={starGeo}>
        <pointsMaterial
          size={0.15}
          map={orbTex}
          color="#cbd5e1"
          transparent
          alphaTest={0.01}
          opacity={0.5}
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
  activeIndex,
  isSoftwareGl,
  isMobile,
  prefersReducedMotion,
  liteMode,
  themePreset,
  explodedCrystal,
  pulseSignal,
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

  // Lite Mode or No-WebGL calm midnight architectural backdrop
  if (liteMode || !webglReady || contextLost) {
    return (
      <div
        data-testid="lite-mode-backdrop"
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#05070F]"
      >
        <div
          className="absolute -top-40 right-[-10%] w-[560px] h-[560px] rounded-full blur-3xl opacity-15"
          style={{ backgroundColor: preset.primary }}
        />
        <div
          className="absolute top-[38%] -left-32 w-[520px] h-[520px] rounded-full blur-3xl opacity-15"
          style={{ backgroundColor: preset.secondary }}
        />
        <div
          className="absolute bottom-0 right-[15%] w-[460px] h-[460px] rounded-full blur-3xl opacity-12"
          style={{ backgroundColor: preset.glow }}
        />
      </div>
    );
  }

  const enablePostprocessing = !isSoftwareGl && !isMobile && !prefersReducedMotion;

  return (
    <div
      data-testid="cinematic-3d-canvas"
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
        <SoftwareGlPacer
          isSoftwareGl={isSoftwareGl}
          scrollProgressRef={scrollProgressRef}
          activeIndex={activeIndex}
          themePreset={themePreset}
        />
        <SplineCameraAndLighting
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          isMobile={isMobile}
          prefersReducedMotion={prefersReducedMotion}
          themePreset={themePreset}
        />
        <HeroCrystalCenterpiece
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          isSoftwareGl={isSoftwareGl}
          prefersReducedMotion={prefersReducedMotion}
          themePreset={themePreset}
          explodedCrystal={explodedCrystal}
          pulseSignal={pulseSignal}
        />
        <CorridorSceneMoments
          scrollProgressRef={scrollProgressRef}
          prefersReducedMotion={prefersReducedMotion}
        />
        <FloatingGlassShardsAndStreams
          scrollProgressRef={scrollProgressRef}
          activeIndex={activeIndex}
          themePreset={themePreset}
          isMobile={isMobile}
          prefersReducedMotion={prefersReducedMotion}
        />

        {enablePostprocessing && (
          <EffectComposer multisampling={0}>
            <Bloom
              mipmapBlur
              intensity={0.45}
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
