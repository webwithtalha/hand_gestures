import { HandLandmarks, Point2D, Point3D } from './types';
import { SMOOTHING, THRESHOLDS } from '../constants';

// Exponential moving average for smoothing
export class ExponentialSmoother {
  private value: number = 0;
  private initialized: boolean = false;
  private alpha: number;

  constructor(alpha: number = SMOOTHING.LANDMARK_ALPHA) {
    this.alpha = alpha;
  }

  update(newValue: number): number {
    if (!this.initialized) {
      this.value = newValue;
      this.initialized = true;
      return this.value;
    }

    this.value = this.alpha * newValue + (1 - this.alpha) * this.value;
    return this.value;
  }

  get(): number {
    return this.value;
  }

  reset(): void {
    this.initialized = false;
    this.value = 0;
  }
}

// Smoother for 2D points
export class Point2DSmoother {
  private xSmoother: ExponentialSmoother;
  private ySmoother: ExponentialSmoother;

  constructor(alpha: number = SMOOTHING.LANDMARK_ALPHA) {
    this.xSmoother = new ExponentialSmoother(alpha);
    this.ySmoother = new ExponentialSmoother(alpha);
  }

  update(point: Point2D): Point2D {
    return {
      x: this.xSmoother.update(point.x),
      y: this.ySmoother.update(point.y),
    };
  }

  get(): Point2D {
    return {
      x: this.xSmoother.get(),
      y: this.ySmoother.get(),
    };
  }

  reset(): void {
    this.xSmoother.reset();
    this.ySmoother.reset();
  }
}

// Smoother for 3D points
export class Point3DSmoother {
  private xSmoother: ExponentialSmoother;
  private ySmoother: ExponentialSmoother;
  private zSmoother: ExponentialSmoother;

  constructor(alpha: number = SMOOTHING.LANDMARK_ALPHA) {
    this.xSmoother = new ExponentialSmoother(alpha);
    this.ySmoother = new ExponentialSmoother(alpha);
    this.zSmoother = new ExponentialSmoother(alpha);
  }

  update(point: Point3D): Point3D {
    return {
      x: this.xSmoother.update(point.x),
      y: this.ySmoother.update(point.y),
      z: this.zSmoother.update(point.z),
    };
  }

  get(): Point3D {
    return {
      x: this.xSmoother.get(),
      y: this.ySmoother.get(),
      z: this.zSmoother.get(),
    };
  }

  reset(): void {
    this.xSmoother.reset();
    this.ySmoother.reset();
    this.zSmoother.reset();
  }
}

// Smoother for entire hand (21 landmarks)
export class LandmarksSmoother {
  private smoothers: Point3DSmoother[] = [];

  constructor(alpha: number = SMOOTHING.LANDMARK_ALPHA) {
    for (let i = 0; i < 21; i++) {
      this.smoothers.push(new Point3DSmoother(alpha));
    }
  }

  update(landmarks: HandLandmarks): HandLandmarks {
    return landmarks.map((point, index) => this.smoothers[index].update(point));
  }

  reset(): void {
    this.smoothers.forEach((s) => s.reset());
  }
}

// Deadzone filter - ignores small movements
export function applyDeadzone(value: number, deadzone: number = THRESHOLDS.DEADZONE): number {
  if (Math.abs(value) < deadzone) {
    return 0;
  }
  // Remap to remove the deadzone gap
  const sign = Math.sign(value);
  return sign * (Math.abs(value) - deadzone) / (1 - deadzone);
}

export function applyDeadzone2D(point: Point2D, deadzone: number = THRESHOLDS.DEADZONE): Point2D {
  return {
    x: applyDeadzone(point.x, deadzone),
    y: applyDeadzone(point.y, deadzone),
  };
}

// State machine with hysteresis for gesture state changes
export class StateHysteresis<T> {
  private currentState: T;
  private pendingState: T | null = null;
  private frameCount: number = 0;
  private requiredFrames: number;

  constructor(initialState: T, requiredFrames: number = THRESHOLDS.STATE_FRAMES) {
    this.currentState = initialState;
    this.requiredFrames = requiredFrames;
  }

  update(newState: T): T {
    if (newState === this.currentState) {
      // State matches, reset pending
      this.pendingState = null;
      this.frameCount = 0;
      return this.currentState;
    }

    if (newState === this.pendingState) {
      // Same pending state, increment counter
      this.frameCount++;
      if (this.frameCount >= this.requiredFrames) {
        // Confirmed state change
        this.currentState = newState;
        this.pendingState = null;
        this.frameCount = 0;
      }
    } else {
      // New pending state
      this.pendingState = newState;
      this.frameCount = 1;
    }

    return this.currentState;
  }

  get(): T {
    return this.currentState;
  }

  reset(state: T): void {
    this.currentState = state;
    this.pendingState = null;
    this.frameCount = 0;
  }
}

// Velocity tracker for swipe detection
export class VelocityTracker {
  private history: Point2D[] = [];
  private maxHistory: number;

  constructor(maxHistory: number = THRESHOLDS.SWIPE_FRAMES) {
    this.maxHistory = maxHistory;
  }

  update(position: Point2D): void {
    this.history.push({ ...position });
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }
  }

  getVelocity(): Point2D {
    if (this.history.length < 2) {
      return { x: 0, y: 0 };
    }

    const oldest = this.history[0];
    const newest = this.history[this.history.length - 1];
    const frames = this.history.length - 1;

    return {
      x: (newest.x - oldest.x) / frames,
      y: (newest.y - oldest.y) / frames,
    };
  }

  getAverageVelocity(): Point2D {
    if (this.history.length < 2) {
      return { x: 0, y: 0 };
    }

    let totalX = 0;
    let totalY = 0;

    for (let i = 1; i < this.history.length; i++) {
      totalX += this.history[i].x - this.history[i - 1].x;
      totalY += this.history[i].y - this.history[i - 1].y;
    }

    const count = this.history.length - 1;
    return {
      x: totalX / count,
      y: totalY / count,
    };
  }

  reset(): void {
    this.history = [];
  }
}
