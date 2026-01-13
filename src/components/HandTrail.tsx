'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGestureStore } from '@/store/gestureStore';

const TRAIL_LENGTH = 50;

export function HandTrail() {
  const lineRef = useRef<THREE.Line>(null);
  const gestureState = useGestureStore((state) => state.gestureState);
  const trailPositions = useRef<THREE.Vector3[]>([]);

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(TRAIL_LENGTH * 3);
    const colors = new Float32Array(TRAIL_LENGTH * 3);

    for (let i = 0; i < TRAIL_LENGTH; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;

      const t = i / TRAIL_LENGTH;
      // Gradient from cyan to magenta
      colors[i * 3] = 0.5 + t * 0.5;
      colors[i * 3 + 1] = 1 - t * 0.7;
      colors[i * 3 + 2] = 1;
    }

    return { positions, colors };
  }, []);

  useFrame(() => {
    if (!lineRef.current) return;

    const controlMode = gestureState.controlMode;
    const handX = (gestureState.handPosition.x - 0.5) * 8;
    const handY = -(gestureState.handPosition.y - 0.5) * 8;
    const pinch = gestureState.pinchStrength;

    // Add new position to trail
    if (controlMode) {
      const newPos = new THREE.Vector3(handX, handY, 0);
      trailPositions.current.unshift(newPos);
      if (trailPositions.current.length > TRAIL_LENGTH) {
        trailPositions.current.pop();
      }
    } else {
      // Fade out trail when not in control mode
      if (trailPositions.current.length > 0) {
        trailPositions.current.pop();
      }
    }

    // Update geometry
    const posAttr = lineRef.current.geometry.attributes.position;
    const posArray = posAttr.array as Float32Array;
    const colorAttr = lineRef.current.geometry.attributes.color;
    const colorArray = colorAttr.array as Float32Array;

    for (let i = 0; i < TRAIL_LENGTH; i++) {
      if (i < trailPositions.current.length) {
        const pos = trailPositions.current[i];
        posArray[i * 3] = pos.x;
        posArray[i * 3 + 1] = pos.y;
        posArray[i * 3 + 2] = pos.z;

        // Update colors based on pinch
        const t = i / TRAIL_LENGTH;
        const hue = (0.5 + pinch * 0.3 + t * 0.2) % 1;
        const color = new THREE.Color().setHSL(hue, 1, 0.5 + (1 - t) * 0.3);
        colorArray[i * 3] = color.r;
        colorArray[i * 3 + 1] = color.g;
        colorArray[i * 3 + 2] = color.b;
      } else {
        posArray[i * 3] = posArray[Math.max(0, (i - 1) * 3)] || 0;
        posArray[i * 3 + 1] = posArray[Math.max(0, (i - 1) * 3 + 1)] || 0;
        posArray[i * 3 + 2] = 0;
      }
    }

    posAttr.needsUpdate = true;
    colorAttr.needsUpdate = true;

    // Update material opacity based on trail length
    const material = lineRef.current.material as THREE.LineBasicMaterial;
    material.opacity = trailPositions.current.length / TRAIL_LENGTH;
  });

  return (
    <line ref={lineRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={TRAIL_LENGTH}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={TRAIL_LENGTH}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={0.8}
        linewidth={2}
        blending={THREE.AdditiveBlending}
      />
    </line>
  );
}
