'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGestureStore } from '@/store/gestureStore';

export function BackgroundGrid() {
  const gridRef = useRef<THREE.LineSegments>(null);
  const gestureState = useGestureStore((state) => state.gestureState);

  const geometry = useMemo(() => {
    const size = 30;
    const divisions = 30;
    const step = size / divisions;
    const halfSize = size / 2;

    const vertices: number[] = [];
    const colors: number[] = [];

    // Create grid lines
    for (let i = 0; i <= divisions; i++) {
      const pos = -halfSize + i * step;

      // Horizontal lines
      vertices.push(-halfSize, pos, 0, halfSize, pos, 0);
      // Vertical lines
      vertices.push(pos, -halfSize, 0, pos, halfSize, 0);

      // Colors (cyan gradient)
      const intensity = 1 - Math.abs(pos) / halfSize;
      for (let j = 0; j < 4; j++) {
        colors.push(0, intensity * 0.8, intensity);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    return geo;
  }, []);

  useFrame((state) => {
    if (!gridRef.current) return;

    const time = state.clock.elapsedTime;

    // Gentle wave effect
    const positions = gridRef.current.geometry.attributes.position.array as Float32Array;
    const originalPositions = geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < positions.length; i += 3) {
      const x = originalPositions[i];
      const y = originalPositions[i + 1];
      const dist = Math.sqrt(x * x + y * y);

      positions[i + 2] = Math.sin(dist * 0.3 - time) * 0.5;
    }

    gridRef.current.geometry.attributes.position.needsUpdate = true;

    // Pulse based on pinch
    const scale = 1 + gestureState.pinchStrength * 0.1;
    gridRef.current.scale.setScalar(scale);
  });

  return (
    <lineSegments ref={gridRef} geometry={geometry} position={[0, 0, -8]}>
      <lineBasicMaterial vertexColors transparent opacity={0.3} />
    </lineSegments>
  );
}
