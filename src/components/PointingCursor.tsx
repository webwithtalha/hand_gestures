'use client';

import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Mesh, Vector3 } from 'three';
import { Point2D } from '@/lib/gestures/types';
import { CONTROLS } from '@/lib/constants';

interface PointingCursorProps {
  position: Point2D;
}

export function PointingCursor({ position }: PointingCursorProps) {
  const meshRef = useRef<Mesh>(null);
  const { camera, size } = useThree();

  useFrame(() => {
    if (!meshRef.current) return;

    // Convert normalized screen position to 3D world position
    // position.x and position.y are 0-1 normalized coordinates
    const x = (position.x - 0.5) * 2; // Convert to -1 to 1
    const y = -(position.y - 0.5) * 2; // Convert to -1 to 1 (inverted for screen coords)

    // Create a point in front of the camera
    const vector = new Vector3(x, y, 0.5);
    vector.unproject(camera);

    const dir = vector.sub(camera.position).normalize();
    const distance = CONTROLS.CURSOR_DEPTH;
    const pos = camera.position.clone().add(dir.multiplyScalar(distance));

    meshRef.current.position.copy(pos);
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.1, 16, 16]} />
      <meshStandardMaterial
        color="#ff6b6b"
        emissive="#ff6b6b"
        emissiveIntensity={0.5}
        transparent
        opacity={0.8}
      />
    </mesh>
  );
}
