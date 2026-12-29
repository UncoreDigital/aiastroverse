import { useCallback, useEffect, useRef, useState } from 'react';

function mapCameraError(error) {
  const name = error?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Camera permission was denied. Allow camera access in your browser settings, or upload a palm photograph instead.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'No camera was found on this device. Please upload a palm photograph instead.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Your camera appears to be in use by another application. Close it and try again, or upload a photo.';
  }
  if (name === 'OverconstrainedError') {
    return 'The requested camera lens is unavailable on this device. Try switching cameras or uploading a photo.';
  }
  return 'Could not start the camera preview. You can upload a palm photograph instead.';
}

/**
 * Maps an active camera track's reported facingMode to our canonical source type.
 */
function resolveCameraSourceType(actualFacing, requestedFacing) {
  const eff = actualFacing || requestedFacing;
  if (eff === 'user') return 'front_camera';
  if (eff === 'environment') return 'rear_camera';
  return 'camera';
}

/**
 * Explicit user-initiated camera hook.
 * - Never calls getUserMedia automatically on mount.
 * - Guarantees media tracks stop immediately on capture, stop, switch, or unmount.
 * - Separates CSS preview mirroring (`previewMirrored` for selfie ergonomics) from
 *   actual captured frame pixels (`pixelsMirrored: false`, because `ctx.drawImage(video)`
 *   captures the raw UNMIRRORED stream frame!).
 */
export function useCameraStream() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [isSupported] = useState(
    () =>
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia)
  );
  const [facingMode, setFacingMode] = useState('environment');
  const [actualFacingMode, setActualFacingMode] = useState('environment');
  const [isActive, setIsActive] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState('');

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors.
        }
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
  }, []);

  const startCamera = useCallback(
    async (requestedFacing = facingMode) => {
      if (!navigator?.mediaDevices?.getUserMedia) {
        setError(
          'Live camera capture is not supported in this browser. Please upload a palm photograph instead.'
        );
        return false;
      }

      stopCamera();
      setIsStarting(true);
      setError('');

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: requestedFacing },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });

        const videoTrack = stream.getVideoTracks?.()[0] || null;
        const reportedFacing = videoTrack?.getSettings?.()?.facingMode || null;
        const resolvedActual =
          reportedFacing === 'user' || reportedFacing === 'environment'
            ? reportedFacing
            : requestedFacing;

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          if (typeof videoRef.current.play === 'function') {
            await videoRef.current.play();
          }
        }
        setFacingMode(requestedFacing);
        setActualFacingMode(resolvedActual);
        setIsActive(true);
        return true;
      } catch (err) {
        setError(mapCameraError(err));
        setIsActive(false);
        return false;
      } finally {
        setIsStarting(false);
      }
    },
    [facingMode, stopCamera]
  );

  const switchCamera = useCallback(async () => {
    const nextFacing = actualFacingMode === 'environment' ? 'user' : 'environment';
    await startCamera(nextFacing);
  }, [actualFacingMode, startCamera]);

  const capturePhoto = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !isActive || !video.videoWidth || !video.videoHeight) {
      setError('Camera frame is not ready yet. Please hold steady and try again.');
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setError('Could not capture frame from the camera.');
      return null;
    }

    // Draw RAW unmirrored video pixels onto the canvas.
    // Even if the front-camera <video> preview uses CSS `scaleX(-1)`, `drawImage`
    // writes unmirrored pixels, so `pixelsMirrored` MUST be `false`!
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
    );

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const sourceType = resolveCameraSourceType(actualFacingMode, facingMode);
    const previewMirrored = actualFacingMode === 'user';

    // Always release camera stream immediately after capturing a photograph.
    stopCamera();

    return {
      blob,
      dataUrl,
      width: canvas.width,
      height: canvas.height,
      sourceType,
      pixelsMirrored: false, // Actual canvas/blob pixel orientation!
      mirrored: false, // Backwards-compatible alias describing ACTUAL pixels (never CSS preview).
      previewMirrored,
      source: 'camera',
    };
  }, [actualFacingMode, facingMode, isActive, stopCamera]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  return {
    videoRef,
    isSupported,
    facingMode,
    actualFacingMode,
    previewMirrored: actualFacingMode === 'user',
    sourceType: resolveCameraSourceType(actualFacingMode, facingMode),
    isActive,
    isStarting,
    error,
    startCamera,
    switchCamera,
    stopCamera,
    capturePhoto,
    clearError: () => setError(''),
  };
}
