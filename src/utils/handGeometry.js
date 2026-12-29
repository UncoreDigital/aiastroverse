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

function round2(n) {
  return Math.round(n * 100) / 100;
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

function vecSub(a, b) {
  return { x: (a?.x ?? 0) - (b?.x ?? 0), y: (a?.y ?? 0) - (b?.y ?? 0) };
}

function vecLen(v) {
  return Math.hypot(v.x, v.y);
}

/**
 * Angle in degrees [0, 180] between two 2D vectors (rotation & scale invariant).
 */
function angleBetweenDeg(v1, v2) {
  const m1 = vecLen(v1);
  const m2 = vecLen(v2);
  if (m1 < 1e-6 || m2 < 1e-6) return null;
  const cosTheta = Math.max(-1, Math.min(1, (v1.x * v2.x + v1.y * v2.y) / (m1 * m2)));
  return Math.acos(cosTheta) * (180 / Math.PI);
}

/**
 * Projects point `pt` onto the palm axis running from wrist (0) through middle MCP (9),
 * normalized so wrist = 0 and middle MCP = 1. Strictly rotation & scale invariant.
 */
function projectAlongPalmAxis(pt, wrist, middleMcp, palmLength) {
  if (palmLength < 1e-6) return null;
  const axisX = (middleMcp.x - wrist.x) / palmLength;
  const axisY = (middleMcp.y - wrist.y) / palmLength;
  const dx = pt.x - wrist.x;
  const dy = pt.y - wrist.y;
  return (dx * axisX + dy * axisY) / palmLength;
}

/**
 * Computes a rich, scale-normalized, rotation-invariant 2D hand geometry profile
 * strictly from the 21 MediaPipe hand landmarks.
 *
 * IMPORTANT: Never infers actual physical dimensions (mm/cm) from a 2D photograph.
 * All measurements are dimensionless ratios or inter-segment angles.
 */
export function extractHandGeometryProfile(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length < 21) {
    return {
      available: false,
      reason: 'Complete 21-point hand landmarks are required for geometry profiling.',
    };
  }

  const wrist = landmarks[0];
  const thumbCmc = landmarks[1];
  const thumbMcp = landmarks[2];
  const thumbIp = landmarks[3];
  const thumbTip = landmarks[4];
  const indexMcp = landmarks[5];
  const indexPip = landmarks[6];
  const indexTip = landmarks[8];
  const middleMcp = landmarks[9];
  const middleTip = landmarks[12];
  const ringMcp = landmarks[13];
  const ringDip = landmarks[15];
  const ringTip = landmarks[16];
  const pinkyMcp = landmarks[17];
  const pinkyTip = landmarks[20];

  const palmLength = dist(wrist, middleMcp);
  const palmWidth = dist(indexMcp, pinkyMcp);
  const middleFingerLen = dist(middleMcp, middleTip);

  if (palmLength < 1e-4 || palmWidth < 1e-4 || middleFingerLen < 1e-4) {
    return {
      available: false,
      reason: 'Hand landmarks are too collapsed or foreshortened to measure reliable proportions.',
    };
  }

  const indexLen = dist(indexMcp, indexTip);
  const ringLen = dist(ringMcp, ringTip);
  const pinkyLen = dist(pinkyMcp, pinkyTip);
  // Summed thumb chain length (MCP->IP->TIP) captures natural curve better than chord alone
  const thumbLen = dist(thumbMcp, thumbIp) + dist(thumbIp, thumbTip);
  const thumbSpanFromCmc = dist(thumbCmc, thumbTip);

  // Dimensionless ratios
  const palmLengthToWidthRatio = palmLength / palmWidth;
  const middleFingerToPalmRatio = middleFingerLen / palmLength;
  const indexToMiddleRatio = indexLen / middleFingerLen;
  const ringToMiddleRatio = ringLen / middleFingerLen;
  const pinkyToMiddleRatio = pinkyLen / middleFingerLen;
  const indexToRingRatio = indexLen / Math.max(1e-4, ringLen);
  const thumbToPalmRatio = thumbLen / palmLength;
  const thumbToPalmWidthRatio = thumbSpanFromCmc / palmWidth;

  // Rotation-invariant projection along palm axis (wrist=0, middleMcp=1)
  const thumbTipHeight = projectAlongPalmAxis(thumbTip, wrist, middleMcp, palmLength);
  const indexTipHeight = projectAlongPalmAxis(indexTip, wrist, middleMcp, palmLength);
  const middleTipHeight = projectAlongPalmAxis(middleTip, wrist, middleMcp, palmLength);
  const ringTipHeight = projectAlongPalmAxis(ringTip, wrist, middleMcp, palmLength);
  const pinkyTipHeight = projectAlongPalmAxis(pinkyTip, wrist, middleMcp, palmLength);
  const indexMcpHeight = projectAlongPalmAxis(indexMcp, wrist, middleMcp, palmLength);
  const indexPipHeight = projectAlongPalmAxis(indexPip, wrist, middleMcp, palmLength);
  const ringDipHeight = projectAlongPalmAxis(ringDip, wrist, middleMcp, palmLength);

  // Thumb reach relative to index finger base-to-PIP segment
  const thumbReachDelta =
    thumbTipHeight !== null && indexMcpHeight !== null && indexPipHeight !== null
      ? (thumbTipHeight - indexMcpHeight) / Math.max(0.05, indexPipHeight - indexMcpHeight)
      : null;

  const thumbReachClass =
    thumbReachDelta === null
      ? 'unavailable'
      : thumbReachDelta >= 0.85
      ? 'high_reach'
      : thumbReachDelta >= 0.35
      ? 'mid_reach'
      : 'low_reach';

  // Pinky reach relative to ring finger DIP crease (classic palmistry landmark proportion)
  const pinkyVsRingDip =
    pinkyTipHeight !== null && ringDipHeight !== null ? pinkyTipHeight - ringDipHeight : null;
  const pinkyReachClass =
    pinkyVsRingDip === null
      ? 'unavailable'
      : pinkyVsRingDip >= 0.04
      ? 'above_ring_crease'
      : pinkyVsRingDip <= -0.06
      ? 'below_ring_crease'
      : 'near_ring_crease';

  // Angles (strictly rotation & scale invariant)
  const indexVec = vecSub(indexTip, indexMcp);
  const middleVec = vecSub(middleTip, middleMcp);
  const ringVec = vecSub(ringTip, ringMcp);
  const pinkyVec = vecSub(pinkyTip, pinkyMcp);
  const thumbRay = vecSub(thumbTip, thumbCmc);
  const palmAxisVec = vecSub(middleMcp, wrist);

  const thumbSpreadAngleDeg = angleBetweenDeg(thumbRay, palmAxisVec);
  const indexMiddleDeg = angleBetweenDeg(indexVec, middleVec);
  const middleRingDeg = angleBetweenDeg(middleVec, ringVec);
  const ringPinkyDeg = angleBetweenDeg(ringVec, pinkyVec);
  const totalSpreadDeg =
    indexMiddleDeg !== null && middleRingDeg !== null && ringPinkyDeg !== null
      ? indexMiddleDeg + middleRingDeg + ringPinkyDeg
      : null;

  // Adjacent fingertip spacing normalized by palm width
  const spacingIndexMiddle = dist(indexTip, middleTip) / palmWidth;
  const spacingMiddleRing = dist(middleTip, ringTip) / palmWidth;
  const spacingRingPinky = dist(ringTip, pinkyTip) / palmWidth;

  // Perspective / tilt check: if palm width is dramatically skewed relative to axis
  const thumbSetClass =
    thumbSpreadAngleDeg === null
      ? 'unavailable'
      : thumbSpreadAngleDeg >= 52
      ? 'wide'
      : thumbSpreadAngleDeg >= 34
      ? 'moderate'
      : 'close';

  const fingerSpreadClass =
    totalSpreadDeg === null
      ? 'unavailable'
      : totalSpreadDeg >= 44
      ? 'wide'
      : totalSpreadDeg >= 24
      ? 'moderate'
      : 'close';

  const palmAspectClass =
    palmLengthToWidthRatio > 1.18
      ? 'elongated'
      : palmLengthToWidthRatio < 1.04
      ? 'square'
      : 'balanced';

  const fingerLengthClass =
    middleFingerToPalmRatio >= 0.84
      ? 'long'
      : middleFingerToPalmRatio < 0.74
      ? 'short'
      : 'balanced';

  const fingerBalance =
    indexToRingRatio >= 1.04
      ? 'index_dominant'
      : indexToRingRatio <= 0.96
      ? 'ring_dominant'
      : 'balanced';

  // Categorical classic 4-element shape preserved alongside continuous ratios
  const isLongPalm = palmLengthToWidthRatio > 1.12;
  const isLongFingers = middleFingerToPalmRatio >= 0.78;
  let shapeId = 'earth';
  if (!isLongPalm && !isLongFingers) shapeId = 'earth';
  else if (!isLongPalm && isLongFingers) shapeId = 'air';
  else if (isLongPalm && !isLongFingers) shapeId = 'fire';
  else shapeId = 'water';

  // Largest adjacent splay gap identifies where the hand naturally opens widest
  const splayCandidates = [
    { id: 'index_middle', deg: indexMiddleDeg ?? -1 },
    { id: 'middle_ring', deg: middleRingDeg ?? -1 },
    { id: 'ring_pinky', deg: ringPinkyDeg ?? -1 },
  ].sort((a, b) => b.deg - a.deg);
  const widestGap =
    splayCandidates[0].deg >= 12 &&
    splayCandidates[0].deg - splayCandidates[1].deg >= 3
      ? splayCandidates[0].id
      : 'even';

  // Stable deterministic fingerprint of continuous measurements for comparison/evaluation
  const profileSignature = [
    `pw${round2(palmLengthToWidthRatio)}`,
    `fp${round2(middleFingerToPalmRatio)}`,
    `ir${round2(indexToRingRatio)}`,
    `pk${round2(pinkyToMiddleRatio)}`,
    `th${round2(thumbToPalmRatio)}`,
    `ta${thumbSpreadAngleDeg !== null ? round1(thumbSpreadAngleDeg) : 'na'}`,
    `sp${totalSpreadDeg !== null ? round1(totalSpreadDeg) : 'na'}`,
  ].join('|');

  return {
    available: true,
    shapeId,
    palmAspectClass,
    fingerLengthClass,
    fingerBalance,
    pinkyReachClass,
    thumbReachClass,
    thumbSetClass,
    fingerSpreadClass,
    widestGap,
    profileSignature,
    ratios: {
      palmLengthToWidthRatio: round2(palmLengthToWidthRatio),
      middleFingerToPalmRatio: round2(middleFingerToPalmRatio),
      indexToMiddleRatio: round2(indexToMiddleRatio),
      ringToMiddleRatio: round2(ringToMiddleRatio),
      pinkyToMiddleRatio: round2(pinkyToMiddleRatio),
      indexToRingRatio: round2(indexToRingRatio),
      thumbToPalmRatio: round2(thumbToPalmRatio),
      thumbToPalmWidthRatio: round2(thumbToPalmWidthRatio),
      thumbReachDelta: thumbReachDelta !== null ? round2(thumbReachDelta) : null,
      pinkyVsRingDip: pinkyVsRingDip !== null ? round2(pinkyVsRingDip) : null,
    },
    anglesDeg: {
      thumbSpread: thumbSpreadAngleDeg !== null ? round1(thumbSpreadAngleDeg) : null,
      indexMiddle: indexMiddleDeg !== null ? round1(indexMiddleDeg) : null,
      middleRing: middleRingDeg !== null ? round1(middleRingDeg) : null,
      ringPinky: ringPinkyDeg !== null ? round1(ringPinkyDeg) : null,
      totalSpread: totalSpreadDeg !== null ? round1(totalSpreadDeg) : null,
    },
    adjacentFingerSpacing: {
      indexMiddle: round2(spacingIndexMiddle),
      middleRing: round2(spacingMiddleRing),
      ringPinky: round2(spacingRingPinky),
    },
    relativeFingertipHeights: {
      thumb: thumbTipHeight !== null ? round2(thumbTipHeight) : null,
      index: indexTipHeight !== null ? round2(indexTipHeight) : null,
      middle: middleTipHeight !== null ? round2(middleTipHeight) : null,
      ring: ringTipHeight !== null ? round2(ringTipHeight) : null,
      pinky: pinkyTipHeight !== null ? round2(pinkyTipHeight) : null,
    },
    limitationsNote:
      'All measurements are dimensionless 2D landmark ratios and angles normalized to hand size. Actual physical dimensions (cm/mm) cannot be inferred from a single photograph.',
  };
}

/**
 * Classifies traditional palmistry hand shape from palm length/width and
 * middle-finger-to-palm ratio, while preserving the full continuous geometry profile.
 */
export function classifyHandShape(landmarks) {
  const profile = extractHandGeometryProfile(landmarks);
  if (!profile.available) return null;

  return {
    shapeId: profile.shapeId,
    palmRatio: profile.ratios.palmLengthToWidthRatio,
    fingerRatio: profile.ratios.middleFingerToPalmRatio,
    fingerBalance: profile.fingerBalance,
    ratios: {
      indexToMiddle: profile.ratios.indexToMiddleRatio,
      ringToMiddle: profile.ratios.ringToMiddleRatio,
      pinkyToMiddle: profile.ratios.pinkyToMiddleRatio,
      thumbToPalm: profile.ratios.thumbToPalmRatio,
    },
    geometryProfile: profile,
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
