// MediaPipe Hand Landmark Indices
// See: https://developers.google.com/mediapipe/solutions/vision/hand_landmarker
export const LANDMARKS = {
  WRIST: 0,
  THUMB_CMC: 1,
  THUMB_MCP: 2,
  THUMB_IP: 3,
  THUMB_TIP: 4,
  INDEX_MCP: 5,
  INDEX_PIP: 6,
  INDEX_DIP: 7,
  INDEX_TIP: 8,
  MIDDLE_MCP: 9,
  MIDDLE_PIP: 10,
  MIDDLE_DIP: 11,
  MIDDLE_TIP: 12,
  RING_MCP: 13,
  RING_PIP: 14,
  RING_DIP: 15,
  RING_TIP: 16,
  PINKY_MCP: 17,
  PINKY_PIP: 18,
  PINKY_DIP: 19,
  PINKY_TIP: 20,
} as const;

// Fingertip indices for easy iteration
export const FINGERTIPS = [
  LANDMARKS.THUMB_TIP,
  LANDMARKS.INDEX_TIP,
  LANDMARKS.MIDDLE_TIP,
  LANDMARKS.RING_TIP,
  LANDMARKS.PINKY_TIP,
] as const;

// MCP (knuckle) indices
export const MCPS = [
  LANDMARKS.INDEX_MCP,
  LANDMARKS.MIDDLE_MCP,
  LANDMARKS.RING_MCP,
  LANDMARKS.PINKY_MCP,
] as const;

// Gesture detection thresholds
export const THRESHOLDS = {
  // Pinch detection: distance between thumb and index tips
  PINCH_START: 0.05, // Normalized distance to start pinch
  PINCH_END: 0.08, // Normalized distance to end pinch (hysteresis)

  // Open palm: fingertips must be this far from wrist (normalized)
  PALM_OPEN_MIN: 0.25,

  // Fist: fingertips must be this close to palm center (normalized)
  FIST_MAX: 0.15,

  // Pointing: index extended, others curled
  POINTING_INDEX_MIN: 0.2, // Min distance from index tip to wrist
  POINTING_OTHERS_MAX: 0.12, // Max distance from other tips to MCP

  // Swipe detection
  SWIPE_VELOCITY_MIN: 0.15, // Min velocity per frame (normalized)
  SWIPE_FRAMES: 5, // Number of frames to track for swipe

  // Movement deadzone (ignore movements smaller than this)
  DEADZONE: 0.005,

  // State change hysteresis (frames to confirm state change)
  STATE_FRAMES: 3,
} as const;

// Smoothing parameters
export const SMOOTHING = {
  // Exponential moving average factor (0-1, higher = less smoothing)
  LANDMARK_ALPHA: 0.4,
  GESTURE_ALPHA: 0.3,
  VELOCITY_ALPHA: 0.5,
} as const;

// Hand tracking settings
export const TRACKING = {
  MAX_HANDS: 1,
  MIN_DETECTION_CONFIDENCE: 0.7,
  MIN_TRACKING_CONFIDENCE: 0.5,
  TARGET_FPS: 30,
} as const;

// 3D control sensitivity
export const CONTROLS = {
  ROTATION_SENSITIVITY: 3.0, // Radians per normalized unit
  SCALE_MIN: 0.3,
  SCALE_MAX: 3.0,
  SCALE_SENSITIVITY: 2.0,
  CURSOR_DEPTH: 5, // Z distance for pointing cursor
} as const;
