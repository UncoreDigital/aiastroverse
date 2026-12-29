import {
  normalizeImageHandedness,
  resolveHandConfirmation,
} from './palmOrientation.js';

/**
 * Palm geometry, orientation, position validation, hand shape, finger ratios,
 * and major mount localization computed strictly from the 21 MediaPipe hand landmarks.
 */

function dist(a, b) {
  return Math.hypot((a?.x ?? 0) - (b?.x ?? 0), (a?.y ?? 0) - (b?.y ?? 0));
}

function midpoint(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/**
 * Delegates to the single authoritative handedness-normalization layer in
 * `palmOrientation.js`. Never guesses handedness from screen x-position.
 */
export function resolveAnatomicalHand(
  detectedLabel,
  {
    mirrored = false,
    pixelsMirrored,
    sourceType = 'upload',
    handednessScore = 1,
    exifOrientation = null,
    isUploadedMirrorUncertain = false,
    handCount = 1,
  } = {}
) {
  const effectiveMirrored =
    typeof pixelsMirrored === 'boolean' ? pixelsMirrored : Boolean(mirrored);
  const result = normalizeImageHandedness({
    sourceType,
    detectedLabel,
    handednessScore,
    pixelsMirrored: effectiveMirrored,
    exifOrientation,
    isUploadedMirrorUncertain,
    handCount,
  });
  return result.anatomicalHand === 'unknown' ? null : result.anatomicalHand;
}

/**
 * Validates that the detected hand is open, facing clearly, reasonably centered,
 * large enough for palm crease analysis, and checks handedness against the user's
 * selected hand (or explicit manual confirmation) without silently swapping.
 */
export function validateHandPosition({
  landmarks,
  selectedHand,
  detectedLabel,
  detectionScore = 0,
  mirrored = false,
  pixelsMirrored,
  sourceType = 'upload',
  exifOrientation = null,
  isUploadedMirrorUncertain = false,
  handCount = 1,
  manualConfirmedHand = null,
}) {
  const issues = [];
  const effectiveMirrored =
    typeof pixelsMirrored === 'boolean' ? pixelsMirrored : Boolean(mirrored);

  if (handCount > 1) {
    const normalized = normalizeImageHandedness({
      sourceType,
      detectedLabel,
      handednessScore: detectionScore,
      pixelsMirrored: effectiveMirrored,
      exifOrientation,
      isUploadedMirrorUncertain,
      handCount,
    });
    const confirmation = resolveHandConfirmation({
      normalized,
      selectedHand,
      manualConfirmedHand,
    });
    return {
      valid: false,
      status: 'multiple_hands',
      anatomicalHand: null,
      normalizedHandedness: normalized,
      confirmation,
      needsConfirmation: false,
      issues: [normalized.reasoning],
      metrics: null,
    };
  }

  if (!Array.isArray(landmarks) || landmarks.length < 21) {
    const normalized = normalizeImageHandedness({
      sourceType,
      detectedLabel: null,
      handednessScore: 0,
      pixelsMirrored: effectiveMirrored,
      exifOrientation,
      isUploadedMirrorUncertain,
      handCount: 0,
    });
    return {
      valid: false,
      status: 'no_hand',
      anatomicalHand: null,
      normalizedHandedness: normalized,
      confirmation: resolveHandConfirmation({
        normalized,
        selectedHand,
        manualConfirmedHand,
      }),
      needsConfirmation: false,
      issues: ['No complete hand landmarks were detected. Please show your full open palm.'],
      metrics: null,
    };
  }

  const normalized = normalizeImageHandedness({
    sourceType,
    detectedLabel,
    handednessScore: detectionScore,
    pixelsMirrored: effectiveMirrored,
    exifOrientation,
    isUploadedMirrorUncertain,
    handCount,
  });

  const confirmation = resolveHandConfirmation({
    normalized,
    selectedHand,
    manualConfirmedHand,
  });

  const anatomicalHand =
    normalized.anatomicalHand === 'unknown' ? null : normalized.anatomicalHand;

  if (confirmation.needsConfirmation) {
    issues.push(confirmation.message);
  }

  const wrist = landmarks[0];
  const indexMcp = landmarks[5];
  const middleMcp = landmarks[9];
  const ringMcp = landmarks[13];
  const pinkyMcp = landmarks[17];

  const xs = landmarks.map((p) => p.x);
  const ys = landmarks.map((p) => p.y);
  const boxWidth = Math.max(...xs) - Math.min(...xs);
  const boxHeight = Math.max(...ys) - Math.min(...ys);

  if (boxWidth < 0.2 || boxHeight < 0.26) {
    issues.push('Your hand appears too far from the camera. Move slightly closer so your palm fills more of the frame.');
  }

  // Verify fingers are reasonably open (tip farther from wrist than MCP joint)
  const fingerPairs = [
    [8, 5, 'index'],
    [12, 9, 'middle'],
    [16, 13, 'ring'],
    [20, 17, 'pinky'],
  ];

  let closedCount = 0;
  for (const [tipIdx, mcpIdx] of fingerPairs) {
    if (dist(landmarks[tipIdx], wrist) < dist(landmarks[mcpIdx], wrist) * 1.18) {
      closedCount += 1;
    }
  }

  if (closedCount >= 2) {
    issues.push('Please open your fingers gently flat so your palm creases are fully visible.');
  }

  const palmLength = dist(wrist, middleMcp);
  const palmWidth = dist(indexMcp, pinkyMcp);

  if (palmLength < 0.08 || palmWidth < 0.06) {
    issues.push('Palm region is too small or angled away from the lens. Show the palm directly facing the camera.');
  }

  const angleRad = Math.atan2(middleMcp.y - wrist.y, middleMcp.x - wrist.x);

  return {
    valid: issues.length === 0,
    status: confirmation.needsConfirmation
      ? confirmation.blockedReason || 'ambiguous'
      : issues.length === 0
      ? 'ok'
      : 'position_invalid',
    anatomicalHand,
    effectiveHand: confirmation.effectiveHand || selectedHand,
    normalizedHandedness: normalized,
    confirmation,
    needsConfirmation: confirmation.needsConfirmation,
    issues,
    metrics: {
      palmLength,
      palmWidth,
      palmAxisAngleRad: angleRad,
      boxWidth,
      boxHeight,
      ringWidth: dist(indexMcp, ringMcp),
    },
  };
}

/**
 * Classifies traditional palmistry hand shape from palm length/width and
 * middle-finger-to-palm ratio.
 */
export function classifyHandShape(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length < 21) return null;

  const wrist = landmarks[0];
  const indexMcp = landmarks[5];
  const middleMcp = landmarks[9];
  const middleTip = landmarks[12];
  const pinkyMcp = landmarks[17];

  const palmLength = dist(wrist, middleMcp);
  const palmWidth = dist(indexMcp, pinkyMcp);
  const middleFingerLen = dist(middleMcp, middleTip);

  if (palmWidth <= 0 || palmLength <= 0) return null;

  const palmRatio = palmLength / palmWidth; // > ~1.12 elongated/rectangular, <= ~1.12 square
  const fingerRatio = middleFingerLen / palmLength; // >= ~0.78 long fingers, < ~0.78 short fingers

  const isLongPalm = palmRatio > 1.12;
  const isLongFingers = fingerRatio >= 0.78;

  let shapeId = 'earth';
  if (!isLongPalm && !isLongFingers) shapeId = 'earth';
  else if (!isLongPalm && isLongFingers) shapeId = 'air';
  else if (isLongPalm && !isLongFingers) shapeId = 'fire';
  else shapeId = 'water';

  const indexLen = dist(landmarks[5], landmarks[8]);
  const ringLen = dist(landmarks[13], landmarks[16]);
  const pinkyLen = dist(landmarks[17], landmarks[20]);
  const thumbLen = dist(landmarks[2], landmarks[4]);

  const fingerBalance =
    indexLen > ringLen * 1.04
      ? 'index_dominant'
      : ringLen > indexLen * 1.04
      ? 'ring_dominant'
      : 'balanced';

  return {
    shapeId,
    palmRatio: Math.round(palmRatio * 100) / 100,
    fingerRatio: Math.round(fingerRatio * 100) / 100,
    fingerBalance,
    ratios: {
      indexToMiddle: Math.round((indexLen / Math.max(0.001, middleFingerLen)) * 100) / 100,
      ringToMiddle: Math.round((ringLen / Math.max(0.001, middleFingerLen)) * 100) / 100,
      pinkyToMiddle: Math.round((pinkyLen / Math.max(0.001, middleFingerLen)) * 100) / 100,
      thumbToPalm: Math.round((thumbLen / Math.max(0.001, palmLength)) * 100) / 100,
    },
  };
}

