'use client';

import { useEffect, useRef } from 'react';
import { useGestureStore } from '@/store/gestureStore';

export function CameraPreview() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoElement = useGestureStore((state) => state.videoElement);
  const landmarks = useGestureStore((state) => state.landmarks);
  const gestureState = useGestureStore((state) => state.gestureState);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const draw = () => {
      // Clear
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw video (mirrored)
      if (videoElement && videoElement.readyState >= 2) {
        ctx.save();
        ctx.scale(-1, 1);
        ctx.drawImage(videoElement, -canvas.width, 0, canvas.width, canvas.height);
        ctx.restore();
      }

      // Draw hand landmarks
      if (landmarks && landmarks.length === 21) {
        // Draw connections
        const connections = [
          [0, 1], [1, 2], [2, 3], [3, 4], // thumb
          [0, 5], [5, 6], [6, 7], [7, 8], // index
          [0, 9], [9, 10], [10, 11], [11, 12], // middle
          [0, 13], [13, 14], [14, 15], [15, 16], // ring
          [0, 17], [17, 18], [18, 19], [19, 20], // pinky
          [5, 9], [9, 13], [13, 17], // palm
        ];

        ctx.strokeStyle = gestureState.controlMode ? '#00ffff' : '#ffffff';
        ctx.lineWidth = 2;

        connections.forEach(([start, end]) => {
          const x1 = (1 - landmarks[start].x) * canvas.width;
          const y1 = landmarks[start].y * canvas.height;
          const x2 = (1 - landmarks[end].x) * canvas.width;
          const y2 = landmarks[end].y * canvas.height;

          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        });

        // Draw points
        landmarks.forEach((lm, i) => {
          const x = (1 - lm.x) * canvas.width;
          const y = lm.y * canvas.height;

          ctx.beginPath();
          ctx.arc(x, y, i === 8 || i === 4 ? 6 : 3, 0, Math.PI * 2);
          ctx.fillStyle = i === 8 ? '#ff00ff' : i === 4 ? '#ffff00' : '#00ffff';
          ctx.fill();
        });
      }

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => cancelAnimationFrame(animationId);
  }, [videoElement, landmarks, gestureState.controlMode]);

  return (
    <div className="absolute bottom-4 left-4 rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl">
      <canvas
        ref={canvasRef}
        width={240}
        height={180}
        className="block bg-black/50"
      />
      <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center">
        <span className="text-white/60 text-xs bg-black/50 px-2 py-1 rounded">
          {gestureState.gesture.replace('_', ' ')}
        </span>
        {gestureState.controlMode && (
          <span className="text-cyan-400 text-xs bg-black/50 px-2 py-1 rounded animate-pulse">
            ACTIVE
          </span>
        )}
      </div>
    </div>
  );
}
