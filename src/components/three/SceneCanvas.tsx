import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { portfolioConfig } from '../../config/portfolio.config';
import {
  getParticleBudget,
  interpolateCameraWaypoint,
} from '../../utils/portfolioLogic';
import { checkWebGLAvailable } from '../../utils/webglDetector';

interface SceneCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  isSoftwareGl: boolean;
  isMobile: boolean;
  prefersReducedMotion: boolean;
}

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0.1, 0, 0);
const _dummy = new THREE.Object3D();

/**
 * Generates a soft circular radial-glow CanvasTexture for crisp round particles/stars.
 */
function createCircleParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(0.75, 'rgba(255, 255, 255, 0.18)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Configures procedural RoomEnvironment reflections, ACES tone mapping, and depth fog.
 */
function SceneSetup() {
  const { gl, scene } = useThree();

  useEffect(() => {
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.08;

    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    scene.fog = new THREE.FogExp2(portfolioConfig.theme.background, 0.032);

    return () => {
      envTexture.dispose();
      pmremGenerator.dispose();
      scene.environment = null;
    };
  }, [gl, scene]);

  return null;
}

/**
 * On Software WebGL (headless Chromium / VDI), paces demand frames via WebGL fence sync
 * and scroll events so the CPU never starves UI interaction or screenshots.
 */
function SoftwareGlPacer({
  isSoftwareGl,
  scrollProgressRef,
}: {
  isSoftwareGl: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const { gl, invalidate } = useThree();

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
      const context = gl.getContext() as WebGL2RenderingContext | null;
      if (context && typeof context.fenceSync === 'function') {
        const sync = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
        context.flush();
        const poll = () => {
          if (!active) {
            if (sync) context.deleteSync(sync);
            return;
          }
          const state = sync
            ? context.getSyncParameter(sync, context.SYNC_STATUS)
            : context.SIGNALED;
          if (state === context.UNSIGNALED) {
            timerId = window.setTimeout(poll, 10);
          } else {
            if (sync) context.deleteSync(sync);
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
 * Scroll-driven vertical camera rig with mouse parallax and mobile deviceorientation tilt.
 */
function CameraRig({
  scrollProgressRef,
  pointerRef,
  tiltRef,
  isMobile,
  prefersReducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  tiltRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
  prefersReducedMotion: boolean;
}) {
  const { camera } = useThree();

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.1);
    const waypoint = interpolateCameraWaypoint(scrollProgressRef.current);

    const parallaxScale = prefersReducedMotion ? 0 : 0.38;
    const px = (pointerRef.current.x + tiltRef.current.x) * parallaxScale;
    const py = (pointerRef.current.y + tiltRef.current.y) * parallaxScale;

    _targetPos.set(
      waypoint.position[0] + px,
      waypoint.position[1] + py,
      waypoint.position[2] + (isMobile ? 1.5 : 0)
    );
    _targetLook.set(
      waypoint.target[0] + px * 0.22,
      waypoint.target[1] + py * 0.22,
      waypoint.target[2]
    );

    const dampFactor = prefersReducedMotion ? 18 : 4.5;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, dampFactor, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, dampFactor, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, dampFactor, dt);

    _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _targetLook.x, dampFactor, dt);
    _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _targetLook.y, dampFactor, dt);
    _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _targetLook.z, dampFactor, dt);
    camera.lookAt(_currentLook);
  });

  return null;
}

/**
 * Zone 0 (Hero): Architectural Titanium & Obsidian Geodesic Astrolabe.
 */
