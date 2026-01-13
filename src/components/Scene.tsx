'use client';

import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { Suspense } from 'react';
import { FloatingOrbs } from './FloatingOrbs';
import { BackgroundGrid } from './BackgroundGrid';
import { useGestureStore } from '@/store/gestureStore';

function SceneContent() {
  const gestureState = useGestureStore((state) => state.gestureState);
  const pinch = gestureState.pinchStrength;

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#ffffff" />
      <pointLight position={[-10, -10, 5]} intensity={0.5} color="#00ffff" />
      <pointLight position={[0, 10, -5]} intensity={0.5} color="#ff00ff" />

      {/* Background grid */}
      <BackgroundGrid />

      {/* Main controllable orbs */}
      <FloatingOrbs />

      {/* Bloom effect */}
      <EffectComposer>
        <Bloom
          intensity={0.8 + pinch * 1.5}
          luminanceThreshold={0.1}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
      </EffectComposer>
    </>
  );
}

export function Scene() {
  return (
    <div className="absolute inset-0">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 50 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#050510']} />
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  );
}
