'use client';

import { useEffect, useRef } from 'react';
import { useGestureStore } from '@/store/gestureStore';
import { mapGestureToTransform, applyTransformUpdates } from '@/lib/gestures/mapper';

export function useGestureControls() {
  const gestureState = useGestureStore((state) => state.gestureState);
  const setTransform = useGestureStore((state) => state.setTransform);

  // Ref to track if we're actively controlling
  const isControlling = useRef(false);

  useEffect(() => {
    // Skip if not in control mode and not currently controlling
    if (!gestureState.controlMode && !isControlling.current) {
      return;
    }

    isControlling.current = gestureState.controlMode;

    // Get current transform directly from store (not as a dependency)
    const currentTransform = useGestureStore.getState().transform;

    // Map gesture to transform updates
    const updates = mapGestureToTransform(gestureState, currentTransform);

    // Apply updates if any
    if (Object.keys(updates).length > 0) {
      const newTransform = applyTransformUpdates(currentTransform, updates);
      setTransform(newTransform);
    }
  }, [gestureState, setTransform]);

  // Handle swipe gestures for scene navigation
  useEffect(() => {
    if (gestureState.swipeDirection) {
      console.log(`Swipe ${gestureState.swipeDirection} detected`);
      // Future: implement scene/model switching
    }
  }, [gestureState.swipeDirection]);
}
