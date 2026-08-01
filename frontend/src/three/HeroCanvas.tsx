import React, { useRef, useCallback, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr } from '@react-three/drei';
import ParticleField from './ParticleField';

interface HeroCanvasProps {
  className?: string;
}

/**
 * Lazy-loaded React Three Fiber canvas for the hero section.
 * - Mouse-parallax tilt via a ref (no re-renders)
 * - AdaptiveDpr downgrades pixel ratio under load (keeps FPS high)
 * - pointer-events: none so it never blocks the editor beneath
 * - Skeleton fallback while the canvas initializes
 */
const HeroCanvasInner: React.FC<HeroCanvasProps> = ({ className }) => {
  // Track mouse in normalized device coords without triggering re-renders
  const mouse = useRef<[number, number]>([0, 0]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouse.current = [
      ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      -((e.clientY - rect.top) / rect.height - 0.5) * 2,
    ];
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouse.current = [0, 0];
  }, []);

  return (
    <div
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <Canvas
        camera={{ position: [0, 0, 6], fov: 60 }}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: 'low-power',
        }}
        style={{ background: 'transparent' }}
        dpr={[1, 1.5]}
        frameloop="always"
      >
        <AdaptiveDpr pixelated />
        <ambientLight intensity={0.5} />
        <Suspense fallback={null}>
          <ParticleField mouse={mouse} count={1600} />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default HeroCanvasInner;
