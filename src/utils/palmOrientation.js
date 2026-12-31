/**
 * Unified Image Orientation & Handedness Normalization Layer.
 *
 * Verified against installed `@mediapipe/tasks-vision@1.5.0` (`vision.d.ts`):
 * - MediaPipe `HandLandmarkerResult.handedness` returns `"Left"` / `"Right"`
 *   (deprecated alias `.handednesses`).
 * - Exact documented contract (`vision.d.ts`, `HandLandmarkerResult.handedness`):
 *     "Note: Left and Right handedness correspond to the subject's hands, not the
 *      viewer. Passing a horizontally mirrored image will invert these outputs."
 * - Therefore:
 *     - When the ACTUAL pixel buffer passed into `detect()` is UNMIRRORED
 *       (raw `video` pixels drawn to canvas without `scale(-1, 1)`, rear camera
 *       captures, standard unmirrored gallery uploads): preserve MediaPipe's label
 *       (`"Right"` -> anatomical `'right'`, `"Left"` -> anatomical `'left'`).
 *     - When the ACTUAL pixel buffer passed into `detect()` IS horizontally
 *       mirrored (saved mirror selfie uploads, flipped canvases): invert MediaPipe's
 *       label (`"Left"` -> anatomical `'right'`, `"Right"` -> anatomical `'left'`).
 *
 * IMPORTANT: CSS `transform: scaleX(-1)` on a `<video>` preview does NOT mirror
 * the underlying frame drawn by `ctx.drawImage(video, ...)`. Always pass the
 * orientation of the ACTUAL pixel buffer sent to MediaPipe — never the CSS preview.
 */

export const HANDEDNESS_CONFIDENCE_THRESHOLD = 0.65;

/**
 * Standard JPEG EXIF Orientation tag (0x0112) definitions.
 */
export const EXIF_ORIENTATIONS = Object.freeze({
  1: { rotationDeg: 0, mirrored: false, label: 'Normal (0°)' },
  2: { rotationDeg: 0, mirrored: true, label: 'Flipped horizontally' },
  3: { rotationDeg: 180, mirrored: false, label: 'Rotated 180°' },
  4: { rotationDeg: 180, mirrored: true, label: 'Rotated 180° & flipped' },
  5: { rotationDeg: 90, mirrored: true, label: 'Transposed (90° CW & flipped)' },
  6: { rotationDeg: 90, mirrored: false, label: 'Rotated 90° CW' },
  7: { rotationDeg: 270, mirrored: true, label: 'Transverse (270° CW & flipped)' },
  8: { rotationDeg: 270, mirrored: false, label: 'Rotated 270° CW' },
});

/**
 * Reads JPEG EXIF Orientation tag (1..8) directly from an ArrayBuffer with zero
 * external dependencies. Returns `null` for non-JPEGs, absent EXIF segments, or
 * malformed buffers without throwing.
 */
export function readJpegExifOrientation(arrayBuffer) {
  if (!arrayBuffer || arrayBuffer.byteLength < 12) return null;

  const view = new DataView(arrayBuffer);
  // JPEG Start Of Image (SOI) marker
  if (view.getUint16(0, false) !== 0xffd8) return null;

  let offset = 2;
  const maxOffset = view.byteLength;

  while (offset + 4 <= maxOffset) {
    const marker = view.getUint16(offset, false);
    offset += 2;

    // Stop scanning at Start Of Scan (SOS) or End Of Image (EOI)
    if (marker === 0xffda || marker === 0xffd9) break;
    if (marker === 0xff01 || (marker >= 0xffd0 && marker <= 0xffd7)) continue;

    if (offset + 2 > maxOffset) break;
    const segmentLength = view.getUint16(offset, false);
    if (segmentLength < 2 || offset + segmentLength > maxOffset) break;

    // APP1 marker containing "Exif\0\0"
    if (marker === 0xffe1 && segmentLength >= 10) {
      const exifHeader = view.getUint32(offset + 2, false);
      const exifPad = view.getUint16(offset + 6, false);
      if (exifHeader === 0x45786966 && exifPad === 0x0000) {
        const tiffStart = offset + 8;
        if (tiffStart + 8 > maxOffset) return null;

        const endianMark = view.getUint16(tiffStart, false);
        const littleEndian = endianMark === 0x4949; // "II"
        if (!littleEndian && endianMark !== 0x4d4d) return null; // "MM"

        const tiffMagic = view.getUint16(tiffStart + 2, littleEndian);
        if (tiffMagic !== 0x002a) return null;

        const firstIfdOffset = view.getUint32(tiffStart + 4, littleEndian);
        const ifdStart = tiffStart + firstIfdOffset;
        if (ifdStart + 2 > maxOffset) return null;

        const entryCount = view.getUint16(ifdStart, littleEndian);
        for (let i = 0; i < entryCount; i += 1) {
          const entryOffset = ifdStart + 2 + i * 12;
          if (entryOffset + 12 > maxOffset) return null;

          const tag = view.getUint16(entryOffset, littleEndian);
          if (tag === 0x0112) {
            const val = view.getUint16(entryOffset + 8, littleEndian);
            return val >= 1 && val <= 8 ? val : null;
          }
        }
        return null;
      }
    }

    offset += segmentLength;
  }

  return null;
}

