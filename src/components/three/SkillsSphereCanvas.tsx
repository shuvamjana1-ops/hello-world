import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { portfolioConfig, type SkillItem } from '../../config/portfolio.config';
import { computeFibonacciSpherePoints } from '../../utils/portfolioLogic';
import { checkWebGLAvailable } from '../../utils/webglDetector';

interface SkillsSphereCanvasProps {
  skills: SkillItem[];
  selectedSkillId: string;
  hoveredSkillId: string | null;
  onSelectSkill: (id: string) => void;
  onHoverSkill: (id: string | null) => void;
  isSoftwareGl: boolean;
  prefersReducedMotion: boolean;
}

/**
 * Creates a crisp CanvasTexture sprite badge for a 3D skill node so labels
 * render directly in WebGL without creating nested React 19 DOM roots.
 */
function createSkillLabelTexture(
  label: string,
  accentColor: string,
  active: boolean
): THREE.CanvasTexture {
  const width = 320;
  const height = 72;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    const radius = 14;
    ctx.beginPath();
    ctx.roundRect(4, 8, width - 8, height - 16, radius);
    ctx.fillStyle = active ? 'rgba(8, 36, 56, 0.94)' : 'rgba(7, 13, 32, 0.86)';
    ctx.fill();
    ctx.lineWidth = active ? 2.5 : 1.5;
    ctx.strokeStyle = active ? accentColor : 'rgba(56, 189, 248, 0.35)';
    ctx.stroke();

    ctx.font = '600 23px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = active ? '#ffffff' : '#cbd5e1';
    ctx.fillText(label, width / 2, height / 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function SkillNode({
  skill,
  position,
  isSelected,
  isHovered,
  onSelect,
  onHover,
}: {
  skill: SkillItem;
  position: [number, number, number];
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const active = isSelected || isHovered;
  const spriteTexture = useMemo(
    () => createSkillLabelTexture(skill.name, skill.color, active),
    [skill.name, skill.color, active]
  );

  useEffect(() => {
    return () => {
      spriteTexture.dispose();
    };
  }, [spriteTexture]);

  return (
    <group position={position}>
      <mesh
        scale={active ? 1.45 : 1}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(skill.id);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onHover(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(skill.id);
        }}
      >
        <sphereGeometry args={[0.14, 18, 18]} />
        <meshStandardMaterial
          color={skill.color}
          emissive={skill.color}
          emissiveIntensity={active ? 1.5 : 0.7}
          roughness={0.25}
          metalness={0.5}
        />
      </mesh>

      <sprite
        position={[0, 0.32, 0]}
        scale={active ? [1.65, 0.37, 1] : [1.4, 0.31, 1]}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(skill.id);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onHover(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(skill.id);
        }}
      >
        <spriteMaterial map={spriteTexture} transparent depthTest={false} />
      </sprite>
    </group>
  );
}

function SkillsSphereRig({
  skills,
  selectedSkillId,
  hoveredSkillId,
  onSelectSkill,
  onHoverSkill,
  isSoftwareGl,
  prefersReducedMotion,
}: SkillsSphereCanvasProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { invalidate } = useThree();

  const points = useMemo(
    () => computeFibonacciSpherePoints(skills.length, 2.2),
    [skills.length]
  );

  useEffect(() => {
    invalidate();
  }, [selectedSkillId, hoveredSkillId, invalidate]);

  useFrame((_, rawDelta) => {
    if (prefersReducedMotion || isSoftwareGl) return;
    if (groupRef.current && !hoveredSkillId) {
      const dt = Math.min(rawDelta, 0.08);
      groupRef.current.rotation.y += dt * 0.22;
    }
  });

  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[5, 6, 5]} intensity={1.4} color="#e0f2fe" />
      <pointLight position={[-4, -3, 3]} intensity={1.5} color={portfolioConfig.theme.purple} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping={!isSoftwareGl}
        dampingFactor={0.07}
        rotateSpeed={0.65}
        onChange={() => invalidate()}
      />

      <group ref={groupRef}>
        <mesh>
          <icosahedronGeometry args={[1.38, 2]} />
          <meshBasicMaterial
            color={portfolioConfig.theme.cyan}
            wireframe
            transparent
            opacity={0.22}
          />
        </mesh>

        <mesh rotation={[Math.PI / 2.6, 0.2, 0]}>
          <torusGeometry args={[2.2, 0.014, 12, 96]} />
          <meshBasicMaterial color={portfolioConfig.theme.purple} transparent opacity={0.45} />
        </mesh>

        <mesh rotation={[-Math.PI / 3.2, -0.4, 0.3]}>
          <torusGeometry args={[2.2, 0.012, 12, 96]} />
          <meshBasicMaterial color={portfolioConfig.theme.magenta} transparent opacity={0.35} />
        </mesh>

        {skills.map((skill, idx) => (
          <SkillNode
            key={skill.id}
            skill={skill}
            position={points[idx]}
            isSelected={skill.id === selectedSkillId}
            isHovered={skill.id === hoveredSkillId}
            onSelect={onSelectSkill}
            onHover={onHoverSkill}
          />
        ))}
      </group>
    </>
  );
}

export const SkillsSphereCanvas: React.FC<SkillsSphereCanvasProps> = (props) => {
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    setWebglReady(checkWebGLAvailable());
  }, []);

  const currentSkill =
    props.skills.find((s) => s.id === (props.hoveredSkillId ?? props.selectedSkillId)) ||
    props.skills[0];

  if (!webglReady) {
    return (
      <div className="h-[380px] sm:h-[440px] w-full flex items-center justify-center rounded-xl border border-cyan-500/20 bg-[#070d20]/80 p-6">
        <p className="text-sm text-slate-300 text-center">
          Interactive 3D sphere unavailable on this device. Select any skill from the list to inspect proficiency.
        </p>
      </div>
    );
  }

  return (
    <div
      data-testid="skills-3d-canvas"
      className="relative h-[380px] sm:h-[460px] w-full rounded-xl border border-cyan-500/20 bg-[#050918]/75 overflow-hidden hud-brackets"
    >
      <Canvas
        frameloop={props.isSoftwareGl ? 'demand' : 'always'}
        dpr={props.isSoftwareGl ? 1 : [1, 2]}
        camera={{ position: [0, 0.15, 6.4], fov: 46 }}
        gl={{ antialias: !props.isSoftwareGl, alpha: true }}
      >
        <SkillsSphereRig {...props} />
      </Canvas>
      <div className="pointer-events-none absolute top-3 left-4 right-4 flex items-center justify-between text-xs">
        <span className="font-medium text-cyan-300">{currentSkill.name}</span>
        <span className="font-mono-tabular text-slate-300">{currentSkill.proficiency}%</span>
      </div>
      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-slate-400">
        <span>Drag to orbit sphere</span>
        <span>Click any node to inspect</span>
      </div>
    </div>
  );
};