/**
 * Computes approximate canonical normalized coordinates for the major mounts
 * strictly from the 21 MediaPipe landmarks (relative to the image [0, 1]).
 */
export function locateMajorMounts(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length < 21) return [];

  const wrist = landmarks[0];
  const thumbBase = landmarks[1];
  const thumbMcp = landmarks[2];
  const indexMcp = landmarks[5];
  const middleMcp = landmarks[9];
  const ringMcp = landmarks[13];
  const pinkyMcp = landmarks[17];

  const towardWrist = (pt, frac) => ({
    x: pt.x + (wrist.x - pt.x) * frac,
    y: pt.y + (wrist.y - pt.y) * frac,
  });

  const venusPt = midpoint(midpoint(thumbBase, thumbMcp), towardWrist(indexMcp, 0.7));
  const moonPt = towardWrist(pinkyMcp, 0.68);

  return [
    { id: 'jupiter', name: 'Mount of Jupiter', point: towardWrist(indexMcp, 0.14) },
    { id: 'saturn', name: 'Mount of Saturn', point: towardWrist(middleMcp, 0.14) },
    { id: 'apollo', name: 'Mount of Apollo (Sun)', point: towardWrist(ringMcp, 0.14) },
    { id: 'mercury', name: 'Mount of Mercury', point: towardWrist(pinkyMcp, 0.14) },
    { id: 'venus', name: 'Mount of Venus', point: venusPt },
    { id: 'moon', name: 'Mount of Moon (Luna)', point: moonPt },
  ];
}

