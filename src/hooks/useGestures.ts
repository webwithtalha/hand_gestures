'use client';

import { useEffect, useRef } from 'react';
import { useGestureStore } from '@/store/gestureStore';
import {
  detectPinch,
  detectGesture,
  getHandPosition,
  getPointingPosition,
  detectSwipe,
} from '@/lib/gestures/detector';
import {
  LandmarksSmoother,
  Point2DSmoother,
  StateHysteresis,
  VelocityTracker,
  applyDeadzone2D,
} from '@/lib/gestures/smoother';
import { GestureState, GestureType, DEFAULT_GESTURE_STATE } from '@/lib/gestures/types';
import { SMOOTHING } from '@/lib/constants';

export function useGestures() {
  const landmarks = useGestureStore((state) => state.landmarks);
  const setGestureState = useGestureStore((state) => state.setGestureState);

  // Smoothers and state machines (persisted across renders)
  const landmarksSmoother = useRef(new LandmarksSmoother());
  const positionSmoother = useRef(new Point2DSmoother(SMOOTHING.GESTURE_ALPHA));
  const gestureHysteresis = useRef(new StateHysteresis<GestureType>('none'));
  const controlModeHysteresis = useRef(new StateHysteresis<boolean>(false));
  const velocityTracker = useRef(new VelocityTracker());

  // Previous state for delta calculation
  const prevPosition = useRef({ x: 0.5, y: 0.5 });
  const prevPinching = useRef(false);

  useEffect(() => {
    if (!landmarks || landmarks.length !== 21) {
      // No hand detected - reset to default state
      setGestureState({
        ...DEFAULT_GESTURE_STATE,
        // Keep control mode state (don't reset on momentary hand loss)
      });
      return;
    }

    // Smooth the landmarks
    const smoothedLandmarks = landmarksSmoother.current.update(landmarks);

    // Get hand position
    const rawPosition = getHandPosition(smoothedLandmarks);
    const smoothedPosition = positionSmoother.current.update(rawPosition);

    // Calculate delta movement
    const rawDelta = {
      x: smoothedPosition.x - prevPosition.current.x,
      y: smoothedPosition.y - prevPosition.current.y,
    };
    const delta = applyDeadzone2D(rawDelta);
    prevPosition.current = smoothedPosition;

    // Track velocity for swipe detection
    velocityTracker.current.update(smoothedPosition);
    const velocity = velocityTracker.current.getAverageVelocity();

    // Detect pinch
    const pinchResult = detectPinch(smoothedLandmarks, prevPinching.current);
    prevPinching.current = pinchResult.isPinching;

    // Detect primary gesture
    const rawGesture = detectGesture(smoothedLandmarks, {
      isPinching: pinchResult.isPinching,
      isPointing: false, // Will be determined by gesture
    });

    // Apply hysteresis to gesture
    const stableGesture = gestureHysteresis.current.update(rawGesture);

    // Detect swipe
    const swipeDirection = detectSwipe(velocity);

    // Determine control mode based on open palm / fist
    let newControlMode = controlModeHysteresis.current.get();
    if (stableGesture === 'open_palm') {
      newControlMode = controlModeHysteresis.current.update(true);
    } else if (stableGesture === 'fist') {
      newControlMode = controlModeHysteresis.current.update(false);
    }

    // Get pointing position if pointing
    const isPointing = stableGesture === 'pointing';
    const pointingPosition = isPointing ? getPointingPosition(smoothedLandmarks) : null;

    // Build gesture state
    const gestureState: GestureState = {
      gesture: stableGesture,
      controlMode: newControlMode,
      isPinching: pinchResult.isPinching,
      pinchStrength: pinchResult.strength,
      isPointing,
      pointingPosition,
      handDelta: delta,
      handPosition: smoothedPosition,
      swipeDirection: swipeDirection,
      isSelecting: isPointing && pinchResult.isPinching,
      selectedObjectId: null, // Will be set by raycasting
    };

    setGestureState(gestureState);
  }, [landmarks, setGestureState]);
}
