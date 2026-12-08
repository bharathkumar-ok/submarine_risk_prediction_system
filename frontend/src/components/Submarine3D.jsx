import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

const RISK_COLORS = {
  Low: '#54C6C2',
  Medium: '#E7B65C',
  High: '#E58B79',
};

const SECTION_CAMERA_TARGETS = {
  front_hull: [2.2, 0.8, 3.2],
  sonar_dome: [3.2, 0.4, 2.5],
  mid_hull: [0.0, 1.4, 4.6],
  rear_hull: [-2.4, 0.9, 3.3],
  conning_tower: [0.6, 2.2, 3.2],
  propeller: [-3.8, 0.5, 2.4],
  ballast_tank: [0.0, 0.4, 4.4],
  viewport_seal: [1.5, 1.3, 2.6],
};

function UnderwaterLightRays() {
  return (
    <group position={[0, 5.5, -1.5]}>
      {[-3.2, -0.8, 1.8, 3.8].map((x, idx) => (
        <mesh key={idx} position={[x, -2.5, 0]} rotation={[0.12, 0, -0.18 + idx * 0.08]}>
          <coneGeometry args={[1.4 + idx * 0.2, 9.5, 24, 1, true]} />
          <meshBasicMaterial
            color="#9BE7E5"
            transparent
            opacity={0.045}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function SubmarineAssembly({
  components = [],
  selectedSection,
  onSelectSection,
  interactive = true,
  autoRotate = false,
}) {
  const groupRef = useRef();
  const propRef = useRef();
  const [hovered, setHovered] = useState(null);

  const sectionMap = useMemo(() => {
    const map = {};
    components.forEach((c) => {
      map[c.section_key] = c;
    });
    return map;
  }, [components]);

  const getSectionColor = (key, defaultBase = '#123B56') => {
    const comp = sectionMap[key];
    if (!comp) return defaultBase;
    return RISK_COLORS[comp.current_risk_category] || RISK_COLORS.Low;
  };

  const getEmissiveIntensity = (key) => {
    if (selectedSection === key) return 0.65;
    if (hovered === key) return 0.38;
    const comp = sectionMap[key];
    if (comp?.current_risk_category === 'High') return 0.28;
    return 0.08;
  };

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      // Natural slow floating motion
      groupRef.current.position.y = Math.sin(t * 0.75) * 0.11;
      groupRef.current.rotation.z = Math.sin(t * 0.5) * 0.02;
      if (autoRotate) {
        groupRef.current.rotation.y = Math.sin(t * 0.25) * 0.22 - 0.35;
      }
    }
    if (propRef.current) {
      propRef.current.rotation.x += 0.08;
    }
  });

  const bindEvents = (key) =>
    interactive
      ? {
          onClick: (e) => {
            e.stopPropagation();
            onSelectSection?.(key, sectionMap[key]);
          },
          onPointerOver: (e) => {
            e.stopPropagation();
            setHovered(key);
            document.body.style.cursor = 'pointer';
          },
          onPointerOut: () => {
            setHovered(null);
            document.body.style.cursor = 'auto';
          },
        }
      : {};

  return (
    <group ref={groupRef} rotation={[0.04, -0.35, 0]}>
      {/* 1. MID PRESSURE HULL */}
      <group {...bindEvents('mid_hull')}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.68, 0.68, 2.7, 36]} />
          <meshStandardMaterial
            color={getSectionColor('mid_hull', '#1B4965')}
            emissive={getSectionColor('mid_hull', '#167D83')}
            emissiveIntensity={getEmissiveIntensity('mid_hull')}
            metalness={0.62}
            roughness={0.32}
          />
        </mesh>
        {/* Structural hull ribs */}
        {[-0.95, -0.35, 0.25, 0.85].map((x, idx) => (
          <mesh key={idx} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.695, 0.022, 12, 36]} />
            <meshStandardMaterial color="#0A253A" metalness={0.75} roughness={0.28} />
          </mesh>
        ))}
      </group>

      {/* 2. FRONT HULL / BOW */}
      <group position={[1.75, 0, 0]} {...bindEvents('front_hull')}>
        <mesh rotation={[0, 0, -Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.38, 0.68, 0.85, 36]} />
          <meshStandardMaterial
            color={getSectionColor('front_hull', '#1B4965')}
            emissive={getSectionColor('front_hull', '#167D83')}
            emissiveIntensity={getEmissiveIntensity('front_hull')}
            metalness={0.65}
            roughness={0.3}
          />
        </mesh>
        {/* Bow dive planes */}
        <mesh position={[0.05, 0, 0.72]} rotation={[0.1, 0, 0]}>
          <boxGeometry args={[0.32, 0.04, 0.45]} />
          <meshStandardMaterial color="#123B56" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0.05, 0, -0.72]} rotation={[-0.1, 0, 0]}>
          <boxGeometry args={[0.32, 0.04, 0.45]} />
          <meshStandardMaterial color="#123B56" metalness={0.7} roughness={0.3} />
        </mesh>
      </group>

      {/* 3. BOW SONAR DOME */}
      <group position={[2.28, 0, 0]} {...bindEvents('sonar_dome')}>
        <mesh scale={[1.15, 0.95, 0.95]} castShadow>
          <sphereGeometry args={[0.38, 32, 24]} />
          <meshStandardMaterial
            color={getSectionColor('sonar_dome', '#167D83')}
            emissive={getSectionColor('sonar_dome', '#54C6C2')}
            emissiveIntensity={getEmissiveIntensity('sonar_dome')}
            metalness={0.5}
            roughness={0.25}
          />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} position={[-0.12, 0, 0]}>
          <torusGeometry args={[0.36, 0.022, 12, 32]} />
          <meshStandardMaterial color="#9BE7E5" emissive="#54C6C2" emissiveIntensity={0.35} />
        </mesh>
      </group>

      {/* 4. VIEWPORT & HATCH SEALS */}
      <group {...bindEvents('viewport_seal')}>
        {/* Forward viewport ring */}
        <mesh position={[1.55, 0.36, 0.45]} rotation={[0.45, 0.35, 0]}>
          <torusGeometry args={[0.14, 0.032, 16, 28]} />
          <meshStandardMaterial
            color={getSectionColor('viewport_seal', '#9BE7E5')}
            emissive={getSectionColor('viewport_seal', '#54C6C2')}
            emissiveIntensity={getEmissiveIntensity('viewport_seal') + 0.25}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[1.55, 0.36, 0.45]} rotation={[0.45, 0.35, 0]}>
          <circleGeometry args={[0.12, 24]} />
          <meshStandardMaterial color="#9BE7E5" emissive="#54C6C2" emissiveIntensity={0.45} />
        </mesh>
        {/* Upper escape hatch seal */}
        <mesh position={[-0.65, 0.68, 0]}>
          <cylinderGeometry args={[0.18, 0.2, 0.09, 24]} />
          <meshStandardMaterial
            color={getSectionColor('viewport_seal', '#54C6C2')}
            emissive={getSectionColor('viewport_seal', '#54C6C2')}
            emissiveIntensity={getEmissiveIntensity('viewport_seal')}
            metalness={0.75}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* 5. BALLAST TANK ARRAY (Port & Starboard Saddle Tanks) */}
      <group {...bindEvents('ballast_tank')}>
        {[0.58, -0.58].map((z, idx) => (
          <mesh key={idx} position={[0.05, -0.32, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <capsuleGeometry args={[0.18, 1.85, 12, 20]} />
            <meshStandardMaterial
              color={getSectionColor('ballast_tank', '#123B56')}
              emissive={getSectionColor('ballast_tank', '#167D83')}
              emissiveIntensity={getEmissiveIntensity('ballast_tank')}
              metalness={0.58}
              roughness={0.38}
            />
          </mesh>
        ))}
      </group>

      {/* 6. SAIL / CONNING TOWER */}
      <group position={[0.35, 0.96, 0]} {...bindEvents('conning_tower')}>
        <mesh scale={[1.45, 1.0, 0.48]} castShadow>
          <cylinderGeometry args={[0.34, 0.42, 0.86, 28]} />
          <meshStandardMaterial
            color={getSectionColor('conning_tower', '#1B4965')}
            emissive={getSectionColor('conning_tower', '#167D83')}
            emissiveIntensity={getEmissiveIntensity('conning_tower')}
            metalness={0.62}
            roughness={0.3}
          />
        </mesh>
        {/* Fairwater planes */}
        <mesh position={[0.08, 0.12, 0]}>
          <boxGeometry args={[0.38, 0.04, 1.15]} />
          <meshStandardMaterial color="#123B56" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Periscope & sensor masts */}
        <mesh position={[0.12, 0.68, 0]}>
          <cylinderGeometry args={[0.028, 0.032, 0.58, 12]} />
          <meshStandardMaterial color="#8496A3" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[-0.12, 0.58, 0]}>
          <cylinderGeometry args={[0.022, 0.025, 0.42, 12]} />
          <meshStandardMaterial color="#8496A3" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Navigation beacon */}
        <mesh position={[0.12, 0.98, 0]}>
          <sphereGeometry args={[0.04, 12, 12]} />
          <meshStandardMaterial color="#9BE7E5" emissive="#54C6C2" emissiveIntensity={0.9} />
        </mesh>
      </group>

      {/* 7. REAR HULL / STERN */}
      <group position={[-1.92, 0, 0]} {...bindEvents('rear_hull')}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.24, 0.68, 1.25, 36]} />
          <meshStandardMaterial
            color={getSectionColor('rear_hull', '#1B4965')}
            emissive={getSectionColor('rear_hull', '#167D83')}
            emissiveIntensity={getEmissiveIntensity('rear_hull')}
            metalness={0.64}
            roughness={0.32}
          />
        </mesh>
        {/* Cruciform stern stabilizers */}
        <mesh position={[-0.25, 0, 0]}>
          <boxGeometry args={[0.42, 1.15, 0.04]} />
          <meshStandardMaterial color="#0E3047" metalness={0.7} roughness={0.32} />
        </mesh>
        <mesh position={[-0.25, 0, 0]}>
          <boxGeometry args={[0.42, 0.04, 1.15]} />
          <meshStandardMaterial color="#0E3047" metalness={0.7} roughness={0.32} />
        </mesh>
      </group>

      {/* 8. PROPULSION & PROPELLER */}
      <group position={[-2.68, 0, 0]} {...bindEvents('propeller')}>
        {/* Shroud ring */}
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.32, 0.03, 14, 32]} />
          <meshStandardMaterial
            color={getSectionColor('propeller', '#167D83')}
            emissive={getSectionColor('propeller', '#54C6C2')}
            emissiveIntensity={getEmissiveIntensity('propeller')}
            metalness={0.8}
            roughness={0.25}
          />
        </mesh>
        {/* Spinning 5-blade propeller */}
        <group ref={propRef}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.07, 0.22, 16]} />
            <meshStandardMaterial color="#8496A3" metalness={0.88} roughness={0.2} />
          </mesh>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} rotation={[(i * Math.PI * 2) / 5, 0.38, 0]}>
              <boxGeometry args={[0.02, 0.56, 0.09]} />
              <meshStandardMaterial
                color={getSectionColor('propeller', '#E7B65C')}
                emissive={getSectionColor('propeller', '#54C6C2')}
                emissiveIntensity={getEmissiveIntensity('propeller')}
                metalness={0.82}
                roughness={0.22}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Floating label for hovered component */}
      {interactive && hovered && sectionMap[hovered] && (
        <Html position={[0, 1.85, 0]} center distanceFactor={8}>
          <div className="px-3 py-1.5 rounded-lg bg-[#071B2C]/90 border border-[#54C6C2]/50 text-xs text-[#F4F8F7] whitespace-nowrap shadow-xl pointer-events-none">
            <span className="font-semibold text-[#9BE7E5]">{sectionMap[hovered].name}</span>
            <span className="ml-2 text-[#8496A3]">({sectionMap[hovered].current_risk_category} Risk)</span>
          </div>
        </Html>
      )}
    </group>
  );
}