function HeroAstrolabe({
  scrollProgressRef,
  pointerRef,
  prefersReducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  prefersReducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const cageRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const instancedRef = useRef<THREE.InstancedMesh>(null);

  const coreGeometry = useMemo(() => {
    switch (portfolioConfig.theme.heroShape) {
      case 'octahedron':
        return new THREE.OctahedronGeometry(1.12, 1);
      case 'dodecahedron':
        return new THREE.DodecahedronGeometry(1.1, 0);
      case 'torusKnot':
        return new THREE.TorusKnotGeometry(0.82, 0.22, 96, 18);
      case 'icosahedron':
      default:
        return new THREE.IcosahedronGeometry(1.12, 1);
    }
  }, []);

  const cageGeometry = useMemo(() => new THREE.IcosahedronGeometry(1.52, 1), []);
  const markerGeometry = useMemo(() => new THREE.BoxGeometry(0.06, 0.06, 0.2), []);
  const markerCount = 24;

  useEffect(() => {
    const inst = instancedRef.current;
    if (!inst) return;
    for (let i = 0; i < markerCount; i++) {
      const angle = (i / markerCount) * Math.PI * 2;
      const radius = 2.08;
      _dummy.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
      _dummy.rotation.set(0, -angle, 0);
      _dummy.scale.setScalar(i % 4 === 0 ? 1.35 : 0.8);
      _dummy.updateMatrix();
      inst.setMatrixAt(i, _dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
  }, []);

  useEffect(() => {
    return () => {
      coreGeometry.dispose();
      cageGeometry.dispose();
      markerGeometry.dispose();
    };
  }, [coreGeometry, cageGeometry, markerGeometry]);

  useFrame((state, rawDelta) => {
    if (prefersReducedMotion) return;
    const dt = Math.min(rawDelta, 0.1);
    const speed = portfolioConfig.theme.rotationSpeed;
    const elapsed = state.clock.getElapsedTime();
    const scrollTwist = scrollProgressRef.current * Math.PI * 2.2;

    if (groupRef.current) {
      groupRef.current.rotation.y = elapsed * speed + scrollTwist * 0.45;
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        pointerRef.current.y * 0.24,
        3,
        dt
      );
      groupRef.current.position.y = 1.35 + Math.sin(elapsed * 0.85) * 0.12;
    }
    if (cageRef.current) {
      cageRef.current.rotation.y -= dt * speed * 1.15;
      cageRef.current.rotation.z += dt * speed * 0.35;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * speed * 0.9;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x -= dt * speed * 0.75;
    }
  });

  return (
    <group position={[1.95, 1.35, -4.5]} scale={0.88} ref={groupRef}>
      <mesh geometry={coreGeometry}>
        <meshPhysicalMaterial
          color="#0a1228"
          metalness={0.88}
          roughness={0.22}
          clearcoat={0.85}
          clearcoatRoughness={0.14}
          emissive="#083344"
          emissiveIntensity={0.22}
          flatShading
        />
      </mesh>

      <mesh ref={cageRef} geometry={cageGeometry}>
        <meshBasicMaterial
          color={portfolioConfig.theme.cyan}
          wireframe
          transparent
          opacity={0.34}
        />
      </mesh>

      <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.3, 0]}>
        <torusGeometry args={[1.92, 0.02, 16, 96]} />
        <meshStandardMaterial
          color="#94a3b8"
          emissive={portfolioConfig.theme.cyan}
          emissiveIntensity={0.45}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      <mesh ref={ring2Ref} rotation={[-Math.PI / 4, -0.5, 0]}>
        <torusGeometry args={[2.32, 0.015, 16, 110]} />
        <meshStandardMaterial
          color={portfolioConfig.theme.purple}
          emissive={portfolioConfig.theme.purple}
          emissiveIntensity={0.55}
          metalness={0.8}
          roughness={0.24}
        />
      </mesh>

      <instancedMesh
        ref={instancedRef}
        args={[markerGeometry, undefined, markerCount]}
        rotation={[0.25, 0, 0.15]}
      >
        <meshStandardMaterial
          color="#bae6fd"
          emissive="#06b6d4"
          emissiveIntensity={0.4}
          metalness={0.9}
          roughness={0.2}
        />
      </instancedMesh>
    </group>
  );
}

/**
 * Zone 1 (About): Twin Parametric Helix Sculpture reacting to scroll progress.
 */
