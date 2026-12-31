import { assessImageQuality } from './palmImageQuality.js';
import {
  classifyHandShape,
  locateMajorMounts,
  validateHandPosition,
} from './handGeometry.js';
import { extractPalmLines } from './palmLineExtractor.js';
import { buildPalmistryInterpretation } from './palmistryInterpreter.js';
import { assessPalmSide } from './palmSideValidator.js';
import {
  buildHandIdentityRecord,
  normalizeDominantHand,
  readJpegExifOrientation,
} from './palmOrientation.js';
import { detectHandInImage } from '../services/handDetectionService.js';

/**
 * Orchestrates the complete local palm-reading analysis pipeline.
 * Accepts optional dependency overrides (`detectHandFn`) so automated unit and
 * integration tests can exercise every branch without real WASM/GPU models.
 */
export async function analyzePalmPhotograph({
  imageElement,
  imageData,
  selectedHand,
  dominantHand = 'unknown',
  sourceType = 'upload',
  mirrored = false,
  pixelsMirrored,
  exifOrientation = null,
  imageOrientationApplied = true,
  isUploadedMirrorUncertain = false,
  manualConfirmedHand = null,
  requireHandVerification = false,
  allowLowConfidenceAnalysis = false,
  detectHandFn = detectHandInImage,
  onProgress,
}) {
  if (!imageElement || !imageData) {
    throw new Error('A valid palm photograph is required before analysis.');
  }

  const effectivePixelsMirrored =
    typeof pixelsMirrored === 'boolean' ? pixelsMirrored : Boolean(mirrored);

  onProgress?.('quality', 'Checking lighting, exposure, and focus…');
  const qualityReport = assessImageQuality(imageData);

  // Gate severely dark, overexposed, or severely blurry photographs so noise is
  // never turned into confident-sounding palm-line readings.
  const isSeverelyDark = qualityReport.meanLuminance < 45;
  const isSeverelyBright = qualityReport.meanLuminance > 235;
  const isSeverelyBlurry =
    qualityReport.sharpnessStatus === 'blurry' && qualityReport.laplacianVariance < 18;

  if (isSeverelyDark || isSeverelyBright || isSeverelyBlurry) {
    const reason = isSeverelyDark
      ? 'This photograph is too dark to read palm creases reliably. Retake it in bright, even daylight.'
      : isSeverelyBright
      ? 'This photograph is severely overexposed and washes out palm creases. Reduce flash/glare and retake.'
      : 'This photograph appears too blurry or uniform to detect genuine palm creases. Hold steady and retake in sharper focus.';

    return {
      success: false,
      stage: 'image_quality',
      status: 'retake_recommended',
      error: reason,
      qualityReport,
      detection: null,
    };
  }

  // Reserve hard global `qualityDowngrade` strictly for severe exposure issues
  // or extreme global blur (< 22 Laplacian variance) to avoid double-penalizing
  // crisp palm creases sitting against smooth backgrounds or mild portrait softness;
  // per-line local sharpness & SNR already score each crease independently.
  const qualityDowngrade =
    qualityReport.lightingStatus === 'too_dark' ||
    qualityReport.lightingStatus === 'too_bright' ||
    (qualityReport.sharpnessStatus === 'blurry' && qualityReport.laplacianVariance < 22);

  onProgress?.('hand', 'Detecting hand landmarks locally…');
  const detection = await detectHandFn(imageElement);
  const handCount =
    typeof detection.handCount === 'number'
      ? detection.handCount
      : detection.detected && detection.landmarks
      ? 1
      : 0;

  if (!detection.detected || !detection.landmarks || handCount === 0) {
    return {
      success: false,
      stage: 'hand_detection',
      status: 'no_hand',
      error:
        'No clear open hand was detected in this image. Show your full palm flat against a plain, well-lit background and try again.',
      qualityReport,
      detection: {
        ...detection,
        handCount: 0,
      },
    };
  }

  if (handCount > 1) {
    return {
      success: false,
      stage: 'multiple_hands',
      status: 'multiple_hands',
      error: `Multiple hands (${handCount}) were detected in this frame. Please show only one open palm at a time.`,
      qualityReport,
      detection: {
        ...detection,
        handCount,
      },
    };
  }

  const positionCheck = validateHandPosition({
    landmarks: detection.landmarks,
    selectedHand,
    detectedLabel: detection.detectedLabel,
    detectionScore: detection.detectionScore,
    pixelsMirrored: effectivePixelsMirrored,
    sourceType,
    exifOrientation,
    isUploadedMirrorUncertain,
    handCount,
    manualConfirmedHand,
  });

  const safeDominantHand = normalizeDominantHand(dominantHand);
  const canProceedWithUncertainHand =
    allowLowConfidenceAnalysis &&
    positionCheck.needsConfirmation &&
    (positionCheck.status === 'low_confidence' ||
      positionCheck.status === 'unknown_label' ||
      positionCheck.status === 'orientation_uncertain');

  if (!positionCheck.valid && !canProceedWithUncertainHand) {
    const isConfirmationStep = Boolean(positionCheck.needsConfirmation);
    const pendingIdentity = buildHandIdentityRecord({
      normalized: positionCheck.normalizedHandedness,
      confirmedHand: null,
      dominantHand: safeDominantHand,
      manualCorrectionApplied: false,
      verificationStatus: 'pending',
    });
    return {
      success: false,
      stage: isConfirmationStep ? 'hand_confirmation' : 'hand_position',
      status: positionCheck.status,
      needsConfirmation: isConfirmationStep,
      suggestedHand: positionCheck.confirmation?.suggestedHand || null,
      conflict: Boolean(positionCheck.confirmation?.conflict),
      error: positionCheck.issues[0],
      issues: positionCheck.issues,
      qualityReport,
      handIdentity: pendingIdentity,
      detection: {
        ...detection,
        handCount,
        rawDetectedLabel: detection.detectedLabel || null,
        detectedHand: pendingIdentity.detectedHand,
        anatomicalHand: positionCheck.anatomicalHand,
        sourceType,
        pixelsMirrored: effectivePixelsMirrored,
        exifOrientation,
      },
      normalizedHandedness: positionCheck.normalizedHandedness,
      positionCheck,
    };
  }

  // When explicit verification is enabled (live UI flow) and the user hasn't yet
  // verified the detected hand for this photograph, pause and ask explicitly.
  if (
    requireHandVerification &&
    manualConfirmedHand !== 'left' &&
    manualConfirmedHand !== 'right' &&
    (positionCheck.anatomicalHand === 'left' || positionCheck.anatomicalHand === 'right')
  ) {
    const detectedLabelUpper = positionCheck.anatomicalHand.toUpperCase();
    const pendingIdentity = buildHandIdentityRecord({
      normalized: positionCheck.normalizedHandedness,
      confirmedHand: null,
      dominantHand: safeDominantHand,
      manualCorrectionApplied: false,
      verificationStatus: 'pending',
    });
    return {
      success: false,
      stage: 'hand_confirmation',
      status: 'awaiting_verification',
      needsConfirmation: true,
      suggestedHand: positionCheck.anatomicalHand,
      conflict: false,
      error: `We detected your ${detectedLabelUpper} hand (${Math.round(
        (detection.detectionScore || 0) * 100
      )}% confidence). Is this the hand shown in your photograph?`,
      issues: [],
      qualityReport,
      handIdentity: pendingIdentity,
      detection: {
        ...detection,
        handCount,
        rawDetectedLabel: detection.detectedLabel || null,
        detectedHand: pendingIdentity.detectedHand,
        anatomicalHand: positionCheck.anatomicalHand,
        sourceType,
        pixelsMirrored: effectivePixelsMirrored,
        exifOrientation,
      },
      normalizedHandedness: positionCheck.normalizedHandedness,
      positionCheck,
    };
  }

  const confirmedHand = canProceedWithUncertainHand
    ? positionCheck.anatomicalHand || null
    : positionCheck.effectiveHand || manualConfirmedHand || selectedHand;

  const isManualCorrection = Boolean(
    manualConfirmedHand &&
      (positionCheck.anatomicalHand === 'left' ||
        positionCheck.anatomicalHand === 'right') &&
      manualConfirmedHand !== positionCheck.anatomicalHand
  );

  const handIdentity = buildHandIdentityRecord({
    normalized: positionCheck.normalizedHandedness,
    confirmedHand,
    dominantHand: safeDominantHand,
    manualCorrectionApplied: isManualCorrection,
    verificationStatus: canProceedWithUncertainHand
      ? 'auto_uncertain'
      : undefined,
  });

  // Handedness-independent palm-side vs. back-of-hand check BEFORE line extraction
  onProgress?.('palm_side', 'Verifying palm side is facing the camera…');
  const palmSide = assessPalmSide({
    imageData,
    landmarks: detection.landmarks,
  });

  if (palmSide.side === 'dorsal') {
    return {
      success: false,
      stage: 'palm_side',
      status: 'dorsal_detected',
      error: palmSide.reason,
      palmSide,
      qualityReport,
      detection: {
        ...detection,
        handCount,
        rawDetectedLabel: detection.detectedLabel || null,
        anatomicalHand: positionCheck.anatomicalHand,
        sourceType,
        pixelsMirrored: effectivePixelsMirrored,
        exifOrientation,
      },
    };
  }

  // Image analysis uses ONLY imageData & landmarks — NEVER selectedHand, confirmedHand, or dominantHand.
  onProgress?.('features', 'Analyzing palm geometry and multi-scale crease ridges…');
  const handShape = classifyHandShape(detection.landmarks);
  const mounts = locateMajorMounts(detection.landmarks);
  const lineExtraction = extractPalmLines({
    imageData,
    landmarks: detection.landmarks,
    qualityDowngrade,
  });

  onProgress?.('interpretation', 'Preparing feature-based palmistry reflections…');
  const interpretation = buildPalmistryInterpretation({
    selectedHand: confirmedHand,
    confirmedHand,
    dominantHand: safeDominantHand,
    handIdentity,
    handShape,
    mounts,
    lineExtraction,
    qualityReport,
    qualityDowngrade,
  });

  return {
    success: true,
    selectedHand: confirmedHand,
    confirmedHand,
    dominantHand: safeDominantHand,
    handIdentity,
    palmSide,
    qualityReport,
    detection: {
      detected: true,
      handCount,
      detectedHand: handIdentity.detectedHand,
      confirmedHand: handIdentity.confirmedHand,
      dominantHand: handIdentity.dominantHand,
      anatomicalHand: positionCheck.anatomicalHand,
      rawDetectedLabel: detection.detectedLabel || null,
      detectionScore: detection.detectionScore,
      confidenceLevel: positionCheck.normalizedHandedness?.confidenceLevel || 'unknown',
      manualConfirmation: Boolean(manualConfirmedHand),
      manualCorrectionApplied: handIdentity.manualCorrectionApplied,
      mismatchDetected: handIdentity.mismatchDetected,
      verificationStatus: handIdentity.verificationStatus,
      uncertaintyNote: handIdentity.uncertaintyNote,
      manualConfirmationPreserved: Boolean(
        positionCheck.confirmation?.manualConfirmationPreserved
      ),
      sourceType,
      pixelsMirrored: effectivePixelsMirrored,
      mirrored: effectivePixelsMirrored,
      exifOrientation,
      imageOrientationApplied: Boolean(imageOrientationApplied),
      orientationReasoning: positionCheck.normalizedHandedness?.reasoning || '',
      landmarks: detection.landmarks,
    },
    handShape,
    mounts,
    lineExtraction,
    interpretation,
    metadata: {
      analyzedAt: new Date().toISOString(),
      handModel: 'MediaPipe HandLandmarker (Apache-2.0, numHands: 2)',
      lineMethod: lineExtraction.method,
      lineMethodExperimental: true,
      patchSize: lineExtraction.patchSize,
      qualityDowngrade,
      palmSideStatus: palmSide.side,
      palmSideConfidence: palmSide.confidence,
      sourceType,
      pixelsMirrored: effectivePixelsMirrored,
      exifOrientation,
      imageOrientationApplied: Boolean(imageOrientationApplied),
      manualConfirmation: Boolean(manualConfirmedHand),
      manualCorrectionApplied: handIdentity.manualCorrectionApplied,
      mismatchDetected: handIdentity.mismatchDetected,
      verificationStatus: handIdentity.verificationStatus,
      detectedHand: handIdentity.detectedHand,
      confirmedHand: handIdentity.confirmedHand,
      dominantHand: handIdentity.dominantHand,
      rawDetectedLabel: handIdentity.rawDetectedLabel,
      uncertaintyNote: handIdentity.uncertaintyNote,
      handednessReasoning: positionCheck.normalizedHandedness?.reasoning || '',
      imageDimensions: {
        width: imageData.width,
        height: imageData.height,
      },
    },
  };
}

