// 3D point representing a landmark
export interface Point3D {
  x: number;
  y: number;
  z: number;
}

// 2D point (for screen coordinates)
export interface Point2D {
  x: number;
  y: number;
}

// Raw hand landmarks from MediaPipe (21 points)
export type HandLandmarks = Point3D[];

// Gesture types that can be detected
export type GestureType =
  | 'none'
  | 'open_palm'
  | 'fist'
  | 'pinch'
  | 'pointing'
  | 'swipe_left'
  | 'swipe_right';

// Current gesture state with all details
export interface GestureState {
  // Primary gesture being performed
  gesture: GestureType;

  // Is control mode active (open palm detected)
  controlMode: boolean;

  // Pinch state
  isPinching: boolean;
  pinchStrength: number; // 0-1, where 1 is fully pinched

  // Pointing state
  isPointing: boolean;
  pointingPosition: Point2D | null; // Screen coordinates of index tip

  // Hand movement delta (for rotation/translation)
  handDelta: Point2D;
  handPosition: Point2D;

  // Swipe state
  swipeDirection: 'left' | 'right' | null;

  // Selection state
  isSelecting: boolean;
  selectedObjectId: string | null;
}

// Initial/default gesture state
export const DEFAULT_GESTURE_STATE: GestureState = {
  gesture: 'none',
  controlMode: false,
  isPinching: false,
  pinchStrength: 0,
  isPointing: false,
  pointingPosition: null,
  handDelta: { x: 0, y: 0 },
  handPosition: { x: 0.5, y: 0.5 },
  swipeDirection: null,
  isSelecting: false,
  selectedObjectId: null,
};

// 3D transformation state
export interface TransformState {
  rotation: { x: number; y: number; z: number };
  scale: number;
  position: { x: number; y: number; z: number };
}

// Initial transform state
export const DEFAULT_TRANSFORM_STATE: TransformState = {
  rotation: { x: 0, y: 0, z: 0 },
  scale: 1,
  position: { x: 0, y: 0, z: 0 },
};

// Hand tracking status
export type TrackingStatus = 'initializing' | 'ready' | 'tracking' | 'no_hand' | 'error';

// Debug info for overlay
export interface DebugInfo {
  fps: number;
  trackingStatus: TrackingStatus;
  landmarks: HandLandmarks | null;
  gestureState: GestureState;
  rawDistances?: {
    pinch: number;
    palm: number[];
  };
}