function ParametricHelixSculpture({
  scrollProgressRef,
  prefersReducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  prefersReducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const beadsRef = useRef<THREE.InstancedMesh>(null);

  const { tubeGeoA, tubeGeoB, beadGeo, beadCount } = useMemo(() => {
    const ptsA: THREE.Vector3[] = [];
    const ptsB: THREE.Vector3[] = [];
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * Math.PI * 3.5;
      const y = (t - 0.5) * 4.4;
      const r = 0.85;
      ptsA.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
      ptsB.push(new THREE.Vector3(Math.cos(angle + Math.PI) * r, y, Math.sin(angle + Math.PI) * r));
    }
    const curveA = new THREE.CatmullRomCurve3(ptsA);
    const curveB = new THREE.CatmullRomCurve3(ptsB);
    return {
      tubeGeoA: new THREE.TubeGeometry(curveA, 72, 0.042, 10, false),
      tubeGeoB: new THREE.TubeGeometry(curveB, 72, 0.032, 10, false),
      beadGeo: new THREE.OctahedronGeometry(0.085, 0),
      beadCount: 16,
    };
  }, []);

  useEffect(() => {
    const inst = beadsRef.current;
    if (!inst) return;
    for (let i = 0; i < beadCount; i++) {
      const t = i / (beadCount - 1);
      const angle = t * Math.PI * 3.5;
      const y = (t - 0.5) * 4.2;
      _dummy.position.set(Math.cos(angle) * 0.42, y, Math.sin(angle) * 0.42);
      _dummy.rotation.set(0, angle, 0);
      _dummy.scale.set(1.8, 0.4, 0.4);
      _dummy.updateMatrix();
      inst.setMatrixAt(i, _dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
  }, [beadCount]);

  useEffect(() => {
    return () => {
      tubeGeoA.dispose();
      tubeGeoB.dispose();
      beadGeo.dispose();
    };
  }, [tubeGeoA, tubeGeoB, beadGeo]);

  useFrame((state) => {
    if (prefersReducedMotion || !groupRef.current) return;
    const elapsed = state.clock.getElapsedTime();
    const scrollPhase = scrollProgressRef.current * Math.PI * 3.0;
    groupRef.current.rotation.y = elapsed * 0.25 + scrollPhase;
    groupRef.current.rotation.z = Math.sin(elapsed * 0.4 + scrollPhase * 0.3) * 0.16;
  });

  return (
    <group position={[3.0, -6.4, -1.5]} ref={groupRef}>
      <mesh geometry={tubeGeoA}>
        <meshPhysicalMaterial
          color="#1e293b"
          metalness={0.92}
          roughness={0.18}
          emissive="#0891b2"
          emissiveIntensity={0.38}
        />
      </mesh>
      <mesh geometry={tubeGeoB}>
        <meshStandardMaterial
          color="#6366f1"
          metalness={0.85}
          roughness={0.22}
          emissive="#4f46e5"
          emissiveIntensity={0.35}
        />
      </mesh>
      <instancedMesh ref={beadsRef} args={[beadGeo, undefined, beadCount]}>
        <meshStandardMaterial
          color="#e2e8f0"
          metalness={0.9}
          roughness={0.15}
          emissive="#22d3ee"
          emissiveIntensity={0.3}
        />
      </instancedMesh>
    </group>
  );
}

/**
 * Zone 2 (Skills): Precision Crystal Lattice & Concentric Radar Arcs.
 */
function CrystalLatticeSculpture({
  scrollProgressRef,
  prefersReducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  prefersReducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, rawDelta) => {
    if (prefersReducedMotion) return;
    const dt = Math.min(rawDelta, 0.1);
    const elapsed = state.clock.getElapsedTime();
    const scrollTwist = scrollProgressRef.current * Math.PI * 2.5;
    if (groupRef.current) {
      groupRef.current.rotation.y = -elapsed * 0.2 + scrollTwist;
      groupRef.current.position.y = -11.2 + Math.sin(elapsed * 0.75) * 0.16;
    }
    if (innerRef.current) {
      innerRef.current.rotation.x += dt * 0.45;
      innerRef.current.rotation.z -= dt * 0.35;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x += dt * 0.35;
    }
  });

  return (
    <group position={[-2.9, -11.2, -1.5]} ref={groupRef}>
      <mesh ref={innerRef}>
        <octahedronGeometry args={[0.92, 0]} />
        <meshPhysicalMaterial
          color="#0f172a"
          metalness={0.92}
          roughness={0.14}
          clearcoat={1}
          emissive="#22d3ee"
          emissiveIntensity={0.28}
          flatShading
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0.2, 0]}>
        <torusGeometry args={[1.55, 0.024, 14, 72]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.9}
          roughness={0.2}
          emissive="#22d3ee"
          emissiveIntensity={0.32}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 3.2, 0.5, 0]}>
        <torusGeometry args={[1.95, 0.014, 14, 80]} />
        <meshStandardMaterial
          color="#818cf8"
          metalness={0.8}
          roughness={0.25}
          emissive="#818cf8"
          emissiveIntensity={0.4}
        />
      </mesh>
    </group>
  );
}