/**
 * Classifies MediaPipe handedness confidence qualitatively (non-calibrated).
 */
export function getHandednessConfidenceLevel(score) {
  if (typeof score !== 'number' || !Number.isFinite(score) || score <= 0) {
    return 'unknown';
  }
  if (score >= 0.85) return 'high';
  if (score >= HANDEDNESS_CONFIDENCE_THRESHOLD) return 'moderate';
  return 'low';
}

/**
 * Single authoritative handedness-normalization function.
 * Never infers handedness from screen x-position.
 *
 * Returns:
 *   anatomicalHand: 'left' | 'right' | 'unknown'
 *   status: 'ok' | 'no_hand' | 'multiple_hands' | 'low_confidence' | 'unknown_label' | 'orientation_uncertain'
 */
export function normalizeImageHandedness({
  sourceType = 'upload', // 'front_camera' | 'rear_camera' | 'camera' | 'upload'
  detectedLabel = null,
  handednessScore = 0,
  pixelsMirrored = false,
  exifOrientation = null,
  isUploadedMirrorUncertain = false,
  handCount = 1,
} = {}) {
  const safeScore =
    typeof handednessScore === 'number' && Number.isFinite(handednessScore)
      ? Math.round(handednessScore * 1000) / 1000
      : 0;
  const confidenceLevel = getHandednessConfidenceLevel(safeScore);
  const rawDetectedLabel =
    typeof detectedLabel === 'string' && detectedLabel.trim()
      ? detectedLabel.trim()
      : null;
  const rawLabel = rawDetectedLabel ? rawDetectedLabel.toLowerCase() : '';
  const exifInfo = exifOrientation ? EXIF_ORIENTATIONS[exifOrientation] || null : null;

  if (handCount === 0) {
    return {
      anatomicalHand: 'unknown',
      rawLabel: null,
      confidence: 0,
      confidenceLevel: 'unknown',
      status: 'no_hand',
      sourceType,
      pixelsMirrored: Boolean(pixelsMirrored),
      exifOrientation: exifOrientation || null,
      exifContainsMirror: Boolean(exifInfo?.mirrored),
      reasoning: 'No hand was detected in the image.',
    };
  }

  if (handCount > 1) {
    return {
      anatomicalHand: 'unknown',
      rawLabel: rawLabel || null,
      confidence: safeScore,
      confidenceLevel,
      status: 'multiple_hands',
      sourceType,
      pixelsMirrored: Boolean(pixelsMirrored),
      exifOrientation: exifOrientation || null,
      exifContainsMirror: Boolean(exifInfo?.mirrored),
      reasoning: `Multiple hands (${handCount}) were detected in the frame. Please show only one open palm at a time.`,
    };
  }

  if (rawLabel !== 'left' && rawLabel !== 'right') {
    return {
      anatomicalHand: 'unknown',
      rawLabel: null,
      confidence: safeScore,
      confidenceLevel: 'unknown',
      status: 'unknown_label',
      sourceType,
      pixelsMirrored: Boolean(pixelsMirrored),
      exifOrientation: exifOrientation || null,
      exifContainsMirror: Boolean(exifInfo?.mirrored),
      reasoning: 'Handedness could not be determined from the detection output. Please confirm manually.',
    };
  }

  // Only reject low confidence when a positive score is actually provided below threshold.
  // (Score 0 means unavailable/missing confidence, also treated as uncertain.)
  if (safeScore < HANDEDNESS_CONFIDENCE_THRESHOLD) {
    return {
      anatomicalHand: 'unknown',
      rawLabel,
      confidence: safeScore,
      confidenceLevel,
      status: 'low_confidence',
      sourceType,
      pixelsMirrored: Boolean(pixelsMirrored),
      exifOrientation: exifOrientation || null,
      exifContainsMirror: Boolean(exifInfo?.mirrored),
      reasoning:
        safeScore > 0
          ? `Handedness confidence is low (${Math.round(safeScore * 100)}%). Please confirm whether this is your left or right hand.`
          : 'Handedness confidence score is unavailable. Please confirm whether this is your left or right hand.',
    };
  }

  // Normalize strictly using @mediapipe/tasks-vision@1.5.0's documented contract
  // and the ACTUAL pixel buffer orientation sent to MediaPipe:
  // - pixelsMirrored === false -> preserve MediaPipe's subject-relative label
  // - pixelsMirrored === true  -> invert MediaPipe's label (mirrored pixels invert it)
  const effectiveMirrored = Boolean(pixelsMirrored);
  const anatomicalHand = effectiveMirrored
    ? rawLabel === 'left'
      ? 'right'
      : 'left'
    : rawLabel;

  // For uploaded photos with ambiguous mirror state (e.g., EXIF mirror tag present),
  // keep the computed suggestion but flag orientation uncertainty so the user can confirm.
  if (sourceType === 'upload' && (isUploadedMirrorUncertain || exifInfo?.mirrored)) {
    return {
      anatomicalHand,
      rawLabel,
      rawDetectedLabel,
      confidence: safeScore,
      confidenceLevel,
      status: 'orientation_uncertain',
      sourceType,
      pixelsMirrored: effectiveMirrored,
      exifOrientation: exifOrientation || null,
      exifContainsMirror: Boolean(exifInfo?.mirrored),
      reasoning: exifInfo?.mirrored
        ? `This image carries EXIF orientation ${exifOrientation} (${exifInfo.label}), which includes a horizontal flip. Please confirm whether this is your ${anatomicalHand} hand.`
        : `Uploaded photos may be saved mirrored or unmirrored depending on your device. Please confirm whether this is your ${anatomicalHand} hand.`,
    };
  }

  const sourceLabel =
    sourceType === 'front_camera'
      ? 'front camera (unmirrored frame)'
      : sourceType === 'rear_camera'
      ? 'rear camera (unmirrored frame)'
      : sourceType === 'camera'
      ? 'camera (unmirrored frame)'
      : effectiveMirrored
      ? 'uploaded photo (marked horizontally flipped)'
      : 'uploaded photo (unmirrored)';

  return {
    anatomicalHand,
    rawLabel,
    rawDetectedLabel,
    confidence: safeScore,
    confidenceLevel,
    status: 'ok',
    sourceType,
    pixelsMirrored: effectiveMirrored,
    exifOrientation: exifOrientation || null,
    exifContainsMirror: Boolean(exifInfo?.mirrored),
    reasoning: `Normalized MediaPipe "${rawDetectedLabel}" from ${sourceLabel} to anatomical ${anatomicalHand} hand (${Math.round(
      safeScore * 100
    )}% score).`,
  };
}

