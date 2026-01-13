'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';
import { useGestureStore } from '@/store/gestureStore';

interface InteractiveCubeProps {
  isSelected?: boolean;
  onSelect?: () => void;
}

export function InteractiveCube({ isSelected = false, onSelect }: InteractiveCubeProps) {
  const meshRef = useRef<Mesh>(null);
  const transform = useGestureStore((state) => state.transform);
  const gestureState = useGestureStore((state) => state.gestureState);

  useFrame(() => {
    if (!meshRef.current) return;

    // Apply rotation from gesture controls
    meshRef.current.rotation.x = transform.rotation.x;
    meshRef.current.rotation.y = transform.rotation.y;
    meshRef.current.rotation.z = transform.rotation.z;

    // Apply scale
    const scale = transform.scale;
    meshRef.current.scale.set(scale, scale, scale);
  });

  // Determine color based on state
  const getColor = () => {
    if (isSelected) return '#ff6b6b';
    if (gestureState.controlMode) return '#4ecdc4';
    if (gestureState.isPinching) return '#ffe66d';
    return '#95e1d3';
  };

  return (
    <mesh
      ref={meshRef}
      onClick={onSelect}
      position={[transform.position.x, transform.position.y, transform.position.z]}
    >
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial
        color={getColor()}
        roughness={0.3}
        metalness={0.2}
      />
    </mesh>
  );
}
