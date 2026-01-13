'use client';

import { useEffect, useRef } from 'react';
import { useGestureStore } from '@/store/gestureStore';
import { LANDMARKS, FINGERTIPS } from '@/lib/constants';

const CANVAS_WIDTH = 320;
const CANVAS_HEIGHT = 240;

// Colors for different landmark groups
const LANDMARK_COLORS = {
  wrist: '#ffffff',
  thumb: '#ff6b6b',
  index: '#4ecdc4',
  middle: '#45b7d1',
  ring: '#96ceb4',
  pinky: '#ffeaa7',
};

// Connections between landmarks for drawing skeleton
const CONNECTIONS = [
  // Thumb
  [LANDMARKS.WRIST, LANDMARKS.THUMB_CMC],
  [LANDMARKS.THUMB_CMC, LANDMARKS.THUMB_MCP],
  [LANDMARKS.THUMB_MCP, LANDMARKS.THUMB_IP],
  [LANDMARKS.THUMB_IP, LANDMARKS.THUMB_TIP],
  // Index
  [LANDMARKS.WRIST, LANDMARKS.INDEX_MCP],
  [LANDMARKS.INDEX_MCP, LANDMARKS.INDEX_PIP],
  [LANDMARKS.INDEX_PIP, LANDMARKS.INDEX_DIP],
  [LANDMARKS.INDEX_DIP, LANDMARKS.INDEX_TIP],
  // Middle
  [LANDMARKS.WRIST, LANDMARKS.MIDDLE_MCP],
  [LANDMARKS.MIDDLE_MCP, LANDMARKS.MIDDLE_PIP],
  [LANDMARKS.MIDDLE_PIP, LANDMARKS.MIDDLE_DIP],
  [LANDMARKS.MIDDLE_DIP, LANDMARKS.MIDDLE_TIP],
  // Ring
  [LANDMARKS.WRIST, LANDMARKS.RING_MCP],
  [LANDMARKS.RING_MCP, LANDMARKS.RING_PIP],
  [LANDMARKS.RING_PIP, LANDMARKS.RING_DIP],
  [LANDMARKS.RING_DIP, LANDMARKS.RING_TIP],
  // Pinky
  [LANDMARKS.WRIST, LANDMARKS.PINKY_MCP],
  [LANDMARKS.PINKY_MCP, LANDMARKS.PINKY_PIP],
  [LANDMARKS.PINKY_PIP, LANDMARKS.PINKY_DIP],
  [LANDMARKS.PINKY_DIP, LANDMARKS.PINKY_TIP],
  // Palm connections
  [LANDMARKS.INDEX_MCP, LANDMARKS.MIDDLE_MCP],
  [LANDMARKS.MIDDLE_MCP, LANDMARKS.RING_MCP],
  [LANDMARKS.RING_MCP, LANDMARKS.PINKY_MCP],
];

function getLandmarkColor(index: number): string {
  if (index === LANDMARKS.WRIST) return LANDMARK_COLORS.wrist;
  if (index <= LANDMARKS.THUMB_TIP) return LANDMARK_COLORS.thumb;
  if (index <= LANDMARKS.INDEX_TIP) return LANDMARK_COLORS.index;
  if (index <= LANDMARKS.MIDDLE_TIP) return LANDMARK_COLORS.middle;
  if (index <= LANDMARKS.RING_TIP) return LANDMARK_COLORS.ring;
  return LANDMARK_COLORS.pinky;
}

export function DebugOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const landmarks = useGestureStore((state) => state.landmarks);
  const gestureState = useGestureStore((state) => state.gestureState);
  const fps = useGestureStore((state) => state.fps);
  const trackingStatus = useGestureStore((state) => state.trackingStatus);
  const videoElement = useGestureStore((state) => state.videoElement);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw video frame (mirrored)
    if (videoElement && videoElement.readyState >= 2) {
      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(videoElement, -CANVAS_WIDTH, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.restore();
    } else {
      // Draw placeholder
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.fillStyle = '#666';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Waiting for camera...', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    }

    // Draw landmarks
    if (landmarks && landmarks.length === 21) {
      // Draw connections (skeleton)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;

      for (const [start, end] of CONNECTIONS) {
        const startPoint = landmarks[start];
        const endPoint = landmarks[end];

        // Mirror x coordinate (webcam is flipped)
        const x1 = (1 - startPoint.x) * CANVAS_WIDTH;
        const y1 = startPoint.y * CANVAS_HEIGHT;
        const x2 = (1 - endPoint.x) * CANVAS_WIDTH;
        const y2 = endPoint.y * CANVAS_HEIGHT;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Draw landmark points
      landmarks.forEach((landmark, index) => {
        // Mirror x coordinate
        const x = (1 - landmark.x) * CANVAS_WIDTH;
        const y = landmark.y * CANVAS_HEIGHT;

        // Larger dots for fingertips
        const radius = FINGERTIPS.includes(index as (typeof FINGERTIPS)[number]) ? 6 : 4;

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = getLandmarkColor(index);
        ctx.fill();

        // Add outline
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    }
  }, [landmarks, videoElement]);

  return (
    <div className="absolute top-2 right-2 sm:top-4 sm:right-4 flex flex-col gap-2 hidden md:flex">
      {/* Landmark visualization canvas */}
      <div className="bg-black/80 backdrop-blur-sm rounded-lg overflow-hidden">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="block"
        />
      </div>

      {/* Stats panel */}
      <div className="bg-black/80 backdrop-blur-sm rounded-lg p-3 text-xs font-mono text-white">
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          <span className="text-gray-400">FPS:</span>
          <span className={fps >= 25 ? 'text-green-400' : fps >= 15 ? 'text-yellow-400' : 'text-red-400'}>
            {fps}
          </span>

          <span className="text-gray-400">Status:</span>
          <span>{trackingStatus}</span>

          <span className="text-gray-400">Gesture:</span>
          <span className="text-purple-400">{gestureState.gesture}</span>

          <span className="text-gray-400">Control:</span>
          <span className={gestureState.controlMode ? 'text-green-400' : 'text-red-400'}>
            {gestureState.controlMode ? 'ON' : 'OFF'}
          </span>

          <span className="text-gray-400">Pinch:</span>
          <span>{(gestureState.pinchStrength * 100).toFixed(0)}%</span>

          <span className="text-gray-400">Position:</span>
          <span>
            {gestureState.handPosition.x.toFixed(2)}, {gestureState.handPosition.y.toFixed(2)}
          </span>

          <span className="text-gray-400">Delta:</span>
          <span>
            {gestureState.handDelta.x.toFixed(3)}, {gestureState.handDelta.y.toFixed(3)}
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="bg-black/80 backdrop-blur-sm rounded-lg p-3 text-xs">
        <div className="text-gray-400 mb-1">Landmarks:</div>
        <div className="flex flex-wrap gap-2">
          {Object.entries(LANDMARK_COLORS).map(([name, color]) => (
            <div key={name} className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-white capitalize">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