export const DOMINANT_HAND_OPTIONS = Object.freeze([
  'unknown',
  'right',
  'left',
  'ambidextrous',
]);

/**
 * Normalizes dominant hand preference independently of the photographed hand.
 */
export function normalizeDominantHand(value) {
  const clean = String(value || '').trim().toLowerCase();
  if (DOMINANT_HAND_OPTIONS.includes(clean)) return clean;
  return 'unknown';
}

/**
 * Constructs a single, immutable hand-identity provenance record keeping the
 * three independent concepts strictly separate:
 *   1. detectedHand   — MediaPipe normalized anatomical hand ('left'|'right'|'unknown')
 *   2. confirmedHand  — User-verified photographed hand ('left'|'right'|null)
 *   3. dominantHand   — User's everyday handedness ('right'|'left'|'ambidextrous'|'unknown')
 */
export function buildHandIdentityRecord({
  normalized,
  confirmedHand = null,
  dominantHand = 'unknown',
  manualCorrectionApplied = false,
  verificationStatus = null,
} = {}) {
  const detectedHand =
    normalized?.anatomicalHand === 'left' || normalized?.anatomicalHand === 'right'
      ? normalized.anatomicalHand
      : 'unknown';
  const safeConfirmed =
    confirmedHand === 'left' || confirmedHand === 'right' ? confirmedHand : null;
  const safeDominant = normalizeDominantHand(dominantHand);
  const mismatchDetected = Boolean(
    safeConfirmed && detectedHand !== 'unknown' && safeConfirmed !== detectedHand
  );
  const corrected = Boolean(manualCorrectionApplied || mismatchDetected);

  let derivedStatus = verificationStatus;
  if (!derivedStatus) {
    if (!safeConfirmed) {
      derivedStatus = 'pending';
    } else if (mismatchDetected) {
      derivedStatus = 'verified_override';
    } else if (
      detectedHand === 'unknown' ||
      normalized?.status === 'low_confidence' ||
      normalized?.status === 'unknown_label' ||
      normalized?.status === 'orientation_uncertain'
    ) {
      derivedStatus = 'verified_uncertain';
    } else {
      derivedStatus = 'verified_match';
    }
  }

  let uncertaintyNote = null;
  if (mismatchDetected) {
    uncertaintyNote = `User confirmed ${safeConfirmed} hand, which differs from automatic detection (${detectedHand}, ${Math.round(
      (normalized?.confidence || 0) * 100
    )}%). Both values are preserved.`;
  } else if (normalized?.status === 'low_confidence') {
    uncertaintyNote =
      normalized.confidence > 0
        ? `Automatic handedness confidence was low (${Math.round(
            normalized.confidence * 100
          )}%); relying on user-confirmed hand.`
        : 'Automatic handedness confidence was unavailable; relying on user-confirmed hand.';
  } else if (normalized?.status === 'orientation_uncertain') {
    uncertaintyNote =
      normalized.reasoning ||
      'Image mirror orientation was uncertain; relying on user-confirmed hand.';
  } else if (normalized?.status === 'unknown_label' || detectedHand === 'unknown') {
    uncertaintyNote =
      'Automatic hand classification was unavailable; relying on user-confirmed hand.';
  }

  return {
    detectedHand,
    detectedConfidence: normalized?.confidence ?? 0,
    detectedConfidenceLevel: normalized?.confidenceLevel || 'unknown',
    rawDetectedLabel: normalized?.rawDetectedLabel || null,
    confirmedHand: safeConfirmed,
    dominantHand: safeDominant,
    manualCorrectionApplied: corrected,
    mismatchDetected,
    verificationStatus: derivedStatus,
    uncertaintyNote,
    pixelsMirrored: Boolean(normalized?.pixelsMirrored),
    exifOrientation: normalized?.exifOrientation ?? null,
    exifContainsMirror: Boolean(normalized?.exifContainsMirror),
  };
}

