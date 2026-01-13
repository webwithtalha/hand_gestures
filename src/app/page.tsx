'use client';

import dynamic from 'next/dynamic';
import { HandTracker } from '@/components/HandTracker';
import { CameraPreview } from '@/components/CameraPreview';
import { useGestureStore } from '@/store/gestureStore';
import { useEffect, useState } from 'react';

const Scene = dynamic(() => import('@/components/Scene').then((mod) => mod.Scene), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center bg-[#050510]">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <div className="text-cyan-400 text-xl font-light">Loading...</div>
      </div>
    </div>
  ),
});

export default function Home() {
  const [showHelp, setShowHelp] = useState(true);
  const trackingStatus = useGestureStore((state) => state.trackingStatus);
  const gestureState = useGestureStore((state) => state.gestureState);

  // Hide help after 8 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowHelp(false), 8000);
    return () => clearTimeout(timer);
  }, []);

  // Toggle help with H key
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') setShowHelp((p) => !p);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050510]">
      {/* 3D Scene */}
      <Scene />

      {/* Hand Tracker (invisible, just processes data) */}
      <HandTracker />

      {/* Camera Preview - Bottom Left */}
      <CameraPreview />

      {/* Status - Top Left */}
      <div className="absolute top-4 left-4">
        <div className="flex items-center gap-2 bg-black/40 backdrop-blur rounded-full px-4 py-2">
          <div
            className={`w-2 h-2 rounded-full ${
              trackingStatus === 'tracking'
                ? 'bg-green-400'
                : trackingStatus === 'no_hand'
                ? 'bg-yellow-400 animate-pulse'
                : 'bg-blue-400 animate-pulse'
            }`}
          />
          <span className="text-white/70 text-sm">
            {trackingStatus === 'tracking'
              ? 'Tracking'
              : trackingStatus === 'no_hand'
              ? 'Show hand'
              : 'Starting...'}
          </span>
        </div>
      </div>

      {/* Control Mode Badge - Top Center */}
      {gestureState.controlMode && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2">
          <div className="bg-cyan-500/20 border border-cyan-400/50 rounded-full px-6 py-2 backdrop-blur">
            <span className="text-cyan-300 font-medium tracking-wide">
              CONTROL MODE
            </span>
          </div>
        </div>
      )}

      {/* Pinch Strength Bar */}
      {gestureState.isPinching && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2">
          <div className="bg-black/40 rounded-full p-1 backdrop-blur">
            <div
              className="h-2 bg-gradient-to-r from-cyan-400 to-pink-500 rounded-full transition-all"
              style={{ width: `${gestureState.pinchStrength * 200}px` }}
            />
          </div>
        </div>
      )}

      {/* Help Overlay */}
      {showHelp && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="bg-black/60 backdrop-blur-lg rounded-3xl p-8 border border-white/10 max-w-md">
            <h2 className="text-white text-2xl font-bold text-center mb-6">
              Hand Gesture Control
            </h2>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-cyan-500/20 rounded-2xl flex items-center justify-center text-3xl">
                  ✋
                </div>
                <div>
                  <div className="text-white font-semibold">Open Palm</div>
                  <div className="text-white/50 text-sm">Start controlling the orb</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-pink-500/20 rounded-2xl flex items-center justify-center text-3xl">
                  👊
                </div>
                <div>
                  <div className="text-white font-semibold">Make Fist</div>
                  <div className="text-white/50 text-sm">Stop controlling</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-purple-500/20 rounded-2xl flex items-center justify-center text-3xl">
                  🤏
                </div>
                <div>
                  <div className="text-white font-semibold">Pinch</div>
                  <div className="text-white/50 text-sm">Change size & intensity</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-green-500/20 rounded-2xl flex items-center justify-center text-3xl">
                  👋
                </div>
                <div>
                  <div className="text-white font-semibold">Move Hand</div>
                  <div className="text-white/50 text-sm">Move the orb around</div>
                </div>
              </div>
            </div>

            <p className="text-white/30 text-center text-sm mt-6">
              Press H to toggle this help
            </p>
          </div>
        </div>
      )}

      {/* Keyboard hint */}
      <div className="absolute bottom-4 right-4 text-white/20 text-xs">
        Press H for help
      </div>
    </div>
  );
}
