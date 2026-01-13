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

  // Toggle help with tap on mobile (only on main area, not on interactive elements)
  const handleTap = (e: React.MouseEvent | React.TouchEvent) => {
    const target = e.target as HTMLElement;
    // Only toggle if tapping on the main container or 3D canvas area
    if (target.tagName === 'CANVAS' || target.closest('.tap-toggle-help')) {
      setShowHelp((p) => !p);
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050510]" onClick={handleTap}>
      {/* 3D Scene */}
      <Scene />

      {/* Hand Tracker (invisible, just processes data) */}
      <HandTracker />

      {/* Camera Preview - Bottom Left */}
      <CameraPreview />

      {/* Status - Top Left */}
      <div className="absolute top-2 left-2 sm:top-4 sm:left-4">
        <div className="flex items-center gap-1.5 sm:gap-2 bg-black/40 backdrop-blur rounded-full px-2.5 py-1.5 sm:px-4 sm:py-2">
          <div
            className={`w-2 h-2 rounded-full ${
              trackingStatus === 'tracking'
                ? 'bg-green-400'
                : trackingStatus === 'no_hand'
                ? 'bg-yellow-400 animate-pulse'
                : 'bg-blue-400 animate-pulse'
            }`}
          />
          <span className="text-white/70 text-xs sm:text-sm">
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
        <div className="absolute top-2 sm:top-4 left-1/2 -translate-x-1/2">
          <div className="bg-cyan-500/20 border border-cyan-400/50 rounded-full px-3 py-1 sm:px-6 sm:py-2 backdrop-blur">
            <span className="text-cyan-300 font-medium tracking-wide text-xs sm:text-base">
              CONTROL MODE
            </span>
          </div>
        </div>
      )}

      {/* Pinch Strength Bar */}
      {gestureState.isPinching && (
        <div className="absolute top-10 sm:top-16 left-1/2 -translate-x-1/2">
          <div className="bg-black/40 rounded-full p-1 backdrop-blur">
            <div
              className="h-1.5 sm:h-2 bg-gradient-to-r from-cyan-400 to-pink-500 rounded-full transition-all"
              style={{ width: `${gestureState.pinchStrength * 120}px` }}
            />
          </div>
        </div>
      )}

      {/* Help Overlay */}
      {showHelp && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none w-[90%] sm:w-auto">
          <div className="bg-black/60 backdrop-blur-lg rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-white/10 max-w-md">
            <h2 className="text-white text-lg sm:text-2xl font-bold text-center mb-4 sm:mb-6">
              Hand Gesture Control
            </h2>

            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-14 sm:h-14 bg-cyan-500/20 rounded-xl sm:rounded-2xl flex items-center justify-center text-xl sm:text-3xl shrink-0">
                  ✋
                </div>
                <div>
                  <div className="text-white font-semibold text-sm sm:text-base">Open Palm</div>
                  <div className="text-white/50 text-xs sm:text-sm">Start controlling the orb</div>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-14 sm:h-14 bg-pink-500/20 rounded-xl sm:rounded-2xl flex items-center justify-center text-xl sm:text-3xl shrink-0">
                  👊
                </div>
                <div>
                  <div className="text-white font-semibold text-sm sm:text-base">Make Fist</div>
                  <div className="text-white/50 text-xs sm:text-sm">Stop controlling</div>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-14 sm:h-14 bg-purple-500/20 rounded-xl sm:rounded-2xl flex items-center justify-center text-xl sm:text-3xl shrink-0">
                  🤏
                </div>
                <div>
                  <div className="text-white font-semibold text-sm sm:text-base">Pinch</div>
                  <div className="text-white/50 text-xs sm:text-sm">Change size & intensity</div>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-14 sm:h-14 bg-green-500/20 rounded-xl sm:rounded-2xl flex items-center justify-center text-xl sm:text-3xl shrink-0">
                  👋
                </div>
                <div>
                  <div className="text-white font-semibold text-sm sm:text-base">Move Hand</div>
                  <div className="text-white/50 text-xs sm:text-sm">Move the orb around</div>
                </div>
              </div>
            </div>

            <p className="text-white/30 text-center text-xs sm:text-sm mt-4 sm:mt-6">
              <span className="hidden sm:inline">Press H to toggle this help</span>
              <span className="sm:hidden">Tap anywhere to dismiss</span>
            </p>
          </div>
        </div>
      )}

      {/* Keyboard hint */}
      <div className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 text-white/20 text-[10px] sm:text-xs">
        <span className="hidden sm:inline">Press H for help</span>
        <span className="sm:hidden">Tap for help</span>
      </div>
    </div>
  );
}
