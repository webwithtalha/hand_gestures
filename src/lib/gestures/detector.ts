import { HandLandmarks, Point2D, Point3D, GestureType } from './types';
import { LANDMARKS, FINGERTIPS, MCPS, THRESHOLDS } from '../constants';

// Calculate Euclidean distance between two 3D points
export function distance3D(a: Point3D, b: Point3D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

// Calculate 2D distance (ignoring z)
export function distance2D(a: Point3D | Point2D, b: Point3D | Point2D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

// Get palm center (average of MCP joints)
export function getPalmCenter(landmarks: HandLandmarks): Point3D {
  const mcpPoints = MCPS.map((i) => landmarks[i]);
  return {
    x: mcpPoints.reduce((sum, p) => sum + p.x, 0) / mcpPoints.length,
    y: mcpPoints.reduce((sum, p) => sum + p.y, 0) / mcpPoints.length,
    z: mcpPoints.reduce((sum, p) => sum + p.z, 0) / mcpPoints.length,
  };
}

// Detect pinch gesture (thumb tip close to index tip)
export function detectPinch(
  landmarks: HandLandmarks,
  isPinching: boolean
): { isPinching: boolean; strength: number } {
  const thumbTip = landmarks[LANDMARKS.THUMB_TIP];
  const indexTip = landmarks[LANDMARKS.INDEX_TIP];

  const dist = distance3D(thumbTip, indexTip);

  // Use hysteresis thresholds to prevent flickering
  const threshold = isPinching ? THRESHOLDS.PINCH_END : THRESHOLDS.PINCH_START;
  const newIsPinching = dist < threshold;

  // Calculate pinch strength (0 = not pinching, 1 = fully pinched)
  // Normalize based on the pinch thresholds
  const maxDist = THRESHOLDS.PINCH_END * 2;
  const strength = Math.max(0, Math.min(1, 1 - dist / maxDist));

  return {
    isPinching: newIsPinching,
    strength,
  };
}

// Detect open palm (all fingers extended)
export function detectOpenPalm(landmarks: HandLandmarks): boolean {
  const wrist = landmarks[LANDMARKS.WRIST];

  // Check each fingertip is far enough from wrist
  const fingerDistances = FINGERTIPS.map((tipIndex) => {
    return distance3D(landmarks[tipIndex], wrist);
  });

  // All fingers should be extended (far from wrist)
  const allExtended = fingerDistances.every((dist) => dist > THRESHOLDS.PALM_OPEN_MIN);

  return allExtended;
}

// Detect fist (all fingers curled)
export function detectFist(landmarks: HandLandmarks): boolean {
  const palmCenter = getPalmCenter(landmarks);

  // Check each fingertip (except thumb) is close to palm center
  const nonThumbTips = FINGERTIPS.slice(1); // Exclude thumb
  const fingerDistances = nonThumbTips.map((tipIndex) => {
    return distance3D(landmarks[tipIndex], palmCenter);
  });

  // All fingers should be curled (close to palm)
  const allCurled = fingerDistances.every((dist) => dist < THRESHOLDS.FIST_MAX);

  return allCurled;
}

// Detect pointing gesture (index extended, others curled)
export function detectPointing(landmarks: HandLandmarks): boolean {
  const wrist = landmarks[LANDMARKS.WRIST];
  const palmCenter = getPalmCenter(landmarks);

  // Index finger should be extended (far from wrist)
  const indexDist = distance3D(landmarks[LANDMARKS.INDEX_TIP], wrist);
  const indexExtended = indexDist > THRESHOLDS.POINTING_INDEX_MIN;

  // Other fingers (middle, ring, pinky) should be curled
  const otherTips = [LANDMARKS.MIDDLE_TIP, LANDMARKS.RING_TIP, LANDMARKS.PINKY_TIP];
  const othersCurled = otherTips.every((tipIndex) => {
    const dist = distance3D(landmarks[tipIndex], palmCenter);
    return dist < THRESHOLDS.POINTING_OTHERS_MAX;
  });

  return indexExtended && othersCurled;
}

// Detect swipe gesture based on velocity
export function detectSwipe(velocity: Point2D): 'left' | 'right' | null {
  if (Math.abs(velocity.x) < THRESHOLDS.SWIPE_VELOCITY_MIN) {
    return null;
  }

  // X velocity should be significantly larger than Y velocity
  if (Math.abs(velocity.x) < Math.abs(velocity.y) * 1.5) {
    return null;
  }

  return velocity.x > 0 ? 'right' : 'left';
}

// Get the primary gesture from landmarks
export function detectGesture(
  landmarks: HandLandmarks,
  currentState: { isPinching: boolean; isPointing: boolean }
): GestureType {
  // Check gestures in priority order

  // 1. Pinch (highest priority when actively pinching)
  const pinchResult = detectPinch(landmarks, currentState.isPinching);
  if (pinchResult.isPinching) {
    return 'pinch';
  }

  // 2. Pointing
  if (detectPointing(landmarks)) {
    return 'pointing';
  }

  // 3. Open palm
  if (detectOpenPalm(landmarks)) {
    return 'open_palm';
  }

  // 4. Fist
  if (detectFist(landmarks)) {
    return 'fist';
  }

  return 'none';
}

// Get hand position (using wrist as reference)
export function getHandPosition(landmarks: HandLandmarks): Point2D {
  const wrist = landmarks[LANDMARKS.WRIST];
  return {
    x: wrist.x,
    y: wrist.y,
  };
}

// Get index fingertip position for pointing
export function getPointingPosition(landmarks: HandLandmarks): Point2D {
  const indexTip = landmarks[LANDMARKS.INDEX_TIP];
  return {
    x: indexTip.x,
    y: indexTip.y,
  };
}
