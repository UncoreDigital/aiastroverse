import { useRef } from 'react';
import { ALLOWED_IMAGE_TYPES } from '../../utils/palmImageQuality.js';

export default function PalmCameraCapture({
  camera,
  captureMode,
  onSelectMode,
  onCaptureReady,
  onFileSelected,
  uploadedPhotoMirrored = false,
  onToggleUploadedMirrored,
  onSwitchCamera,
  uploadError,
}) {
  const fileInputRef = useRef(null);

  const handleCaptureClick = async () => {
    const shot = await camera.capturePhoto();
    if (shot) onCaptureReady(shot);
  };

  const handleSwitchClick = async () => {
    onSwitchCamera?.();
    await camera.switchCamera();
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
      <div className="filter-tabs palm-mode-tabs" role="tablist" aria-label="Choose photo input method">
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
                Live camera capture is not supported in this browser. Switch to{' '}
                <strong>Upload Photograph</strong> to select a palm photo from
                your device.
              </p>
              <button
                type="button"
                className="secondary-cosmic-btn"
                onClick={() => onSelectMode('upload')}
              >
                Upload a Photograph Instead
              </button>
            </div>
          ) : (
            <>
              <div className="palm-video-frame">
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
                    <p>
                      Camera stays off until you explicitly click{' '}
                      <strong>Enable Camera</strong>.
                    </p>
                  </div>
                )}
                {camera.isActive && (
                  <div className="palm-frame-guide" aria-hidden="true">
                    <span>
                      Place open palm inside frame
                      {isPreviewMirrored ? ' · Preview mirrored for selfie view' : ''}
                    </span>
                  </div>
                )}
              </div>

              {camera.error && (
                <div className="auth-error-banner" role="alert">
                  {camera.error}
                </div>
              )}

              <div className="palm-camera-controls">
                {!camera.isActive ? (
                  <button
                    type="button"
                    className="primary-cosmic-btn"
                    onClick={() => camera.startCamera()}
                    disabled={camera.isStarting}
                  >
                    {camera.isStarting ? 'Requesting camera…' : 'Enable Camera'}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="primary-cosmic-btn"
                      onClick={handleCaptureClick}
                    >
                      Capture Photograph
                    </button>
                    <button
                      type="button"
                      className="secondary-cosmic-btn"
                      onClick={handleSwitchClick}
                    >
                      Switch Camera ({activeLensLabel})
                    </button>
                    <button
                      type="button"
                      className="secondary-cosmic-btn"
                      onClick={camera.stopCamera}
                    >
                      Stop Camera
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="secondary-cosmic-btn"
                  onClick={() => {
                    camera.stopCamera();
                    onSelectMode('upload');
                  }}
                >
                  Use Photo Upload
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="palm-upload-box">
          <div className="palm-upload-options">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={uploadedPhotoMirrored}
                onChange={(e) => onToggleUploadedMirrored?.(e.target.checked)}
              />
              <span>
                This uploaded photo is horizontally flipped (saved as a mirror selfie)
              </span>
            </label>
          </div>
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
            <strong>Choose a clear palm photograph</strong>
            <span>JPEG, PNG, or WebP · Max 10 MB · Processed locally in your browser</span>
          </label>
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
