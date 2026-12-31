import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import {
  AUTO_CAPTURE_DURATION_MS,
  evaluatePalmAlignment,
  useAutoPalmCapture,
} from './useAutoPalmCapture.js';

function makeHandLandmarks(offsetX = 0, offsetY = 0, scale = 1) {
  const base = [
    [0.5, 0.78], // 0 wrist
    [0.37, 0.68],
    [0.3, 0.58],
    [0.25, 0.49],
    [0.22, 0.42],
    [0.4, 0.5], // 5 index mcp
    [0.38, 0.37],
    [0.37, 0.27],
    [0.36, 0.19],
    [0.49, 0.48], // 9 middle mcp
    [0.49, 0.34],
    [0.49, 0.23],
    [0.49, 0.15],
    [0.58, 0.5], // 13 ring mcp
    [0.59, 0.37],
    [0.6, 0.27],
    [0.61, 0.19],
    [0.66, 0.54], // 17 pinky mcp
    [0.68, 0.44],
    [0.7, 0.35],
    [0.72, 0.28],
  ];
  return base.map(([x, y]) => ({
    x: 0.5 + (x - 0.5) * scale + offsetX,
    y: 0.5 + (y - 0.5) * scale + offsetY,
  }));
}

function makeMockVideoRef() {
  const video = document.createElement('video');
  Object.defineProperty(video, 'videoWidth', { value: 640 });
  Object.defineProperty(video, 'videoHeight', { value: 480 });
  return { current: video };
}

describe('evaluatePalmAlignment', () => {
  it('accepts a centered, open, sufficiently visible palm', () => {
    const det = {
      detected: true,
      handCount: 1,
      landmarks: makeHandLandmarks(0, 0, 1),
    };
    const res = evaluatePalmAlignment(det, null);
    expect(res.aligned).toBe(true);
    expect(res.stable).toBe(true);
    expect(res.pose).not.toBeNull();
  });

  it('rejects missing hand, multiple hands, off-center hand, or tiny hand', () => {
    expect(evaluatePalmAlignment({ detected: false, handCount: 0 }, null).aligned).toBe(false);
    expect(
      evaluatePalmAlignment(
        { detected: true, handCount: 2, landmarks: makeHandLandmarks() },
        null
      ).aligned
    ).toBe(false);
    expect(
      evaluatePalmAlignment(
        { detected: true, handCount: 1, landmarks: makeHandLandmarks(0.4, 0, 1) },
        null
      ).aligned
    ).toBe(false);
    expect(
      evaluatePalmAlignment(
        { detected: true, handCount: 1, landmarks: makeHandLandmarks(0, 0, 0.25) },
        null
      ).aligned
    ).toBe(false);
  });

  it('marks hand unstable when palm center drifts beyond forgiving threshold', () => {
    const initial = evaluatePalmAlignment(
      { detected: true, handCount: 1, landmarks: makeHandLandmarks(0, 0, 1) },
      null
    );
    const slight = evaluatePalmAlignment(
      { detected: true, handCount: 1, landmarks: makeHandLandmarks(0.02, -0.01, 1) },
      initial.pose
    );
    expect(slight.stable).toBe(true);

    const moved = evaluatePalmAlignment(
      { detected: true, handCount: 1, landmarks: makeHandLandmarks(0.11, 0, 1) },
      initial.pose
    );
    expect(moved.aligned).toBe(true);
    expect(moved.stable).toBe(false);
  });
});

describe('useAutoPalmCapture countdown & reset lifecycle', () => {
  it('runs a 3-second countdown, cancels when hand moves/leaves, and captures exactly once', async () => {
    vi.useFakeTimers();
    const origCtx = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = () => ({ drawImage: vi.fn() });

    let activeDetection = {
      detected: true,
      handCount: 1,
      landmarks: makeHandLandmarks(0, 0, 1),
    };
    const detectHandFn = vi.fn(async () => activeDetection);
    const onAutoCapture = vi.fn(async () => {});
    const videoRef = makeMockVideoRef();

    try {
      const { result } = renderHook(() =>
        useAutoPalmCapture({
          videoRef,
          isActive: true,
          enabled: true,
          detectHandFn,
          holdDurationMs: AUTO_CAPTURE_DURATION_MS,
          onAutoCapture,
        })
      );

      // Start holding aligned hand
      await act(async () => {
        await vi.advanceTimersByTimeAsync(400);
      });
      expect(result.current.isCounting).toBe(true);
      expect(result.current.countdown).toBe(3);

      // Move hand significantly -> cancels & resets countdown immediately!
      activeDetection = {
        detected: true,
        handCount: 1,
        landmarks: makeHandLandmarks(0.15, 0, 1),
      };
      await act(async () => {
        await vi.advanceTimersByTimeAsync(350);
      });
      expect(result.current.isCounting).toBe(false);
      expect(result.current.countdown).toBeNull();
      expect(onAutoCapture).not.toHaveBeenCalled();

      // Re-position & hold steady for full 3+ seconds -> auto-captures exactly ONCE
      activeDetection = {
        detected: true,
        handCount: 1,
        landmarks: makeHandLandmarks(0, 0, 1),
      };
      await act(async () => {
        await vi.advanceTimersByTimeAsync(3800);
      });
      expect(onAutoCapture).toHaveBeenCalledTimes(1);

      // Further ticks never trigger a duplicate capture
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1500);
      });
      expect(onAutoCapture).toHaveBeenCalledTimes(1);
    } finally {
      HTMLCanvasElement.prototype.getContext = origCtx;
      vi.useRealTimers();
    }
  });
});