/**
 * Builds an oriented affine basis mapping canonical palm coordinates
 * (u in [0, 1] from thumb side -> pinky side, v in [0, 1] from knuckles -> wrist)
 * back to normalized image coordinates (x, y in [0, 1]).
 */
export function buildPalmRoiBasis(landmarks) {
  const wrist = landmarks[0];
  const indexMcp = landmarks[5];
  const middleMcp = landmarks[9];
  const pinkyMcp = landmarks[17];

  const topCenter = midpoint(indexMcp, pinkyMcp);
  // Vector along knuckles from index (thumb side) -> pinky side
  const uVec = {
    x: (pinkyMcp.x - indexMcp.x) * 1.18,
    y: (pinkyMcp.y - indexMcp.y) * 1.18,
  };
  // Vector from top knuckle line down toward wrist
  const vVec = {
    x: (wrist.x - topCenter.x) * 1.05,
    y: (wrist.y - topCenter.y) * 1.05,
  };

  // Origin positioned slightly outside indexMcp & just below MCP center
  const origin = {
    x: middleMcp.x - uVec.x * 0.5 - vVec.x * 0.04,
    y: middleMcp.y - uVec.y * 0.5 - vVec.y * 0.04,
  };

  const toImagePoint = (u, v) => ({
    x: origin.x + uVec.x * u + vVec.x * v,
    y: origin.y + uVec.y * u + vVec.y * v,
  });

  return {
    origin,
    uVec,
    vVec,
    toImagePoint,
    corners: [
      toImagePoint(0, 0),
      toImagePoint(1, 0),
      toImagePoint(1, 1),
      toImagePoint(0, 1),
    ],
  };
}
