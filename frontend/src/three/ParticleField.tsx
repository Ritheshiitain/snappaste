import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleFieldProps {
  count?: number;
  /** Mouse offset in normalized device coords [-1, 1] */
  mouse: React.MutableRefObject<[number, number]>;
}

/**
 * Procedural floating particle field.
 * Uses Points + BufferGeometry — zero external assets, very lightweight.
 * Rotates slowly and tilts slightly with mouse parallax via the mouse ref.
 */
const ParticleField: React.FC<ParticleFieldProps> = ({ count = 1800, mouse }) => {
  const pointsRef = useRef<THREE.Points>(null);

  // Generate random particle positions once
  const { positions, sizes } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 14;      // x
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;      // y
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;       // z
      sizes[i] = Math.random() * 2.5 + 0.5;
    }
    return { positions, sizes };
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.elapsedTime;
    // Slow ambient rotation
    pointsRef.current.rotation.y = t * 0.04;
    pointsRef.current.rotation.x = t * 0.015;
    // Mouse parallax tilt (gentle)
    pointsRef.current.rotation.y += mouse.current[0] * 0.08;
    pointsRef.current.rotation.x += mouse.current[1] * 0.05;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-size"
          args={[sizes, 1]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color="#22C55E"
        sizeAttenuation
        transparent
        opacity={0.65}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export default ParticleField;
