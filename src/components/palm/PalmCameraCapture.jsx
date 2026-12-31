import { useCallback, useRef } from 'react';
import { ALLOWED_IMAGE_TYPES } from '../../utils/palmImageQuality.js';
import { useAutoPalmCapture } from '../../hooks/useAutoPalmCapture.js';
import PalmGuideOverlay from './PalmGuideOverlay.jsx';

export default function PalmCameraCapture({
  camera,
  captureMode,
  onSelectMode,
  onCaptureReady,
  onFileSelected,
  uploadedPhotoMirrored = false,
  onToggleUploadedMirrored,
  onSwitchCamera,
  detectHandFn,
  uploadError,
}) {
  const fileInputRef = useRef(null);
  const captureInProgressRef = useRef(false);

  const performCapture = useCallback(async () => {
    if (captureInProgressRef.current) return;
    captureInProgressRef.current = true;
    try {
      const shot = await camera.capturePhoto();
      if (shot) onCaptureReady(shot);
    } finally {
      captureInProgressRef.current = false;
    }
  }, [camera, onCaptureReady]);

  const autoCapture = useAutoPalmCapture({
    videoRef: camera.videoRef,
    isActive: captureMode === 'camera' && camera.isActive,
    enabled: captureMode === 'camera' && camera.isActive,
    detectHandFn,
    onAutoCapture: performCapture,
  });

  const handleManualCapture = async () => {
    autoCapture.cancelAndLock();
    await performCapture();
  };

  const handleSwitchClick = async () => {
    autoCapture.resetCountdown();
    onSwitchCamera?.();
    await camera.switchCamera();
  };

  const handleStopClick = () => {
    autoCapture.resetCountdown();
    camera.stopCamera();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    if (file) onFileSelected(file);
    event.target.value = '';
  };

  const isPreviewMirrored = Boolean(
    camera.previewMirrored ?? camera.facingMode === 'user'
  );
  const activeLensLabel =
    (camera.actualFacingMode || camera.facingMode) === 'user' ? 'Front' : 'Back';

  return (
    <div className="palm-capture-panel">
      <div
        className="filter-tabs palm-mode-tabs"
        role="tablist"
        aria-label="Choose photo input method"
      >
        <button
          type="button"
          role="tab"
          aria-selected={captureMode === 'camera'}
          className={`filter-tab ${captureMode === 'camera' ? 'is-active' : ''}`}
          onClick={() => onSelectMode('camera')}
        >
          Live Camera
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={captureMode === 'upload'}
          className={`filter-tab ${captureMode === 'upload' ? 'is-active' : ''}`}
          onClick={() => {
            autoCapture.resetCountdown();
            camera.stopCamera();
            onSelectMode('upload');
          }}
        >
          Upload Photograph
        </button>
      </div>

      {captureMode === 'camera' ? (
        <div className="palm-camera-box">
          {!camera.isSupported ? (
            <div className="palm-fallback-box" role="alert">
              <p>
                Camera capture isn&rsquo;t supported in this browser. Upload a
                palm photo instead.
              </p>
              <button
                type="button"
                className="secondary-cosmic-btn"
                onClick={() => onSelectMode('upload')}
              >
                Upload Photograph
              </button>
            </div>
          ) : (
            <>
              <div className="palm-video-frame palm-camera-stage">
                <video
                  ref={camera.videoRef}
                  className={`palm-video-preview ${
                    isPreviewMirrored ? 'is-mirrored' : ''
                  }`}
                  playsInline
                  muted
                  aria-label="Live camera preview for palm capture"
                />

                {!camera.isActive && (
                  <div className="palm-video-placeholder">
                    <span className="palm-placeholder-icon" aria-hidden="true">✋</span>
                    <p>Tap <strong>Enable Camera</strong> to start scanning.</p>
                  </div>
                )}

                {camera.isActive && (
                  <PalmGuideOverlay
                    countdown={autoCapture.countdown}
                    progress={autoCapture.progress}
                    isCounting={autoCapture.isCounting}
                  />
                )}
              </div>

              {camera.error && (
                <div className="auth-error-banner" role="alert">
                  {camera.error}
                </div>
              )}

              {!camera.isActive ? (
                <div className="palm-camera-controls">
                  <button
                    type="button"
                    className="primary-cosmic-btn"
                    onClick={() => camera.startCamera()}
                    disabled={camera.isStarting}
                  >
                    {camera.isStarting ? 'Starting camera…' : 'Enable Camera'}
                  </button>
                  <button
                    type="button"
                    className="secondary-cosmic-btn"
                    onClick={() => {
                      camera.stopCamera();
                      onSelectMode('upload');
                    }}
                  >
                    Upload Photo
                  </button>
                </div>
              ) : (
                <div className="palm-shutter-bar" aria-label="Camera controls">
                  <button
                    type="button"
                    className="palm-side-ctrl"
                    onClick={handleSwitchClick}
                    aria-label={`Switch camera (currently ${activeLensLabel})`}
                  >
                    Flip
                  </button>

                  <button
                    type="button"
                    className="palm-shutter-btn"
                    onClick={handleManualCapture}
                    aria-label="Capture Photograph"
                  >
                    <span className="palm-shutter-inner" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    className="palm-side-ctrl"
                    onClick={handleStopClick}
                    aria-label="Stop Camera"
                  >
                    Stop
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="palm-upload-box">
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(',')}
            className="sr-only"
            id="palm-file-upload"
            onChange={handleFileChange}
          />
          <label htmlFor="palm-file-upload" className="palm-upload-dropzone">
            <span className="palm-placeholder-icon" aria-hidden="true">✧</span>
            <strong>Upload a palm photo</strong>
            <span>JPEG, PNG, or WebP · Max 10 MB</span>
          </label>
          <details className="palm-subtle-opt">
            <summary>Mirror selfie photo?</summary>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={uploadedPhotoMirrored}
                onChange={(e) => onToggleUploadedMirrored?.(e.target.checked)}
              />
              <span>Photo is horizontally flipped</span>
            </label>
          </details>
          {uploadError && (
            <p className="field-error" role="alert">
              {uploadError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
