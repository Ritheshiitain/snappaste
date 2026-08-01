import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGLTF, OrbitControls, useAnimations } from '@react-three/drei';
import * as THREE from 'three';


import { motion, AnimatePresence } from 'framer-motion';

interface SpidermanCanvasProps {
  isTyping?: boolean;
  textLength?: number;
}

export const SpidermanCanvas: React.FC<SpidermanCanvasProps> = ({ isTyping = false, textLength = 0 }) => {
  return (
    <div className="absolute -top-[230px] left-1/2 -translate-x-1/2 w-full max-w-[800px] h-[300px] z-30 select-none pointer-events-none flex flex-col items-center">
      <div className="w-full h-full relative">
        <Canvas
          camera={{ position: [0, 0.4, 3.2], fov: 38 }}
          gl={{ antialias: true, alpha: true }}
          style={{ width: '100%', height: '100%', background: 'transparent', pointerEvents: 'none' }}
          className="pointer-events-none"
        >
          <ambientLight intensity={1.8} />
          <directionalLight position={[5, 10, 5]} intensity={1.5} />
          <directionalLight position={[-5, 5, -5]} intensity={0.8} />
          <pointLight position={[0, -2, 2]} intensity={0.5} />
          <Suspense fallback={null}>
            <Model />
          </Suspense>
          <OrbitControls 
            enableZoom={false} 
            enablePan={false}
            enableRotate={false}
          />
        </Canvas>

        {/* Comic Thought Bubble near Spider-Man's head */}
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, scale: 0.7, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="absolute top-4 right-[12%] pointer-events-none flex flex-col items-start z-40"
          >
            {/* Main Cloud Thought Box */}
            <div className="relative bg-slate-900/90 backdrop-blur-md text-white border-2 border-emerald-400/80 px-4 py-2.5 rounded-2xl shadow-[0_0_20px_rgba(52,211,153,0.3)] flex items-center gap-2 max-w-[220px]">
              {isTyping ? (
                <>
                  <div className="flex gap-1 items-center">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-xs font-semibold tracking-wide text-emerald-300 font-mono">
                    Spider-Sense typing... 🕸️
                  </span>
                </>
              ) : textLength > 0 ? (
                <span className="text-xs font-medium text-slate-200 font-mono">
                  {textLength} chars webbed up! 🕷️
                </span>
              ) : (
                <span className="text-xs font-medium text-slate-300 font-mono">
                  Webbing ready... 💤
                </span>
              )}
            </div>

            {/* Little trailing thought circles pointing down to Spider-Man */}
            <div className="flex flex-col items-start ml-6 -mt-1 gap-1">
              <div className="w-3.5 h-3.5 rounded-full bg-slate-900 border-2 border-emerald-400/80 shadow-md" />
              <div className="w-2 h-2 rounded-full bg-slate-900 border-2 border-emerald-400/80 shadow-md ml-[-2px]" />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

function Model() {
  const { scene, animations } = useGLTF('/spiderman.glb');
  const groupRef = useRef<THREE.Group>(null);
  const wrapperRef = useRef<THREE.Group>(null);
  const { actions } = useAnimations(animations, groupRef);

  useEffect(() => {
    if (scene && wrapperRef.current) {
      const box = new THREE.Box3().setFromObject(scene);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      
      const maxDim = Math.max(size.x, size.y, size.z);
      const targetSize = 2.35; // Reduced scale to fit border perfectly
      const scaleFactor = targetSize / maxDim;

      // Apply transformations to the wrapperRef group (not scene directly)
      wrapperRef.current.scale.setScalar(scaleFactor);
      
      // Center the model's bounding box and offset vertically to sit slightly lower
      wrapperRef.current.position.set(
        -center.x * scaleFactor, 
        -center.y * scaleFactor - 0.15, 
        -center.z * scaleFactor
      );
    }
  }, [scene]);

  useEffect(() => {
    if (actions && actions['Spidey']) {
      const action = actions['Spidey'];
      action.play();
      action.paused = true;
      const duration = action.getClip().duration;
      action.time = duration > 0 ? duration : 0;
    }
  }, [actions]);

  return (
    <group ref={groupRef}>
      {/* Face (right side) rotated forward into screen; legs (left side) pushed backward */}
      <group ref={wrapperRef} rotation={[0.15, -0.22, -0.05]}>
        <primitive object={scene} />
      </group>
    </group>
  );
}
