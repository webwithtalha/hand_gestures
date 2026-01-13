import { create } from 'zustand';
import {
  GestureState,
  HandLandmarks,
  TransformState,
  TrackingStatus,
  DEFAULT_GESTURE_STATE,
  DEFAULT_TRANSFORM_STATE,
} from '@/lib/gestures/types';

interface GestureStore {
  // Raw hand landmarks from MediaPipe
  landmarks: HandLandmarks | null;
  setLandmarks: (landmarks: HandLandmarks | null) => void;

  // Processed gesture state
  gestureState: GestureState;
  setGestureState: (state: GestureState) => void;

  // 3D object transform
  transform: TransformState;
  setTransform: (transform: TransformState) => void;
  updateTransform: (partial: Partial<TransformState>) => void;

  // Tracking status
  trackingStatus: TrackingStatus;
  setTrackingStatus: (status: TrackingStatus) => void;

  // Debug mode
  debugMode: boolean;
  toggleDebugMode: () => void;

  // Video element reference (for MediaPipe)
  videoElement: HTMLVideoElement | null;
  setVideoElement: (element: HTMLVideoElement | null) => void;

  // FPS tracking
  fps: number;
  setFps: (fps: number) => void;

  // Reset all state
  reset: () => void;
}

export const useGestureStore = create<GestureStore>((set, get) => ({
  // Landmarks
  landmarks: null,
  setLandmarks: (landmarks) => set({ landmarks }),

  // Gesture state
  gestureState: DEFAULT_GESTURE_STATE,
  setGestureState: (gestureState) => set({ gestureState }),

  // Transform
  transform: DEFAULT_TRANSFORM_STATE,
  setTransform: (transform) => set({ transform }),
  updateTransform: (partial) =>
    set((state) => ({
      transform: { ...state.transform, ...partial },
    })),

  // Tracking status
  trackingStatus: 'initializing',
  setTrackingStatus: (trackingStatus) => set({ trackingStatus }),

  // Debug mode (start disabled for cleaner experience)
  debugMode: false,
  toggleDebugMode: () => set((state) => ({ debugMode: !state.debugMode })),

  // Video element
  videoElement: null,
  setVideoElement: (videoElement) => set({ videoElement }),

  // FPS
  fps: 0,
  setFps: (fps) => set({ fps }),

  // Reset
  reset: () =>
    set({
      landmarks: null,
      gestureState: DEFAULT_GESTURE_STATE,
      transform: DEFAULT_TRANSFORM_STATE,
      trackingStatus: 'initializing',
      fps: 0,
    }),
}));
