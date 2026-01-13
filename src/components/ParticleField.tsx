'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGestureStore } from '@/store/gestureStore';

const PARTICLE_COUNT = 3000;

export function ParticleField() {
  const pointsRef = useRef<THREE.Points>(null);
  const gestureState = useGestureStore((state) => state.gestureState);

  const { positions, colors, sizes, velocities } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const velocities = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Spherical distribution
      const radius = 3 + Math.random() * 5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      // Gradient colors (cyan to magenta to gold)
      const t = Math.random();
      if (t < 0.33) {
        colors[i * 3] = 0.2 + Math.random() * 0.3;
        colors[i * 3 + 1] = 0.8 + Math.random() * 0.2;
        colors[i * 3 + 2] = 1;
      } else if (t < 0.66) {
        colors[i * 3] = 0.8 + Math.random() * 0.2;
        colors[i * 3 + 1] = 0.2 + Math.random() * 0.2;
        colors[i * 3 + 2] = 0.8 + Math.random() * 0.2;
      } else {
        colors[i * 3] = 1;
        colors[i * 3 + 1] = 0.7 + Math.random() * 0.3;
        colors[i * 3 + 2] = 0.2 + Math.random() * 0.2;
      }

      sizes[i] = 0.02 + Math.random() * 0.06;

      // Initial velocities for orbit
      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
    }

    return { positions, colors, sizes, velocities };
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;

    const positionAttr = pointsRef.current.geometry.attributes.position;
    const posArray = positionAttr.array as Float32Array;
    const colorAttr = pointsRef.current.geometry.attributes.color;
    const colorArray = colorAttr.array as Float32Array;
    const sizeAttr = pointsRef.current.geometry.attributes.size;
    const sizeArray = sizeAttr.array as Float32Array;

    const time = state.clock.elapsedTime;

    // Hand influence
    const handX = (gestureState.handPosition.x - 0.5) * 10;
    const handY = -(gestureState.handPosition.y - 0.5) * 10;
    const controlMode = gestureState.controlMode;
    const pinchStrength = gestureState.pinchStrength;
    const isPointing = gestureState.isPointing;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      let x = posArray[i3];
      let y = posArray[i3 + 1];
      let z = posArray[i3 + 2];

      // Base orbit rotation
      const orbitSpeed = 0.1 + (i % 10) * 0.01;
      const angle = orbitSpeed * delta;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      const newX = x * cosA - z * sinA;
      const newZ = x * sinA + z * cosA;
      x = newX;
      z = newZ;

      if (controlMode) {
        // Attract particles toward hand position
        const dx = handX - x;
        const dy = handY - y;
        const dist = Math.sqrt(dx * dx + dy * dy + z * z);

        const attractStrength = pinchStrength * 0.5 + 0.05;

        if (dist > 0.5) {
          x += (dx / dist) * attractStrength * delta * 30;
          y += (dy / dist) * attractStrength * delta * 30;
        }

        // Pinch creates implosion/explosion effect
        if (pinchStrength > 0.5) {
          const implodeStrength = (pinchStrength - 0.5) * 2;
          x *= 1 - implodeStrength * delta * 2;
          y *= 1 - implodeStrength * delta * 2;
          z *= 1 - implodeStrength * delta * 2;
        }
      }

      // Pointing creates a vortex
      if (isPointing && gestureState.pointingPosition) {
        const px = (gestureState.pointingPosition.x - 0.5) * 10;
        const py = -(gestureState.pointingPosition.y - 0.5) * 10;
        const dx = px - x;
        const dy = py - y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 4 && dist > 0.1) {
          // Spiral motion
          const vortexStrength = (4 - dist) / 4;
          const perpX = -dy / dist;
          const perpY = dx / dist;
          x += perpX * vortexStrength * delta * 5;
          y += perpY * vortexStrength * delta * 5;
        }
      }

      // Gentle floating motion
      y += Math.sin(time * 0.5 + i * 0.1) * 0.002;

      // Keep particles within bounds
      const maxDist = 8;
      const currentDist = Math.sqrt(x * x + y * y + z * z);
      if (currentDist > maxDist) {
        const scale = maxDist / currentDist;
        x *= scale;
        y *= scale;
        z *= scale;
      }

      posArray[i3] = x;
      posArray[i3 + 1] = y;
      posArray[i3 + 2] = z;

      // Dynamic colors based on state
      if (controlMode) {
        const intensity = 0.5 + pinchStrength * 0.5;
        colorArray[i3] = Math.min(1, colorArray[i3] * 0.99 + 0.01 * intensity);
        colorArray[i3 + 1] = Math.min(1, colorArray[i3 + 1] * 0.99 + 0.01 * (1 - pinchStrength));
        colorArray[i3 + 2] = Math.min(1, colorArray[i3 + 2] * 0.99 + 0.01);
      }

      // Pulsing size
      sizeArray[i] = sizes[i] * (1 + Math.sin(time * 2 + i) * 0.3 + pinchStrength * 0.5);
    }

    positionAttr.needsUpdate = true;
    colorAttr.needsUpdate = true;
    sizeAttr.needsUpdate = true;

    // Rotate entire field slowly
    pointsRef.current.rotation.y += delta * 0.05;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={PARTICLE_COUNT}
          array={colors}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={PARTICLE_COUNT}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
