import { GestureState, TransformState } from './types';
import { CONTROLS } from '../constants';

// Map gesture state to 3D transform updates
export function mapGestureToTransform(
  gestureState: GestureState,
  currentTransform: TransformState
): Partial<TransformState> {
  const updates: Partial<TransformState> = {};

  // Only apply transformations when in control mode
  if (!gestureState.controlMode) {
    return updates;
  }

  // Rotation based on hand movement
  if (gestureState.gesture === 'open_palm' || gestureState.gesture === 'none') {
    const deltaX = gestureState.handDelta.x;
    const deltaY = gestureState.handDelta.y;

    if (deltaX !== 0 || deltaY !== 0) {
      updates.rotation = {
        x: currentTransform.rotation.x - deltaY * CONTROLS.ROTATION_SENSITIVITY,
        y: currentTransform.rotation.y + deltaX * CONTROLS.ROTATION_SENSITIVITY,
        z: currentTransform.rotation.z,
      };
    }
  }

  // Scale based on pinch
  if (gestureState.isPinching) {
    // Map pinch strength to scale
    // When pinching more (strength closer to 1), scale down
    // When releasing pinch (strength closer to 0), scale up
    const targetScale = 1 + (1 - gestureState.pinchStrength) * CONTROLS.SCALE_SENSITIVITY;
    const clampedScale = Math.max(
      CONTROLS.SCALE_MIN,
      Math.min(CONTROLS.SCALE_MAX, targetScale)
    );

    updates.scale = clampedScale;
  }

  return updates;
}

// Apply transform updates with optional animation/smoothing
export function applyTransformUpdates(
  current: TransformState,
  updates: Partial<TransformState>,
  smoothFactor: number = 0.3
): TransformState {
  const result = { ...current };

  if (updates.rotation) {
    result.rotation = {
      x: lerp(current.rotation.x, updates.rotation.x, smoothFactor),
      y: lerp(current.rotation.y, updates.rotation.y, smoothFactor),
      z: lerp(current.rotation.z, updates.rotation.z, smoothFactor),
    };
  }

  if (updates.scale !== undefined) {
    result.scale = lerp(current.scale, updates.scale, smoothFactor);
  }

  if (updates.position) {
    result.position = {
      x: lerp(current.position.x, updates.position.x, smoothFactor),
      y: lerp(current.position.y, updates.position.y, smoothFactor),
      z: lerp(current.position.z, updates.position.z, smoothFactor),
    };
  }

  return result;
}

// Linear interpolation helper
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// Reset transform to default values
export function getDefaultTransform(): TransformState {
  return {
    rotation: { x: 0, y: 0, z: 0 },
    scale: 1,
    position: { x: 0, y: 0, z: 0 },
  };
}