/**
 * Zone 3 (Projects): Composite Procedural Telemetry Rover / Orbital Probe
 * (inspired by Shuvam's ASTRA-X Arduino Uno WiFi Rover & IoT engineering).
 */
function OrbitalTelemetryProbe({
  scrollProgressRef,
  prefersReducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  prefersReducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const dishRef = useRef<THREE.Group>(null);

  useFrame((state, rawDelta) => {
    if (prefersReducedMotion) return;
    const dt = Math.min(rawDelta, 0.1);
    const elapsed = state.clock.getElapsedTime();
    const scrollPhase = scrollProgressRef.current * Math.PI * 2.4;

    if (groupRef.current) {
      groupRef.current.rotation.y = -0.6 + elapsed * 0.22 + scrollPhase * 0.6;
      groupRef.current.rotation.x = 0.22 + Math.sin(elapsed * 0.6) * 0.08;
      groupRef.current.position.y = -17.0 + Math.cos(elapsed * 0.7) * 0.15;
    }
    if (dishRef.current) {
      dishRef.current.rotation.y += dt * 0.7;
    }
  });

  return (
    <group position={[2.8, -17.0, -1.1]} ref={groupRef}>
      {/* Central Machined Chassis */}
      <mesh>
        <boxGeometry args={[1.05, 0.62, 0.85]} />
        <meshPhysicalMaterial
          color="#111c36"
          metalness={0.92}
          roughness={0.22}
          clearcoat={0.8}
          emissive="#0c4a6e"
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Sensor Lens Core */}
      <mesh position={[0, 0, 0.46]}>
        <cylinderGeometry args={[0.16, 0.2, 0.12, 20]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={0.85}
          metalness={0.4}
          roughness={0.15}
        />
      </mesh>

      {/* Left & Right Solar Wing Struts + Panels */}
      <mesh position={[-1.45, 0, 0]}>
        <boxGeometry args={[1.45, 0.05, 0.62]} />
        <meshPhysicalMaterial
          color="#0f2942"
          metalness={0.85}
          roughness={0.16}
          emissive="#0891b2"
          emissiveIntensity={0.22}
        />
      </mesh>
      <mesh position={[1.45, 0, 0]}>
        <boxGeometry args={[1.45, 0.05, 0.62]} />
        <meshPhysicalMaterial
          color="#0f2942"
          metalness={0.85}
          roughness={0.16}
          emissive="#0891b2"
          emissiveIntensity={0.22}
        />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 2.9, 12]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Rotating Telemetry Dish Mast */}
      <group position={[0, 0.45, 0]} ref={dishRef}>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.03, 0.045, 0.34, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.36, 0.05]} rotation={[0.45, 0, 0]}>
          <coneGeometry args={[0.38, 0.18, 24, 1, true]} />
          <meshStandardMaterial
            color="#e2e8f0"
            metalness={0.88}
            roughness={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Thin Orbital Telemetry Ring */}
      <mesh rotation={[Math.PI / 2.2, 0.35, 0]}>
        <torusGeometry args={[2.15, 0.012, 12, 96]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#22d3ee"
          emissiveIntensity={0.45}
          metalness={0.8}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}

/**
 * Zone 4 (Timeline & Contact): Vertical Architectural Spine Conduit + Contact Gyroscope Beacon.
 */
