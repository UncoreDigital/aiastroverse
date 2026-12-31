import { useCallback, useEffect, useRef, useState } from 'react';
import { detectHandInImage } from '../services/handDetectionService.js';

export const AUTO_CAPTURE_DURATION_MS = 3000;
const POLL_INTERVAL_MS = 280;
const MAX_CENTER_DRIFT = 0.055; // forgiving stability margin in normalized coordinates
const MAX_SCALE_DRIFT = 0.2;

function dist2d(a, b) {
  return Math.hypot((a?.x ?? 0) - (b?.x ?? 0), (a?.y ?? 0) - (b?.y ?? 0));
}

/**
 * Pure, forgiving positioning evaluator using existing 21 MediaPipe hand landmarks.
 * Returns whether the hand is centered, open, sufficiently visible, and stable
 * relative to the previous ready snapshot.
 */
export function evaluatePalmAlignment(detection, prevPose = null) {
  if (
    !detection?.detected ||
    detection.handCount !== 1 ||
    !Array.isArray(detection.landmarks) ||
    detection.landmarks.length < 21
  ) {
    return {
      aligned: false,
      stable: false,
      pose: null,
    };
  }

  const lm = detection.landmarks;
  const xs = lm.map((p) => p.x);
  const ys = lm.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const boxW = maxX - minX;
  const boxH = maxY - minY;
  const wrist = lm[0];
  const center = lm[9]; // middle MCP — steady palm anchor
  const scale = dist2d(wrist, center);

  // Generous central zone so users do not need unnatural precision
  const centered =
    center.x >= 0.22 &&
    center.x <= 0.78 &&
    center.y >= 0.18 &&
    center.y <= 0.86;
  const sufficientlyVisible =
    boxW >= 0.16 &&
    boxH >= 0.2 &&
    minX >= -0.05 &&
    maxX <= 1.05 &&
    minY >= -0.05 &&
    maxY <= 1.05 &&
    scale >= 0.06;

  // At least 3 of 4 fingers loosely extended (forgiving angle tolerance)
  const fingerPairs = [
    [8, 5],
    [12, 9],
    [16, 13],
    [20, 17],
  ];
  let openCount = 0;
  for (const [tipIdx, mcpIdx] of fingerPairs) {
    if (dist2d(lm[tipIdx], wrist) >= dist2d(lm[mcpIdx], wrist) * 1.08) {
      openCount += 1;
    }
  }

  const aligned = centered && sufficientlyVisible && openCount >= 3;
  const pose = { cx: center.x, cy: center.y, scale };

  if (!aligned) {
    return { aligned: false, stable: false, pose: null };
  }

  if (!prevPose) {
    return { aligned: true, stable: true, pose };
  }

  const centerDrift = Math.hypot(pose.cx - prevPose.cx, pose.cy - prevPose.cy);
  const scaleDrift = Math.abs(pose.scale - prevPose.scale) / Math.max(0.01, prevPose.scale);
  const stable = centerDrift <= MAX_CENTER_DRIFT && scaleDrift <= MAX_SCALE_DRIFT;

  return {
    aligned: true,
    stable,
    pose: stable ? prevPose : pose, // Anchor stability to initial hold position
  };
}

/**
 * Monitors an active camera <video> stream with the existing MediaPipe hand
 * detector and triggers `onAutoCapture()` once a single palm remains properly
 * aligned and stable for 3 continuous seconds.
 *
 * - Immediately cancels and resets the countdown if the hand moves, leaves the
 *   guide area, or becomes obscured.
 * - Uses a single-capture lock to prevent repeated or accidental captures.
 * - Cleans up timers & offscreen canvases cleanly on unmount or stop.
 */
export function useAutoPalmCapture({
  videoRef,
  isActive,
  enabled = true,
  detectHandFn = detectHandInImage,
  holdDurationMs = AUTO_CAPTURE_DURATION_MS,
  onAutoCapture,
}) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'counting' | 'capturing'
  const [countdown, setCountdown] = useState(null); // 3 | 2 | 1 | null
  const [progress, setProgress] = useState(0); // 0..1

  const holdStartRef = useRef(null);
  const prevPoseRef = useRef(null);
  const inFlightRef = useRef(false);
  const capturedLockRef = useRef(false);
  const canvasRef = useRef(null);
  const onAutoCaptureRef = useRef(onAutoCapture);
  onAutoCaptureRef.current = onAutoCapture;

  const resetCountdown = useCallback(() => {
    holdStartRef.current = null;
    prevPoseRef.current = null;
    setCountdown(null);
    setProgress(0);
    setStatus('idle');
  }, []);

  const cancelAndLock = useCallback(() => {
    capturedLockRef.current = true;
    resetCountdown();
  }, [resetCountdown]);

  useEffect(() => {
    if (!isActive || !enabled) {
      capturedLockRef.current = false;
      resetCountdown();
      return undefined;
    }

    capturedLockRef.current = false;
    let cancelled = false;

    const tick = async () => {
      if (cancelled || capturedLockRef.current || inFlightRef.current) return;
      const video = videoRef?.current;
      if (!video || !video.videoWidth || !video.videoHeight) return;

      if (!canvasRef.current && typeof document !== 'undefined') {
        canvasRef.current = document.createElement('canvas');
      }
      const canvas = canvasRef.current;
      if (!canvas) return;

      // Lightweight downscaled frame for responsive landmark polling
      const maxDim = 360;
      const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight, 1));
      canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
      canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
      const ctx = canvas.getContext?.('2d');
      if (!ctx) return;

      inFlightRef.current = true;
      try {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const detection = await detectHandFn(canvas);
        if (cancelled || capturedLockRef.current) return;

        const evaluation = evaluatePalmAlignment(detection, prevPoseRef.current);

        if (!evaluation.aligned || !evaluation.stable) {
          resetCountdown();
          return;
        }

        prevPoseRef.current = evaluation.pose;
        const now = Date.now();
        if (holdStartRef.current === null) {
          holdStartRef.current = now;
        }

        const elapsed = now - holdStartRef.current;
        const clampedProgress = Math.min(1, elapsed / holdDurationMs);
        const remainingSec = Math.max(
          1,
          Math.ceil((holdDurationMs - elapsed) / 1000)
        );

        setStatus('counting');
        setProgress(clampedProgress);
        setCountdown(elapsed >= holdDurationMs ? 1 : remainingSec);

        if (elapsed >= holdDurationMs && !capturedLockRef.current) {
          capturedLockRef.current = true;
          setStatus('capturing');
          setProgress(1);
          setCountdown(null);
          await onAutoCaptureRef.current?.();
        }
      } catch {
        // Keep manual capture working seamlessly if model polling hits a transient error
        if (!cancelled) resetCountdown();
      } finally {
        inFlightRef.current = false;
      }
    };

    const intervalId = setInterval(tick, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [detectHandFn, enabled, holdDurationMs, isActive, resetCountdown, videoRef]);

  return {
    status,
    countdown,
    progress,
    isCounting: status === 'counting',
    resetCountdown,
    cancelAndLock,
  };
}
