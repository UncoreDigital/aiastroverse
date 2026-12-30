import { useEffect, useState } from 'react';
import PageMeta from '../components/PageMeta.jsx';
import PalmCameraCapture from '../components/palm/PalmCameraCapture.jsx';
import PalmReportView from '../components/palm/PalmReportView.jsx';
import { useCameraStream } from '../hooks/useCameraStream.js';
import { useUserData } from '../context/UserDataContext.jsx';
import { validateImageFile } from '../utils/palmImageQuality.js';
import {
  analyzePalmPhotograph,
  readImageDataFromUrl,
} from '../utils/palmPipeline.js';
import { disposeHandLandmarker } from '../services/handDetectionService.js';
import { PALMISTRY_DISCLAIMER } from '../data/palmistryKnowledgeBase.js';

const STEPS = [
  { id: 'setup', label: '1. Hand & Guide' },
  { id: 'capture', label: '2. Capture / Upload' },
  { id: 'analyze', label: '3. Local Analysis' },
  { id: 'report', label: '4. Reading Report' },
];

export default function PalmReadingPage({ detectHandFn }) {
  const camera = useCameraStream();
  const { isPersistenceConfigured, savePalm } = useUserData();

  const [step, setStep] = useState('setup'); // 'setup' | 'capture' | 'analyzing' | 'report'
  const [selectedHand, setSelectedHand] = useState('right');
  const [captureMode, setCaptureMode] = useState('camera');
  const [uploadedPhotoMirrored, setUploadedPhotoMirrored] = useState(false);

  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('');
  const [photoBlob, setPhotoBlob] = useState(null);
  const [photoMeta, setPhotoMeta] = useState(null);
  const [manualConfirmedHand, setManualConfirmedHand] = useState(null);
  const [confirmationPrompt, setConfirmationPrompt] = useState(null);

  const [uploadError, setUploadError] = useState('');
  const [analysisError, setAnalysisError] = useState('');
  const [progressLabel, setProgressLabel] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);

  // Release MediaPipe model resources & camera streams when leaving this page.
  useEffect(
    () => () => {
      camera.stopCamera();
      disposeHandLandmarker();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Revoke object URLs created for uploaded files.
  useEffect(
    () => () => {
      if (photoPreviewUrl && photoPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    },
    [photoPreviewUrl]
  );

  const runAnalysis = async ({
    url,
    blob,
    sourceType = 'upload',
    pixelsMirrored = false,
    handOverride = selectedHand,
    confirmedHand = null,
    isUploadedMirrorUncertain = false,
  }) => {
    setPhotoPreviewUrl(url);
    setPhotoBlob(blob);
    setPhotoMeta({
      sourceType,
      pixelsMirrored,
      isUploadedMirrorUncertain,
    });
    setConfirmationPrompt(null);
    setAnalysisError('');
    setUploadError('');
    setStep('analyzing');
    setProgressLabel('Preparing palm photograph locally…');

    try {
      const decoded = await readImageDataFromUrl(url, {
        maxDim: 960,
        fileBlob: blob,
      });

      const outcome = await analyzePalmPhotograph({
        imageElement: decoded.imageElement,
        imageData: decoded.imageData,
        selectedHand: handOverride,
        sourceType,
        pixelsMirrored,
        exifOrientation: decoded.exifOrientation,
        imageOrientationApplied: decoded.imageOrientationApplied,
        isUploadedMirrorUncertain,
        manualConfirmedHand: confirmedHand,
        detectHandFn,
        onProgress: (_phase, label) => setProgressLabel(label),
      });

      if (!outcome.success) {
        if (outcome.stage === 'hand_confirmation' && outcome.needsConfirmation) {
          setConfirmationPrompt({
            message: outcome.error,
            status: outcome.status,
            suggestedHand: outcome.suggestedHand,
            conflict: outcome.conflict,
            rawDetectedLabel:
              outcome.detection?.rawDetectedLabel ||
              outcome.detection?.detectedLabel ||
              null,
            anatomicalHand: outcome.detection?.anatomicalHand || null,
            pixelsMirrored: Boolean(outcome.detection?.pixelsMirrored),
            confidence: outcome.detection?.detectionScore || 0,
            exifOrientation: decoded.exifOrientation,
            sourceType,
          });
        } else {
          setAnalysisError(outcome.error);
        }
        setAnalysisResult(null);
        setStep('capture');
        return;
      }

      setSelectedHand(outcome.selectedHand);
      setAnalysisResult(outcome);
      setStep('report');
    } catch (err) {
      setAnalysisError(
        err?.message || 'Could not analyze this photograph. Please try again.'
      );
      setStep('capture');
    }
  };

  const handleCameraCapture = (shot) => {
    setManualConfirmedHand(null);
    runAnalysis({
      url: shot.dataUrl,
      blob: shot.blob,
      sourceType: shot.sourceType || 'camera',
      pixelsMirrored: Boolean(shot.pixelsMirrored ?? shot.mirrored),
      handOverride: selectedHand,
      confirmedHand: null,
      isUploadedMirrorUncertain: false,
    });
  };

  const handleFileSelected = (file) => {
    const check = validateImageFile(file);
    if (!check.valid) {
      setUploadError(check.error);
      return;
    }
    setUploadError('');
    setManualConfirmedHand(null);
    const objectUrl = URL.createObjectURL(file);
    runAnalysis({
      url: objectUrl,
      blob: file,
      sourceType: 'upload',
      pixelsMirrored: uploadedPhotoMirrored,
      handOverride: selectedHand,
      confirmedHand: null,
      isUploadedMirrorUncertain: false,
    });
  };

  const handleManualConfirm = (hand) => {
    if (!photoPreviewUrl || !photoMeta) return;
    setSelectedHand(hand);
    setManualConfirmedHand(hand);
    runAnalysis({
      url: photoPreviewUrl,
      blob: photoBlob,
      sourceType: photoMeta.sourceType,
      pixelsMirrored: photoMeta.pixelsMirrored,
      handOverride: hand,
      confirmedHand: hand,
      isUploadedMirrorUncertain: false,
    });
  };

  const handleSave = async ({ saveReadingConsent, savePhotoConsent }) => {
    if (!analysisResult) return { error: 'No analysis available to save.' };
    return savePalm({
      analysis: analysisResult,
      imageBlob: savePhotoConsent ? photoBlob : null,
      saveReadingConsent,
      savePhotoConsent,
    });
  };

  const handleReset = () => {
    camera.stopCamera();
    setAnalysisResult(null);
    setAnalysisError('');
    setUploadError('');
    setConfirmationPrompt(null);
    setManualConfirmedHand(null);
    setPhotoBlob(null);
    setPhotoMeta(null);
    setPhotoPreviewUrl('');
    setStep('capture');
  };

  const activeStepIdx =
    step === 'setup' ? 0 : step === 'capture' ? 1 : step === 'analyzing' ? 2 : 3;

  return (
    <div className="feature-page container palm-page">
      <PageMeta
        title="Live Palm Reading"
        description="Privacy-first local palm analysis using MediaPipe hand landmarks, experimental classical ridge tracing, and structured traditional palmistry reflections."
        path="/palm-reading"
      />

      <section className="page-hero" aria-labelledby="palm-heading">
        <div className="hero-ornament" aria-hidden="true">
          <span className="ornament-line" />
          <span className="ornament-star">✦</span>
          <span className="ornament-line" />
        </div>
        <p className="page-eyebrow">Experimental Computer Vision · Local Processing</p>
        <h1 id="palm-heading" className="page-title">
          Live Palm Reading
        </h1>
        <p className="page-subtitle">
          Explore traditional palmistry with on-device hand landmark detection
          and clearly labelled experimental crease analysis. Your photographs
          never leave your device without explicit consent.
        </p>
      </section>

      <ol className="palm-stepper" aria-label="Palm reading workflow progress">
        {STEPS.map((item, idx) => (
          <li
            key={item.id}
            className={`palm-step ${idx === activeStepIdx ? 'is-current' : ''} ${
              idx < activeStepIdx ? 'is-done' : ''
            }`}
          >
            {item.label}
          </li>
        ))}
      </ol>

      {step === 'setup' && (
        <section className="palm-setup-card" aria-labelledby="palm-setup-heading">
          <div className="palm-setup-grid">
            <div>
              <h2 id="palm-setup-heading" className="insight-title">
                1. Choose Your Hand
              </h2>
              <div className="palm-hand-toggle" role="radiogroup" aria-label="Select hand to read">
                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedHand === 'left'}
                  className={`palm-hand-btn ${selectedHand === 'left' ? 'is-active' : ''}`}
                  onClick={() => {
                    setSelectedHand('left');
                    setManualConfirmedHand(null);
                  }}
                >
                  <strong>Left Hand</strong>
                  <span>Inner temperament &amp; natural tendencies</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedHand === 'right'}
                  className={`palm-hand-btn ${selectedHand === 'right' ? 'is-active' : ''}`}
                  onClick={() => {
                    setSelectedHand('right');
                    setManualConfirmedHand(null);
                  }}
                >
                  <strong>Right Hand</strong>
                  <span>Lived habits &amp; outward direction</span>
                </button>
              </div>
            </div>

            <div>
              <h3 className="insight-title">2. How to Position Your Palm</h3>
              <ul className="insight-list">
                <li>Use bright, even daylight (avoid harsh flash glare).</li>
                <li>Hold your full open palm flat facing the lens, fingers gently spread.</li>
                <li>Place your hand over a plain, contrasting background about 20–30 cm away.</li>
                <li>Keep your wrist and all five fingertips inside the frame.</li>
              </ul>
            </div>
          </div>

          <div className="palm-disclaimer-box">
            <strong>Important notice:</strong> {PALMISTRY_DISCLAIMER}
          </div>

          <div className="home-inline-actions" style={{ justifyContent: 'center', marginTop: '1.5rem' }}>
            <button
              type="button"
              className="primary-cosmic-btn"
              onClick={() => setStep('capture')}
            >
              Continue to Camera or Upload →
            </button>
          </div>
        </section>
      )}

      {step === 'capture' && (
        <section className="palm-setup-card" aria-labelledby="palm-capture-heading">
          <div className="palm-report-header">
            <div>
              <p className="feature-highlight-eyebrow">
                Selected: {selectedHand === 'left' ? 'Left Hand' : 'Right Hand'}
                {manualConfirmedHand ? ' · Manually Confirmed' : ''}
              </p>
              <h2 id="palm-capture-heading" className="insight-title">
                Capture or Upload Your Palm Photo
              </h2>
            </div>
            <button
              type="button"
              className="secondary-cosmic-btn"
              onClick={() => {
                camera.stopCamera();
                setStep('setup');
              }}
            >
              ← Change Hand
            </button>
          </div>

          {confirmationPrompt && (
            <div className="palm-confirmation-card" role="alert">
              <div className="palm-confirmation-body">
                {photoPreviewUrl && (
                  <img
                    src={photoPreviewUrl}
                    alt="Captured or uploaded palm photo awaiting hand confirmation"
                    className="palm-confirmation-thumb"
                  />
                )}
                <div>
                  <h3>Confirm Which Hand Is Shown</h3>
                  <p>{confirmationPrompt.message}</p>
                  <p className="space-muted-note">
                    Diagnostics — Raw MediaPipe:{' '}
                    <strong>{confirmationPrompt.rawDetectedLabel || 'Unavailable'}</strong>
                    {' · '}Input pixels:{' '}
                    <strong>{confirmationPrompt.pixelsMirrored ? 'Mirrored' : 'Unmirrored'}</strong>
                    {' · '}Normalized:{' '}
                    <strong>{confirmationPrompt.anatomicalHand || 'Unknown'}</strong>
                    {confirmationPrompt.exifOrientation
                      ? ` · EXIF tag ${confirmationPrompt.exifOrientation}`
                      : ' · EXIF: none'}
                  </p>
                  <div className="palm-confirmation-actions">
                    <button
                      type="button"
                      className={
                        confirmationPrompt.suggestedHand === 'left'
                          ? 'primary-cosmic-btn'
                          : 'secondary-cosmic-btn'
                      }
                      onClick={() => handleManualConfirm('left')}
                    >
                      Confirm Left Hand
                    </button>
                    <button
                      type="button"
                      className={
                        confirmationPrompt.suggestedHand === 'right'
                          ? 'primary-cosmic-btn'
                          : 'secondary-cosmic-btn'
                      }
                      onClick={() => handleManualConfirm('right')}
                    >
                      Confirm Right Hand
                    </button>
                    <button
                      type="button"
                      className="secondary-cosmic-btn"
                      onClick={handleReset}
                    >
                      Retake / Choose Another Photo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {analysisError && (
            <div className="auth-error-banner" role="alert">
              {analysisError}
            </div>
          )}

          <PalmCameraCapture
            camera={camera}
            captureMode={captureMode}
            onSelectMode={(mode) => {
              setCaptureMode(mode);
              setConfirmationPrompt(null);
            }}
            onCaptureReady={handleCameraCapture}
            onFileSelected={handleFileSelected}
            uploadedPhotoMirrored={uploadedPhotoMirrored}
            onToggleUploadedMirrored={setUploadedPhotoMirrored}
            onSwitchCamera={() => {
              setManualConfirmedHand(null);
              setConfirmationPrompt(null);
            }}
            uploadError={uploadError}
          />
        </section>
      )}

      {step === 'analyzing' && (
        <section className="palm-analyzing-card" role="status" aria-live="polite" aria-busy="true">
          <span className="celestial-spinner" aria-hidden="true">
            <span className="spinner-ring" />
            <span className="spinner-core">✦</span>
          </span>
          <h2>Analyzing your palm locally…</h2>
          <p>{progressLabel}</p>
          <p className="space-muted-note">
            Your photograph is processed strictly on this device and is never uploaded.
          </p>
        </section>
      )}

      {step === 'report' && analysisResult && (
        <PalmReportView
          analysis={analysisResult}
          imageUrl={photoPreviewUrl}
          isPersistenceConfigured={isPersistenceConfigured}
          onSave={handleSave}
          onReset={handleReset}
        />
      )}
    </div>
  );
}
