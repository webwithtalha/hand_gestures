'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useGestureStore } from '@/store/gestureStore';
import { initializeHandLandmarker, disposeHandLandmarker } from '@/lib/mediapipe';
import { HandLandmarks, Point3D } from '@/lib/gestures/types';
import { TRACKING } from '@/lib/constants';

export function useHandTracking() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const fpsCounterRef = useRef<{ count: number; lastTime: number }>({
    count: 0,
    lastTime: performance.now(),
  });

  const setLandmarks = useGestureStore((state) => state.setLandmarks);
  const setTrackingStatus = useGestureStore((state) => state.setTrackingStatus);
  const setVideoElement = useGestureStore((state) => state.setVideoElement);
  const setFps = useGestureStore((state) => state.setFps);

  const processFrame = useCallback(async () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      animationFrameRef.current = requestAnimationFrame(processFrame);
      return;
    }

    const now = performance.now();
    const elapsed = now - lastFrameTimeRef.current;
    const targetInterval = 1000 / TRACKING.TARGET_FPS;

    // Throttle to target FPS
    if (elapsed < targetInterval) {
      animationFrameRef.current = requestAnimationFrame(processFrame);
      return;
    }

    lastFrameTimeRef.current = now;

    // Calculate FPS
    fpsCounterRef.current.count++;
    if (now - fpsCounterRef.current.lastTime >= 1000) {
      setFps(fpsCounterRef.current.count);
      fpsCounterRef.current.count = 0;
      fpsCounterRef.current.lastTime = now;
    }

    try {
      const handLandmarker = await initializeHandLandmarker();
      const results = handLandmarker.detectForVideo(video, now);

      if (results.landmarks && results.landmarks.length > 0) {
        // Convert MediaPipe landmarks to our format
        const landmarks: HandLandmarks = results.landmarks[0].map(
          (lm): Point3D => ({
            x: lm.x,
            y: lm.y,
            z: lm.z,
          })
        );

        setLandmarks(landmarks);
        setTrackingStatus('tracking');
      } else {
        setLandmarks(null);
        setTrackingStatus('no_hand');
      }
    } catch (error) {
      console.error('Error processing frame:', error);
      setTrackingStatus('error');
    }

    animationFrameRef.current = requestAnimationFrame(processFrame);
  }, [setLandmarks, setTrackingStatus, setFps]);

  const startCamera = useCallback(async () => {
    try {
      setTrackingStatus('initializing');

      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
      });

      // Create video element if needed
      if (!videoRef.current) {
        const video = document.createElement('video');
        video.playsInline = true;
        video.muted = true;
        videoRef.current = video;
      }

      videoRef.current.srcObject = stream;
      await videoRef.current.play();

      setVideoElement(videoRef.current);

      // Initialize hand landmarker
      await initializeHandLandmarker();
      setTrackingStatus('ready');

      // Start processing frames
      processFrame();
    } catch (error) {
      console.error('Failed to start camera:', error);
      setTrackingStatus('error');
    }
  }, [setTrackingStatus, setVideoElement, processFrame]);

  const stopCamera = useCallback(() => {
    // Stop animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    // Stop video stream
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }

    // Clean up
    disposeHandLandmarker();
    setVideoElement(null);
    setLandmarks(null);
    setTrackingStatus('initializing');
  }, [setVideoElement, setLandmarks, setTrackingStatus]);

  // Start camera on mount, cleanup on unmount
  useEffect(() => {
    startCamera();

    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  return {
    videoRef,
    startCamera,
    stopCamera,
  };
}
