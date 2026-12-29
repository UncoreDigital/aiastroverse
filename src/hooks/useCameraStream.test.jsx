import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useCameraStream } from './useCameraStream.js';

describe('useCameraStream', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('never requests camera access automatically and stops tracks on unmount', async () => {
    const stopSpy = vi.fn();
    const getUserMedia = vi.fn().mockResolvedValue({
      getTracks: () => [{ stop: stopSpy }],
    });

    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia },
      configurable: true,
    });

    const { result, unmount } = renderHook(() => useCameraStream());
    expect(getUserMedia).not.toHaveBeenCalled();

    let started = false;
    await act(async () => {
      started = await result.current.startCamera('environment');
    });

    expect(started).toBe(true);
    expect(result.current.isActive).toBe(true);
    expect(getUserMedia).toHaveBeenCalledTimes(1);

    unmount();
    expect(stopSpy).toHaveBeenCalledTimes(1);
  });

  it('handles permission denied and missing camera errors gracefully', async () => {
    const deniedErr = Object.assign(new Error('denied'), { name: 'NotAllowedError' });
    const notFoundErr = Object.assign(new Error('missing'), { name: 'NotFoundError' });

    const getUserMedia = vi
      .fn()
      .mockRejectedValueOnce(deniedErr)
      .mockRejectedValueOnce(notFoundErr);

    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia },
      configurable: true,
    });

    const { result } = renderHook(() => useCameraStream());

    await act(async () => {
      await result.current.startCamera();
    });
    expect(result.current.error).toMatch(/permission was denied/i);

    await act(async () => {
      await result.current.startCamera();
    });
    expect(result.current.error).toMatch(/no camera was found/i);
  });

  it('handles unsupported browsers without throwing', async () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: undefined,
      configurable: true,
    });

    const { result } = renderHook(() => useCameraStream());
    expect(result.current.isSupported).toBe(false);

    await act(async () => {
      const ok = await result.current.startCamera();
      expect(ok).toBe(false);
    });
    expect(result.current.error).toMatch(/not supported/i);
  });

  it('switches from front to rear camera and marks raw canvas captures unmirrored', async () => {
    const stopFront = vi.fn();
    const stopRear = vi.fn();
    const getUserMedia = vi
      .fn()
      .mockResolvedValueOnce({
        getTracks: () => [{ stop: stopFront }],
        getVideoTracks: () => [{ getSettings: () => ({ facingMode: 'user' }) }],
      })
      .mockResolvedValueOnce({
        getTracks: () => [{ stop: stopRear }],
        getVideoTracks: () => [{ getSettings: () => ({ facingMode: 'environment' }) }],
      });

    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia },
      configurable: true,
    });

    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => ({ drawImage: vi.fn() }),
          toBlob: (cb) => cb(new Blob(['fake'], { type: 'image/jpeg' })),
          toDataURL: () => 'data:image/jpeg;base64,ZmFrZQ==',
        };
      }
      return origCreateElement(tag);
    });

    const { result } = renderHook(() => useCameraStream());
    result.current.videoRef.current = {
      videoWidth: 640,
      videoHeight: 480,
      srcObject: null,
      play: vi.fn().mockResolvedValue(undefined),
    };

    await act(async () => {
      await result.current.startCamera('user');
    });
    expect(result.current.actualFacingMode).toBe('user');
    expect(result.current.previewMirrored).toBe(true);
    expect(result.current.sourceType).toBe('front_camera');

    await act(async () => {
      await result.current.switchCamera();
    });
    expect(stopFront).toHaveBeenCalledTimes(1);
    expect(result.current.actualFacingMode).toBe('environment');
    expect(result.current.previewMirrored).toBe(false);
    expect(result.current.sourceType).toBe('rear_camera');

    let shot = null;
    await act(async () => {
      shot = await result.current.capturePhoto();
    });
    expect(stopRear).toHaveBeenCalledTimes(1);
    expect(shot.sourceType).toBe('rear_camera');
    expect(shot.pixelsMirrored).toBe(false);
    expect(shot.mirrored).toBe(false);
  });
});
