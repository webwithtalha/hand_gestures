import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { TRACKING } from './constants';

let handLandmarker: HandLandmarker | null = null;
let isInitializing = false;

export async function initializeHandLandmarker(): Promise<HandLandmarker> {
  if (handLandmarker) {
    return handLandmarker;
  }

  if (isInitializing) {
    // Wait for initialization to complete
    while (isInitializing) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    if (handLandmarker) {
      return handLandmarker;
    }
  }

  isInitializing = true;

  try {
    // Load the vision WASM files from CDN
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
    );

    // Create the hand landmarker
    handLandmarker = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
        delegate: 'GPU', // Use GPU acceleration if available
      },
      runningMode: 'VIDEO',
      numHands: TRACKING.MAX_HANDS,
      minHandDetectionConfidence: TRACKING.MIN_DETECTION_CONFIDENCE,
      minHandPresenceConfidence: TRACKING.MIN_TRACKING_CONFIDENCE,
      minTrackingConfidence: TRACKING.MIN_TRACKING_CONFIDENCE,
    });

    console.log('HandLandmarker initialized successfully');
    return handLandmarker;
  } catch (error) {
    console.error('Failed to initialize HandLandmarker:', error);
    throw error;
  } finally {
    isInitializing = false;
  }
}

export function getHandLandmarker(): HandLandmarker | null {
  return handLandmarker;
}

export function disposeHandLandmarker(): void {
  if (handLandmarker) {
    handLandmarker.close();
    handLandmarker = null;
  }
}