/**
 * Reconciles normalized detection with the user's selected hand and any prior
 * explicit manual confirmation.
 *
 * Manual confirmation is NEVER silently overwritten by a subsequent low-confidence
 * or uncertain detection.
 */
export function resolveHandConfirmation({
  normalized,
  selectedHand,
  manualConfirmedHand = null,
}) {
  if (normalized?.status === 'multiple_hands') {
    return {
      effectiveHand: manualConfirmedHand || selectedHand || null,
      needsConfirmation: false,
      conflict: false,
      blockedReason: 'multiple_hands',
      manualConfirmationPreserved: Boolean(manualConfirmedHand),
      message: normalized.reasoning,
    };
  }

  if (normalized?.status === 'no_hand') {
    return {
      effectiveHand: manualConfirmedHand || selectedHand || null,
      needsConfirmation: false,
      conflict: false,
      blockedReason: 'no_hand',
      manualConfirmationPreserved: Boolean(manualConfirmedHand),
      message: normalized.reasoning,
    };
  }

  // If the user already explicitly confirmed which hand is in this photo, preserve it!
  if (manualConfirmedHand === 'left' || manualConfirmedHand === 'right') {
    return {
      effectiveHand: manualConfirmedHand,
      needsConfirmation: false,
      conflict: false,
      blockedReason: null,
      manualConfirmationPreserved: true,
      message: `Using your manually confirmed ${manualConfirmedHand} hand.`,
    };
  }

  if (
    normalized?.anatomicalHand === 'unknown' ||
    normalized?.status === 'low_confidence' ||
    normalized?.status === 'unknown_label' ||
    normalized?.status === 'orientation_uncertain'
  ) {
    return {
      effectiveHand: null,
      suggestedHand:
        normalized.anatomicalHand === 'left' || normalized.anatomicalHand === 'right'
          ? normalized.anatomicalHand
          : selectedHand || null,
      needsConfirmation: true,
      conflict:
        (normalized.anatomicalHand === 'left' || normalized.anatomicalHand === 'right') &&
        Boolean(selectedHand) &&
        normalized.anatomicalHand !== selectedHand,
      blockedReason: normalized.status,
      manualConfirmationPreserved: false,
      message: normalized.reasoning,
    };
  }

  if (selectedHand && normalized.anatomicalHand !== selectedHand) {
    return {
      effectiveHand: null,
      suggestedHand: normalized.anatomicalHand,
      needsConfirmation: true,
      conflict: true,
      blockedReason: 'conflict',
      manualConfirmationPreserved: false,
      message: `You selected your ${selectedHand} hand, but the detection suggests your ${normalized.anatomicalHand} hand (${Math.round(
        normalized.confidence * 100
      )}% confidence). Please confirm which hand is shown instead of changing it automatically.`,
    };
  }

  return {
    effectiveHand: normalized.anatomicalHand,
    suggestedHand: normalized.anatomicalHand,
    needsConfirmation: false,
    conflict: false,
    blockedReason: null,
    manualConfirmationPreserved: false,
    message: normalized.reasoning,
  };
}