function TimelineAndContactSculptures({
  scrollProgressRef,
  prefersReducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  prefersReducedMotion: boolean;
}) {
  const spineGroupRef = useRef<THREE.Group>(null);
  const beaconGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  useFrame((state, rawDelta) => {
    if (prefersReducedMotion) return;
    const dt = Math.min(rawDelta, 0.1);
    const elapsed = state.clock.getElapsedTime();
    const scrollTwist = scrollProgressRef.current * Math.PI * 2.2;

    if (spineGroupRef.current) {
      spineGroupRef.current.rotation.y = elapsed * 0.22 + scrollTwist;
    }
    if (beaconGroupRef.current) {
      beaconGroupRef.current.rotation.y = -elapsed * 0.18 + scrollTwist * 0.7;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.x += dt * 0.32;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= dt * 0.42;
    }
  });

  const milestoneOffsets = [-1.6, -0.96, -0.32, 0.32, 0.96, 1.6];

  return (
    <>
      {/* Timeline Architectural Conduit */}
      <group position={[-2.6, -22.8, -1.3]} ref={spineGroupRef}>
        <mesh>
          <cylinderGeometry args={[0.045, 0.045, 4.1, 14]} />
          <meshStandardMaterial
            color="#94a3b8"
            metalness={0.9}
            roughness={0.2}
            emissive="#0891b2"
            emissiveIntensity={0.3}
          />
        </mesh>
        {milestoneOffsets.map((yOffset, idx) => (
          <mesh
            key={yOffset}
            position={[0, yOffset, 0]}
            rotation={[Math.PI / 2 + (idx % 2 === 0 ? 0.16 : -0.16), 0, 0]}
          >
            <torusGeometry args={[0.52 + (idx % 3) * 0.18, 0.022, 12, 48]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#22d3ee' : '#818cf8'}
              emissive={idx % 2 === 0 ? '#06b6d4' : '#6366f1'}
              emissiveIntensity={0.45}
              metalness={0.85}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* Contact Concentric Gyroscope Beacon */}
      <group position={[0.0, -28.2, -2.1]} ref={beaconGroupRef}>
        <mesh>
          <dodecahedronGeometry args={[0.68, 0]} />
          <meshPhysicalMaterial
            color="#0f172a"
            metalness={0.94}
            roughness={0.15}
            clearcoat={1}
            emissive="#0891b2"
            emissiveIntensity={0.35}
            flatShading
          />
        </mesh>
        <mesh ref={outerRingRef} rotation={[Math.PI / 3, 0.25, 0]}>
          <torusGeometry args={[1.62, 0.024, 16, 84]} />
          <meshStandardMaterial
            color="#e2e8f0"
            emissive="#22d3ee"
            emissiveIntensity={0.38}
            metalness={0.92}
            roughness={0.18}
          />
        </mesh>
        <mesh ref={innerRingRef} rotation={[-Math.PI / 4, -0.4, 0]}>
          <torusGeometry args={[1.22, 0.018, 16, 72]} />
          <meshStandardMaterial
            color="#818cf8"
            emissive="#818cf8"
            emissiveIntensity={0.45}
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>
      </group>
    </>
  );
}

/**
 * Continuous vertical corridor particles & deep starfield.
 */
function CorridorAtmosphere({
  isMobile,
  prefersReducedMotion,
}: {
  isMobile: boolean;
  prefersReducedMotion: boolean;
}) {
  const particlesRef = useRef<THREE.Points>(null);

  const budget = useMemo(
    () =>
      getParticleBudget({
        isMobile,
        prefersReducedMotion,
        desktopParticles: portfolioConfig.theme.desktopParticles,
        mobileParticles: portfolioConfig.theme.mobileParticles,
        desktopStars: portfolioConfig.theme.desktopStars,
        mobileStars: portfolioConfig.theme.mobileStars,
      }),
    [isMobile, prefersReducedMotion]
  );

  const particleSprite = useMemo(() => createCircleParticleTexture(), []);

  const { particleGeo, starGeo } = useMemo(() => {
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(budget.particles * 3);
    const pCol = new Float32Array(budget.particles * 3);

    const c1 = new THREE.Color('#22d3ee');
    const c2 = new THREE.Color('#818cf8');
    const c3 = new THREE.Color('#cbd5e1');
    const palette = [c1, c2, c3];

    for (let i = 0; i < budget.particles; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 2.4 + Math.random() * 7.2;
      pPos[i * 3] = Math.cos(angle) * radius;
      // Distribute across the entire vertical scroll corridor (+5 down to -33)
      pPos[i * 3 + 1] = 5.5 - Math.random() * 39;
      pPos[i * 3 + 2] = Math.sin(angle) * radius - 1.5;

      const chosen = palette[i % palette.length];
      pCol[i * 3] = chosen.r;
      pCol[i * 3 + 1] = chosen.g;
      pCol[i * 3 + 2] = chosen.b;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));

    const sGeo = new THREE.BufferGeometry();
    const sPos = new Float32Array(budget.stars * 3);
    for (let i = 0; i < budget.stars; i++) {
      const r = 13 + Math.random() * 24;
      const theta = Math.random() * Math.PI * 2;
      sPos[i * 3] = Math.cos(theta) * r;
      sPos[i * 3 + 1] = 12 - Math.random() * 52;
      sPos[i * 3 + 2] = Math.sin(theta) * r - 4;
    }
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));

    return { particleGeo: pGeo, starGeo: sGeo };
  }, [budget.particles, budget.stars]);

  useEffect(() => {
    return () => {
      particleSprite.dispose();
      particleGeo.dispose();
      starGeo.dispose();
    };
  }, [particleSprite, particleGeo, starGeo]);

  useFrame((_, rawDelta) => {
    if (prefersReducedMotion || !particlesRef.current) return;
    particlesRef.current.rotation.y += Math.min(rawDelta, 0.1) * 0.03;
  });

  return (
    <>
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          size={0.13}
          map={particleSprite}
          vertexColors
          transparent
          alphaTest={0.01}
          opacity={0.78}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <points geometry={starGeo}>
        <pointsMaterial
          size={0.16}
          map={particleSprite}
          color="#cbd5e1"
          transparent
          alphaTest={0.01}
          opacity={0.55}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}

export const SceneCanvas: React.FC<SceneCanvasProps> = ({
  scrollProgressRef,
  isSoftwareGl,
  isMobile,
  prefersReducedMotion,
}) => {
  const [webglReady, setWebglReady] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const tiltRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    setWebglReady(checkWebGLAvailable());
  }, []);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      tiltRef.current.x = THREE.MathUtils.clamp(e.gamma / 45, -1, 1) * 0.55;
      tiltRef.current.y = THREE.MathUtils.clamp((e.beta - 40) / 45, -1, 1) * 0.55;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  if (!webglReady || contextLost) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#050814]"
      >
        <div className="absolute inset-0 hud-grid-overlay opacity-70" />
      </div>
    );
  }

  return (
    <div
      data-testid="hero-3d-canvas"
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    >
      <Canvas
        frameloop={isSoftwareGl ? 'demand' : 'always'}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        camera={{ position: [0.3, 0.3, 8.2], fov: 46, near: 0.1, far: 120 }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          alpha: true,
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
        />
        <CameraRig
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          tiltRef={tiltRef}
          isMobile={isMobile}
          prefersReducedMotion={prefersReducedMotion}
        />

        {/* Disciplined Architectural Lighting */}
        <hemisphereLight args={['#bae6fd', '#0f172a', 0.7]} />
        <directionalLight position={[6, 10, 8]} intensity={1.75} color="#f8fafc" />
        <pointLight position={[-5, -4, 5]} intensity={1.8} color="#22d3ee" distance={26} />
        <pointLight position={[5, -16, 4]} intensity={1.6} color="#818cf8" distance={28} />
        <pointLight position={[-4, -27, 5]} intensity={1.7} color="#22d3ee" distance={24} />

        {/* Multi-Zone Scroll-Reactive 3D Sculptures */}
        <HeroAstrolabe
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          prefersReducedMotion={prefersReducedMotion}
        />
        <ParametricHelixSculpture
          scrollProgressRef={scrollProgressRef}
          prefersReducedMotion={prefersReducedMotion}
        />
        <CrystalLatticeSculpture
          scrollProgressRef={scrollProgressRef}
          prefersReducedMotion={prefersReducedMotion}
        />
        <OrbitalTelemetryProbe
          scrollProgressRef={scrollProgressRef}
          prefersReducedMotion={prefersReducedMotion}
        />
        <TimelineAndContactSculptures
          scrollProgressRef={scrollProgressRef}
          prefersReducedMotion={prefersReducedMotion}
        />
        <CorridorAtmosphere
          isMobile={isMobile}
          prefersReducedMotion={prefersReducedMotion}
        />
      </Canvas>
    </div>
  );
};
