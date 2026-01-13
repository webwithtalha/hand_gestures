'use client';

import { useHandTracking } from '@/hooks/useHandTracking';
import { useGestures } from '@/hooks/useGestures';
import { useGestureControls } from '@/hooks/useGestureControls';

export function HandTracker() {
  // Initialize hand tracking (webcam + MediaPipe)
  useHandTracking();

  // Process landmarks into gesture state
  useGestures();

  // Apply gesture state to 3D controls
  useGestureControls();

  // This component doesn't render anything visible
  // The video element is created programmatically in useHandTracking
  return null;
}
