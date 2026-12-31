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
import { buildPalmistryInterpretation } from '../utils/palmistryInterpreter.js';
import { disposeHandLandmarker } from '../services/handDetectionService.js';

/**
 * Pure helper mapping the user's simple dominance answer ('yes'|'no'|'not_sure')
 * and automatically detected anatomical hand to `dominantHand` without EVER
 * assuming dominance when unsure or altering image-derived features.
 */
export function resolveDominantFromAnswer(detectedHand, answer) {
  if (answer === 'not_sure') return 'unknown';
  if (detectedHand !== 'left' && detectedHand !== 'right') return 'unknown';
  if (answer === 'yes') return detectedHand;
  if (answer === 'no') return detectedHand === 'right' ? 'left' : 'right';
  return 'unknown';
}

export default function PalmReadingPage({ detectHandFn }) {
  const camera = useCameraStream();
  const { isPersistenceConfigured, savePalm } = useUserData();

  const [step, setStep] = useState('capture'); // 'capture' | 'preview' | 'analyzing' | 'dominant' | 'report'
  const [captureMode, setCaptureMode] = useState('camera');
  const [uploadedPhotoMirrored, setUploadedPhotoMirrored] = useState(false);

  const [pendingShot, setPendingShot] = useState(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('');
  const [photoBlob, setPhotoBlob] = useState(null);

  const [uploadError, setUploadError] = useState('');
  const [analysisError, setAnalysisError] = useState('');
  const [progressLabel, setProgressLabel] = useState('');

  // Immutable image-derived analysis stored BEFORE the dominance question is answered.
  const [baseAnalysis, setBaseAnalysis] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);

  useEffect(
    () => () => {
      camera.stopCamera();
      disposeHandLandmarker();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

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
  }) => {
    setPhotoPreviewUrl(url);
    setPhotoBlob(blob);
    setBaseAnalysis(null);
    setAnalysisResult(null);
    setAnalysisError('');
    setUploadError('');
    setStep('analyzing');
    setProgressLabel('Checking photo & reading palm…');

    try {
      const decoded = await readImageDataFromUrl(url, {
        maxDim: 960,
        fileBlob: blob,
      });

      const outcome = await analyzePalmPhotograph({
        imageElement: decoded.imageElement,
        imageData: decoded.imageData,
        selectedHand: null,
        dominantHand: 'unknown',
        sourceType,
        pixelsMirrored,
        exifOrientation: decoded.exifOrientation,
        imageOrientationApplied: decoded.imageOrientationApplied,
        isUploadedMirrorUncertain: false,
        manualConfirmedHand: null,
        requireHandVerification: false,
        allowLowConfidenceAnalysis: true,
        detectHandFn,
        onProgress: (_phase, label) => setProgressLabel(label),
      });

      if (!outcome.success) {
        setAnalysisError(outcome.error);
        setStep('capture');
        return;
      }

      setBaseAnalysis(outcome);
      setStep('dominant');
    } catch (err) {
      setAnalysisError(
        err?.message || 'Could not analyze this photograph. Please try again.'
      );
      setStep('capture');
    }
  };

  const handleDominantAnswer = (answer) => {
    if (!baseAnalysis) return;

    const detectedHand = baseAnalysis.handIdentity?.detectedHand || 'unknown';
    const resolvedDominant = resolveDominantFromAnswer(detectedHand, answer);
    const updatedIdentity = {
      ...baseAnalysis.handIdentity,
      dominantHand: resolvedDominant,
      dominantAnswer: answer,
    };

    // Re-run ONLY interpretation using the EXACT SAME immutable image-derived results.
    const interpretation = buildPalmistryInterpretation({
      selectedHand: baseAnalysis.confirmedHand || baseAnalysis.selectedHand,
      confirmedHand: baseAnalysis.confirmedHand || baseAnalysis.selectedHand,
      dominantHand: resolvedDominant,
      handIdentity: updatedIdentity,
      handShape: baseAnalysis.handShape,
      mounts: baseAnalysis.mounts,
      lineExtraction: baseAnalysis.lineExtraction,
      qualityReport: baseAnalysis.qualityReport,
      qualityDowngrade: baseAnalysis.metadata?.qualityDowngrade,
    });

    setAnalysisResult({
      ...baseAnalysis,
      dominantHand: resolvedDominant,
      dominantAnswer: answer,
      handIdentity: updatedIdentity,
      detection: {
        ...baseAnalysis.detection,
        dominantHand: resolvedDominant,
      },
      metadata: {
        ...baseAnalysis.metadata,
        dominantHand: resolvedDominant,
        dominantAnswer: answer,
      },
      interpretation,
    });
    setStep('report');
  };

  const handleCameraCapture = (shot) => {
    setAnalysisError('');
    setUploadError('');
    setPendingShot(shot);
    setPhotoPreviewUrl(shot.dataUrl);
    setPhotoBlob(shot.blob);
    setStep('preview');
  };

  const handleContinuePreview = () => {
    if (!pendingShot) return;
    const shot = pendingShot;
    setPendingShot(null);
    runAnalysis({
      url: shot.dataUrl,
      blob: shot.blob,
      sourceType: shot.sourceType || 'camera',
      pixelsMirrored: Boolean(shot.pixelsMirrored ?? shot.mirrored),
    });
  };

  const handleRetake = async () => {
    setPendingShot(null);
    setPhotoBlob(null);
    setPhotoPreviewUrl('');
    setAnalysisError('');
    setStep('capture');
    if (captureMode === 'camera' && camera.isSupported) {
      await camera.startCamera();
    }
  };

  const handleFileSelected = (file) => {
    const check = validateImageFile(file);
    if (!check.valid) {
      setUploadError(check.error);
      return;
    }
    setUploadError('');
    const objectUrl = URL.createObjectURL(file);
    runAnalysis({
      url: objectUrl,
      blob: file,
      sourceType: 'upload',
      pixelsMirrored: uploadedPhotoMirrored,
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
    setPendingShot(null);
    setBaseAnalysis(null);
    setAnalysisResult(null);
    setAnalysisError('');
    setUploadError('');
    setPhotoBlob(null);
    setPhotoPreviewUrl('');
    setStep('capture');
  };

  return (
    <div className="feature-page container palm-page">
      <PageMeta
        title="Palm Reader"
        description="Private on-device palm reading with automatic hand detection and reflective traditional palmistry insights."
        path="/palm-reading"
      />

      <section className="app-page-head" aria-labelledby="palm-heading">
        <p className="page-eyebrow">Private · On-Device</p>
        <h1 id="palm-heading" className="app-page-title">
          Palm Reader
        </h1>
        <p className="app-page-sub">
          Even light · Open palm · Plain background. Photos stay on your device unless saved.
        </p>
      </section>

      {step === 'capture' && (
        <section className="palm-setup-card palm-compact-card" aria-label="Capture or upload palm photograph">
          {analysisError && (
            <div className="auth-error-banner" role="alert">
              {analysisError}
            </div>
          )}

          <PalmCameraCapture
            camera={camera}
            captureMode={captureMode}
            onSelectMode={setCaptureMode}
            onCaptureReady={handleCameraCapture}
            onFileSelected={handleFileSelected}
            uploadedPhotoMirrored={uploadedPhotoMirrored}
            onToggleUploadedMirrored={setUploadedPhotoMirrored}
            detectHandFn={detectHandFn}
            uploadError={uploadError}
          />
        </section>
      )}

      {step === 'preview' && photoPreviewUrl && (
        <section className="palm-preview-card" aria-labelledby="palm-preview-heading">
          <h2 id="palm-preview-heading" className="palm-prompt-title">
            Review your photo
          </h2>
          <p className="palm-prompt-sub">
            Make sure your palm and main lines are clear and in focus.
          </p>
          <div className="palm-preview-frame">
            <img
              src={photoPreviewUrl}
              alt="Captured palm photograph preview"
              className="palm-preview-img"
            />
          </div>
          <div className="palm-preview-actions">
            <button
              type="button"
              className="secondary-cosmic-btn"
              onClick={handleRetake}
            >
              Retake
            </button>
            <button
              type="button"
              className="primary-cosmic-btn"
              onClick={handleContinuePreview}
            >
              Continue
            </button>
          </div>
        </section>
      )}

      {step === 'analyzing' && (
        <section className="palm-analyzing-card" role="status" aria-live="polite" aria-busy="true">
          <span className="celestial-spinner" aria-hidden="true">
            <span className="spinner-ring" />
            <span className="spinner-core">✦</span>
          </span>
          <h2>Reading your palm…</h2>
          <p>{progressLabel}</p>
        </section>
      )}

      {step === 'dominant' && baseAnalysis && (
        <section className="palm-dominant-prompt-card" aria-labelledby="dominant-q-heading">
          {photoPreviewUrl && (
            <img
              src={photoPreviewUrl}
              alt="Your captured palm photograph"
              className="palm-prompt-thumb"
            />
          )}
          <h2 id="dominant-q-heading" className="palm-prompt-title">
            Is this your dominant hand?
          </h2>
          <p className="palm-prompt-sub">
            Used only for traditional interpretation—your palm scan stays unchanged.
          </p>

          <div className="palm-yn-group" role="group" aria-label="Is this your dominant hand?">
            <button
              type="button"
              className="primary-cosmic-btn palm-yn-btn"
              onClick={() => handleDominantAnswer('yes')}
            >
              Yes
            </button>
            <button
              type="button"
              className="secondary-cosmic-btn palm-yn-btn"
              onClick={() => handleDominantAnswer('no')}
            >
              No
            </button>
            <button
              type="button"
              className="secondary-cosmic-btn palm-yn-btn"
              onClick={() => handleDominantAnswer('not_sure')}
            >
              Not sure
            </button>
          </div>

          <button
            type="button"
            className="palm-retake-link"
            onClick={handleReset}
          >
            Choose a different photo
          </button>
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
