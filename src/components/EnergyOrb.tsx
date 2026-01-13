'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGestureStore } from '@/store/gestureStore';

export function EnergyOrb() {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const ringsRef = useRef<THREE.Group>(null);
  const gestureState = useGestureStore((state) => state.gestureState);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const pinch = gestureState.pinchStrength;
    const controlMode = gestureState.controlMode;

    if (coreRef.current) {
      // Core pulsing and scaling
      const baseScale = 0.5 + pinch * 0.8;
      const pulse = Math.sin(time * 3) * 0.1 * (1 + pinch);
      const scale = baseScale + pulse;
      coreRef.current.scale.setScalar(scale);

      // Color shift based on state
      const material = coreRef.current.material as THREE.MeshStandardMaterial;
      if (controlMode) {
        material.emissiveIntensity = 1 + pinch * 2;
        material.color.setHSL((time * 0.1 + pinch * 0.3) % 1, 0.8, 0.5);
        material.emissive.setHSL((time * 0.1 + pinch * 0.3) % 1, 1, 0.5);
      } else {
        material.emissiveIntensity = 0.5 + Math.sin(time) * 0.2;
        material.color.setHSL(0.55, 0.8, 0.5);
        material.emissive.setHSL(0.55, 1, 0.3);
      }
    }

    if (glowRef.current) {
      // Glow expansion with pinch
      const glowScale = 1 + pinch * 1.5 + Math.sin(time * 2) * 0.2;
      glowRef.current.scale.setScalar(glowScale);

      const material = glowRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.15 + pinch * 0.2;
    }

    if (ringsRef.current) {
      // Rotating rings
      ringsRef.current.rotation.x = time * 0.5;
      ringsRef.current.rotation.y = time * 0.3;
      ringsRef.current.rotation.z = time * 0.2;

      // Scale rings with control mode
      const ringScale = controlMode ? 1 + pinch * 0.5 : 1;
      ringsRef.current.scale.setScalar(ringScale);
    }

    if (groupRef.current) {
      // Float toward hand position when in control mode
      if (controlMode) {
        const targetX = (gestureState.handPosition.x - 0.5) * 3;
        const targetY = -(gestureState.handPosition.y - 0.5) * 3;
        groupRef.current.position.x += (targetX - groupRef.current.position.x) * 0.05;
        groupRef.current.position.y += (targetY - groupRef.current.position.y) * 0.05;
      } else {
        // Return to center
        groupRef.current.position.x *= 0.95;
        groupRef.current.position.y *= 0.95;
      }

      // Gentle floating
      groupRef.current.position.y += Math.sin(time * 0.8) * 0.003;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Core sphere */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[1, 4]} />
        <meshStandardMaterial
          color="#00ffff"
          emissive="#00ffff"
          emissiveIntensity={1}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Outer glow */}
      <mesh ref={glowRef} scale={1.5}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color="#00ffff"
          transparent
          opacity={0.15}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Energy rings */}
      <group ref={ringsRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.2, 0.02, 16, 100]} />
          <meshBasicMaterial color="#ff00ff" transparent opacity={0.6} />
        </mesh>
        <mesh rotation={[Math.PI / 3, Math.PI / 4, 0]}>
          <torusGeometry args={[1.4, 0.015, 16, 100]} />
          <meshBasicMaterial color="#ffff00" transparent opacity={0.5} />
        </mesh>
        <mesh rotation={[Math.PI / 4, Math.PI / 2, Math.PI / 6]}>
          <torusGeometry args={[1.6, 0.01, 16, 100]} />
          <meshBasicMaterial color="#00ff88" transparent opacity={0.4} />
        </mesh>
      </group>
    </group>
  );
}