/**
 * Loads an image URL (and optional original File/Blob) into a normalized canvas
 * and RGBA ImageData without rotating or flipping the image twice.
 *
 * - Reads JPEG EXIF Orientation tag (1..8) for audit metadata & mirror detection.
 * - Uses `createImageBitmap(blob, { imageOrientation: 'from-image' })` where
 *   supported, falling back to browser-decoded `<img>` (`image-orientation: from-image`
 *   in modern browsers), and reports `imageOrientationApplied: true`.
 */
export async function readImageDataFromUrl(srcUrl, optionsOrMaxDim = 960) {
  const opts =
    typeof optionsOrMaxDim === 'number'
      ? { maxDim: optionsOrMaxDim, fileBlob: null }
      : { maxDim: 960, fileBlob: null, ...optionsOrMaxDim };
  const { maxDim, fileBlob } = opts;

  let exifOrientation = null;
  if (fileBlob && typeof fileBlob.arrayBuffer === 'function') {
    const mime = String(fileBlob.type || '').toLowerCase();
    if (mime === 'image/jpeg' || mime === 'image/jpg' || mime === '') {
      try {
        const buffer = await fileBlob.arrayBuffer();
        exifOrientation = readJpegExifOrientation(buffer);
      } catch {
        exifOrientation = null;
      }
    }
  }

  let drawable = null;
  let naturalW = 0;
  let naturalH = 0;
  let cleanupBitmap = null;

  if (fileBlob && typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(fileBlob, {
        imageOrientation: 'from-image',
      });
      drawable = bitmap;
      naturalW = bitmap.width;
      naturalH = bitmap.height;
      cleanupBitmap = () => {
        try {
          bitmap.close?.();
        } catch {
          // Ignore close errors.
        }
      };
    } catch {
      drawable = null;
    }
  }

  if (!drawable) {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode the selected image file.'));
      el.src = srcUrl;
    });
    drawable = img;
    naturalW = img.naturalWidth || img.width;
    naturalH = img.naturalHeight || img.height;
  }

  const scale = Math.min(1, maxDim / Math.max(naturalW, naturalH, 1));
  const width = Math.max(1, Math.round(naturalW * scale));
  const height = Math.max(1, Math.round(naturalH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    cleanupBitmap?.();
    throw new Error('Canvas 2D context is unavailable in this browser.');
  }
  ctx.drawImage(drawable, 0, 0, width, height);
  cleanupBitmap?.();

  return {
    imageElement: canvas,
    imageData: ctx.getImageData(0, 0, width, height),
    width,
    height,
    exifOrientation,
    imageOrientationApplied: true,
  };
}