function CameraController({ selectedSection }) {
  const { camera } = useThree();
  const targetPos = useMemo(() => {
    const coords = SECTION_CAMERA_TARGETS[selectedSection] || [0, 1.15, 5.1];
    return new THREE.Vector3(...coords);
  }, [selectedSection]);

  useFrame((_, delta) => {
    if (selectedSection) {
      camera.position.lerp(targetPos, Math.min(1, delta * 2.2));
    }
  });
  return null;
}

export default function Submarine3D({
  components = [],
  selectedSection = null,
  onSelectSection = null,
  interactive = true,
  autoRotate = false,
  className = 'w-full h-full',
}) {
  return (
    <div className={`relative ${className}`}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0.4, 1.15, 5.2], fov: 44 }}
        gl={{ antialias: true, alpha: true }}
      >
        <fog attach="fog" args={['#071B2C', 6, 18]} />
        <ambientLight intensity={0.65} color="#9BE7E5" />
        <directionalLight position={[4, 7, 5]} intensity={1.45} color="#F4F8F7" castShadow />
        <pointLight position={[-4, -2, -3]} intensity={0.85} color="#54C6C2" />
        <pointLight position={[3, 1, 2]} intensity={0.65} color="#167D83" />

        <UnderwaterLightRays />
        <Sparkles count={75} scale={[12, 7, 10]} size={2.2} speed={0.28} opacity={0.45} color="#9BE7E5" />

        <SubmarineAssembly
          components={components}
          selectedSection={selectedSection}
          onSelectSection={onSelectSection}
          interactive={interactive}
          autoRotate={autoRotate}
        />

        {interactive && <CameraController selectedSection={selectedSection} />}
        {interactive && (
          <OrbitControls
            enablePan={false}
            enableDamping
            dampingFactor={0.07}
            minDistance={2.8}
            maxDistance={8.5}
          />
        )}
      </Canvas>
    </div>
  );
}
