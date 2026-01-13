'use client';

import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGestureStore } from '@/store/gestureStore';

const TRAIL_COUNT = 20;

export function FloatingOrbs() {
  const mainOrbRef = useRef<THREE.Mesh>(null);
  const trailRefs = useRef<THREE.Mesh[]>([]);
  const trailPositions = useRef<THREE.Vector3[]>(
    Array(TRAIL_COUNT).fill(null).map(() => new THREE.Vector3(0, 0, 0))
  );

  const gestureState = useGestureStore((state) => state.gestureState);
  const { viewport } = useThree();

  useFrame((state) => {
    const time = state.clock.elapsedTime;

    // Convert hand position to 3D coordinates
    // Use viewport dimensions for responsive positioning
    // This ensures the orb stays within visible area on any screen size
    const visibleWidth = viewport.width * 0.8; // Use 80% of visible width
    const visibleHeight = viewport.height * 0.8; // Use 80% of visible height

    const targetX = (gestureState.handPosition.x - 0.5) * visibleWidth;
    const targetY = -(gestureState.handPosition.y - 0.5) * visibleHeight;

    if (mainOrbRef.current) {
      const orb = mainOrbRef.current;

      if (gestureState.controlMode) {
        // Smoothly follow hand
        orb.position.x += (targetX - orb.position.x) * 0.15;
        orb.position.y += (targetY - orb.position.y) * 0.15;
      } else {
        // Gentle floating when not controlled
        orb.position.x += (0 - orb.position.x) * 0.02;
        orb.position.y += (Math.sin(time * 0.5) * 0.5 - orb.position.y) * 0.02;
      }

      // Scale based on pinch
      const scale = 0.8 + gestureState.pinchStrength * 0.8;
      orb.scale.setScalar(scale);

      // Color based on state
      const material = orb.material as THREE.MeshStandardMaterial;
      if (gestureState.controlMode) {
        const hue = (time * 0.1 + gestureState.pinchStrength * 0.3) % 1;
        material.color.setHSL(hue, 0.8, 0.5);
        material.emissive.setHSL(hue, 1, 0.3);
        material.emissiveIntensity = 1 + gestureState.pinchStrength;
      } else {
        material.color.setHSL(0.55, 0.6, 0.5);
        material.emissive.setHSL(0.55, 0.8, 0.2);
        material.emissiveIntensity = 0.5;
      }

      // Update trail positions
      trailPositions.current.unshift(orb.position.clone());
      trailPositions.current.pop();

      // Update trail orbs
      trailRefs.current.forEach((trail, i) => {
        if (trail) {
          const pos = trailPositions.current[i];
          trail.position.copy(pos);

          // Scale and opacity decrease along trail
          const t = i / TRAIL_COUNT;
          trail.scale.setScalar((1 - t) * 0.6 * scale);

          const trailMat = trail.material as THREE.MeshStandardMaterial;
          trailMat.opacity = (1 - t) * 0.6;

          // Color shifts along trail
          if (gestureState.controlMode) {
            const hue = (time * 0.1 + t * 0.3) % 1;
            trailMat.color.setHSL(hue, 0.8, 0.5);
            trailMat.emissive.setHSL(hue, 1, 0.3);
          }
        }
      });
    }
  });

  return (
    <group>
      {/* Main orb */}
      <mesh ref={mainOrbRef} position={[0, 0, 0]}>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial
          color="#00ffff"
          emissive="#00ffff"
          emissiveIntensity={1}
          roughness={0.2}
          metalness={0.5}
        />
      </mesh>

      {/* Trail orbs */}
      {Array(TRAIL_COUNT).fill(null).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) trailRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.5, 16, 16]} />
          <meshStandardMaterial
            color="#00ffff"
            emissive="#00ffff"
            emissiveIntensity={0.5}
            transparent
            opacity={0.5}
            roughness={0.3}
            metalness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}
