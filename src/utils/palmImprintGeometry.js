/**
 * Pure, testable anatomical hand-imprint geometry & coordinate-alignment utilities.
 *
 * Guarantees:
 * - Single shared affine transform (`toView(pt)`) maps ALL 21 MediaPipe landmarks,
 *   mount anchors, AND extracted palm-line vertices identically — lines can never
 *   stretch, distort, or decouple from the hand silhouette.
 * - Preserves aspect ratio uniformly across portrait, square, and landscape photos.
 * - Mirrors ONLY when the actual captured/uploaded pixels were horizontally flipped
 *   (`pixelsMirrored === true`), restoring true anatomical palmar view for BOTH the
 *   hand contour AND all palm lines together. Never guesses when handedness is uncertain.
 */

export const IMPRINT_VIEW_W = 440;
export const IMPRINT_VIEW_H = 520;

export const PALM_LINE_COLORS = Object.freeze({
  heart: '#e08ca4',
  head: '#b7a9e6',
  life: '#a8b88a',
  fate: '#dfc07a',
  sun: '#7eb2cf',
  mercury: '#8fd4c1',
});

/**
 * Resolves displayable hand orientation strictly from normalized MediaPipe /
 * provenance identity without ever guessing when uncertain.
 */
export function resolveImprintHandSide(analysis) {
  const confirmed = analysis?.handIdentity?.confirmedHand || analysis?.confirmedHand || null;
  const detected =
    analysis?.handIdentity?.detectedHand ||
    analysis?.detection?.detectedHand ||
    analysis?.detection?.anatomicalHand ||
    null;
  const rawSide = confirmed === 'left' || confirmed === 'right' ? confirmed : detected;
  const handSide = rawSide === 'left' || rawSide === 'right' ? rawSide : 'unknown';

  const pixelsMirrored = Boolean(
    analysis?.handIdentity?.pixelsMirrored ??
      analysis?.detection?.pixelsMirrored ??
      analysis?.metadata?.pixelsMirrored ??
      false
  );

  // Restore true anatomical palmar orientation if the underlying pixel buffer was mirrored.
  const shouldMirrorDisplay = pixelsMirrored;

  const label =
    handSide === 'left'
      ? 'Left Hand Imprint'
      : handSide === 'right'
      ? 'Right Hand Imprint'
      : 'Palm Imprint';

  return {
    handSide,
    label,
    pixelsMirrored,
    shouldMirrorDisplay,
  };
}

/**
 * Computes a uniform, aspect-ratio-preserving coordinate transform from normalized
 * source image coordinates [0..1] into the imprint SVG viewBox.
 * Applies optional horizontal mirror around the hand bounding-box center so BOTH
 * landmarks and palm lines remain strictly aligned.
 */
export function computeImprintViewport({
  landmarks = [],
  viewWidth = IMPRINT_VIEW_W,
  viewHeight = IMPRINT_VIEW_H,
  sourceWidth = 1,
  sourceHeight = 1,
  mirrorX = false,
  paddingFraction = 0.08,
} = {}) {
  if (!Array.isArray(landmarks) || landmarks.length < 21) {
    return null;
  }

  const aspect =
    sourceWidth > 0 && sourceHeight > 0 ? sourceWidth / sourceHeight : 1;

  // Convert normalized [0..1] coords to aspect-true isotropic units before fitting
  const toIso = (pt) => ({
    x: (pt?.x ?? 0) * aspect,
    y: pt?.y ?? 0,
  });

  const isoLm = landmarks.map(toIso);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of isoLm) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  const rawW = Math.max(0.05, maxX - minX);
  const rawH = Math.max(0.05, maxY - minY);

  // Add subtle anatomical silhouette margin so rounded fingertips, thumb & wrist cuff never clip
  const padX = rawW * 0.14;
  const padTop = rawH * 0.085;
  const padBottom = rawH * 0.14;

  const boxMinX = minX - padX;
  const boxMaxX = maxX + padX;
  const boxMinY = minY - padTop;
  const boxMaxY = maxY + padBottom;
  const boxW = boxMaxX - boxMinX;
  const boxH = boxMaxY - boxMinY;
  const centerX = (boxMinX + boxMaxX) / 2;

  const availW = viewWidth * (1 - paddingFraction * 2);
  const availH = viewHeight * (1 - paddingFraction * 2);
  const scale = Math.min(availW / boxW, availH / boxH);

  const offsetX = (viewWidth - boxW * scale) / 2;
  const offsetY = (viewHeight - boxH * scale) / 2;

  const toView = (pt) => {
    const iso = toIso(pt);
    const rx = mirrorX ? 2 * centerX - iso.x : iso.x;
    return {
      x: Math.round((offsetX + (rx - boxMinX) * scale) * 100) / 100,
      y: Math.round((offsetY + (iso.y - boxMinY) * scale) * 100) / 100,
    };
  };

  return {
    viewWidth,
    viewHeight,
    scale,
    mirrorX: Boolean(mirrorX),
    centerX,
    toView,
    viewLandmarks: landmarks.map(toView),
  };
}

function vDist(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function vNorm(vx, vy) {
  const m = Math.hypot(vx, vy) || 1;
  return { x: vx / m, y: vy / m };
}

function vMid(a, b, t = 0.5) {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function ptStr(p) {
  return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
}

/**
 * Generates an organic, anatomically proportioned closed palmar hand silhouette
 * directly from the 21 projected landmarks. Works identically for left & right hands
 * because handedness direction is derived dynamically from the thumb-to-pinky sign!
 */
export function buildAnatomicalHandOutlinePath(lm) {
  if (!Array.isArray(lm) || lm.length < 21) return '';

  const wrist = lm[0];
  const thumbCmc = lm[1];
  const thumbMcp = lm[2];
  const thumbIp = lm[3];
  const thumbTip = lm[4];
  const indexMcp = lm[5];
  const pinkyMcp = lm[17];
  const middleMcp = lm[9];

  // Establish local palm coordinate frame (outward normal to the radial/thumb side)
  const palmLen = Math.max(20, vDist(wrist, middleMcp));
  const palmWidth = Math.max(18, vDist(indexMcp, pinkyMcp));
  const uAxis = vNorm(pinkyMcp.x - indexMcp.x, pinkyMcp.y - indexMcp.y); // index -> pinky
  const vAxis = vNorm(wrist.x - middleMcp.x, wrist.y - middleMcp.y); // knuckles -> wrist

  // Handedness-safe perpendicular offset (positive = toward pinky, negative = toward thumb)
  const sidePerp = (a, b, amount) => {
    const dir = vNorm(b.x - a.x, b.y - a.y);
    // Pick the perpendicular whose dot product aligns with uAxis (thumb->pinky)
    let nx = -dir.y;
    let ny = dir.x;
    if (nx * uAxis.x + ny * uAxis.y < 0) {
      nx = -nx;
      ny = -ny;
    }
    return { x: nx * amount, y: ny * amount };
  };

  // Build smoothed finger segment contour (radial side -> rounded fingertip -> ulnar side)
  const fingerPoints = (indices, baseHalfW, tipHalfW) => {
    const [mcp, pip, dip, tip] = indices.map((i) => lm[i]);
    const tipDir = vNorm(tip.x - dip.x, tip.y - dip.y);
    const nMcp = sidePerp(mcp, pip, baseHalfW);
    const nPip = sidePerp(mcp, dip, baseHalfW * 0.9);
    const nDip = sidePerp(pip, tip, tipHalfW * 1.12);
    const nTip = sidePerp(dip, tip, tipHalfW);

    const tipCap = { x: tip.x + tipDir.x * tipHalfW * 1.15, y: tip.y + tipDir.y * tipHalfW * 1.15 };

    return {
      r0: { x: mcp.x - nMcp.x, y: mcp.y - nMcp.y },
      r1: { x: pip.x - nPip.x, y: pip.y - nPip.y },
      r2: { x: dip.x - nDip.x, y: dip.y - nDip.y },
      rTip: { x: tip.x - nTip.x, y: tip.y - nTip.y },
      tipCap,
      uTip: { x: tip.x + nTip.x, y: tip.y + nTip.y },
      u2: { x: dip.x + nDip.x, y: dip.y + nDip.y },
      u1: { x: pip.x + nPip.x, y: pip.y + nPip.y },
      u0: { x: mcp.x + nMcp.x, y: mcp.y + nMcp.y },
    };
  };

  const wBase = palmWidth * 0.145;
  const fIndex = fingerPoints([5, 6, 7, 8], wBase * 1.04, wBase * 0.72);
  const fMiddle = fingerPoints([9, 10, 11, 12], wBase * 1.06, wBase * 0.74);
  const fRing = fingerPoints([13, 14, 15, 16], wBase * 1.0, wBase * 0.69);
  const fPinky = fingerPoints([17, 18, 19, 20], wBase * 0.86, wBase * 0.6);

  // Thumb contours (wider muscular thenar base tapering to rounded thumb tip)
  const tHalfBase = palmWidth * 0.19;
  const tHalfMid = palmWidth * 0.145;
  const tHalfTip = palmWidth * 0.115;
  const thumbDir = vNorm(thumbTip.x - thumbIp.x, thumbTip.y - thumbIp.y);
  const tOut = (a, b, mag) => {
    const p = sidePerp(a, b, mag);
    return { x: -p.x, y: -p.y }; // outward toward thumb's outer radial edge
  };

  const thBaseOut = {
    x: thumbCmc.x + tOut(wrist, thumbMcp, tHalfBase).x,
    y: thumbCmc.y + tOut(wrist, thumbMcp, tHalfBase).y,
  };
  const thMcpOut = {
    x: thumbMcp.x + tOut(thumbCmc, thumbIp, tHalfMid * 1.1).x,
    y: thumbMcp.y + tOut(thumbCmc, thumbIp, tHalfMid * 1.1).y,
  };
  const thIpOut = {
    x: thumbIp.x + tOut(thumbMcp, thumbTip, tHalfMid * 0.92).x,
    y: thumbIp.y + tOut(thumbMcp, thumbTip, tHalfMid * 0.92).y,
  };
  const thTipOut = {
    x: thumbTip.x + tOut(thumbIp, thumbTip, tHalfTip).x,
    y: thumbTip.y + tOut(thumbIp, thumbTip, tHalfTip).y,
  };
  const thTipCap = {
    x: thumbTip.x + thumbDir.x * tHalfTip * 1.18,
    y: thumbTip.y + thumbDir.y * tHalfTip * 1.18,
  };
  const thTipIn = {
    x: thumbTip.x - tOut(thumbIp, thumbTip, tHalfTip).x,
    y: thumbTip.y - tOut(thumbIp, thumbTip, tHalfTip).y,
  };
  const thIpIn = {
    x: thumbIp.x - tOut(thumbMcp, thumbTip, tHalfMid * 0.88).x,
    y: thumbIp.y - tOut(thumbMcp, thumbTip, tHalfMid * 0.88).y,
  };

  // Smooth thumb-index web saddle
  const webSaddle = vMid(fIndex.r0, thIpIn, 0.42);

  // Inter-digital webbing valleys placed naturally slightly below MCP knuckles
  const webIM = {
    x: (fIndex.u0.x + fMiddle.r0.x) / 2 + vAxis.x * palmLen * 0.04,
    y: (fIndex.u0.y + fMiddle.r0.y) / 2 + vAxis.y * palmLen * 0.04,
  };
  const webMR = {
    x: (fMiddle.u0.x + fRing.r0.x) / 2 + vAxis.x * palmLen * 0.04,
    y: (fMiddle.u0.y + fRing.r0.y) / 2 + vAxis.y * palmLen * 0.04,
  };
  const webRP = {
    x: (fRing.u0.x + fPinky.r0.x) / 2 + vAxis.x * palmLen * 0.045,
    y: (fRing.u0.y + fPinky.r0.y) / 2 + vAxis.y * palmLen * 0.045,
  };

  // Natural palm heel & wrist cuff tapering smoothly below wrist landmark
  const wristHalf = palmWidth * 0.43;
  const cuffDrop = palmLen * 0.14;
  const wristL = {
    x: wrist.x - uAxis.x * wristHalf,
    y: wrist.y - uAxis.y * wristHalf,
  };
  const wristR = {
    x: wrist.x + uAxis.x * wristHalf,
    y: wrist.y + uAxis.y * wristHalf,
  };
  const cuffL = {
    x: wristL.x + vAxis.x * cuffDrop,
    y: wristL.y + vAxis.y * cuffDrop,
  };
  const cuffR = {
    x: wristR.x + vAxis.x * cuffDrop,
    y: wristR.y + vAxis.y * cuffDrop,
  };

  // Outer hypothenar (pinky-side heel of palm) bulge
  const hypoMid = {
    x: fPinky.u0.x * 0.44 + wristR.x * 0.56 + uAxis.x * palmWidth * 0.095,
    y: fPinky.u0.y * 0.44 + wristR.y * 0.56 + uAxis.y * palmWidth * 0.095,
  };

  // Smooth open wrist-heel + thenar + 5 rounded fingers + hypothenar closed path
  return [
    `M ${ptStr(cuffL)}`,
    `Q ${ptStr(vMid(wristL, cuffL, 0.35))} ${ptStr(wristL)}`,
    `Q ${ptStr(vMid(wristL, thBaseOut, 0.55))} ${ptStr(thBaseOut)}`,
    `Q ${ptStr(thMcpOut)} ${ptStr(thIpOut)}`,
    `Q ${ptStr(vMid(thIpOut, thTipOut, 0.55))} ${ptStr(thTipOut)}`,
    `Q ${ptStr(thTipCap)} ${ptStr(thTipIn)}`,
    `Q ${ptStr(thIpIn)} ${ptStr(webSaddle)}`,
    // Index finger
    `Q ${ptStr(vMid(webSaddle, fIndex.r0, 0.5))} ${ptStr(fIndex.r0)}`,
    `L ${ptStr(fIndex.r1)} Q ${ptStr(fIndex.r2)} ${ptStr(fIndex.rTip)}`,
    `Q ${ptStr(fIndex.tipCap)} ${ptStr(fIndex.uTip)}`,
    `Q ${ptStr(fIndex.u2)} ${ptStr(fIndex.u1)} L ${ptStr(fIndex.u0)}`,
    `Q ${ptStr(webIM)} ${ptStr(fMiddle.r0)}`,
    // Middle finger
    `L ${ptStr(fMiddle.r1)} Q ${ptStr(fMiddle.r2)} ${ptStr(fMiddle.rTip)}`,
    `Q ${ptStr(fMiddle.tipCap)} ${ptStr(fMiddle.uTip)}`,
    `Q ${ptStr(fMiddle.u2)} ${ptStr(fMiddle.u1)} L ${ptStr(fMiddle.u0)}`,
    `Q ${ptStr(webMR)} ${ptStr(fRing.r0)}`,
    // Ring finger
    `L ${ptStr(fRing.r1)} Q ${ptStr(fRing.r2)} ${ptStr(fRing.rTip)}`,
    `Q ${ptStr(fRing.tipCap)} ${ptStr(fRing.uTip)}`,
    `Q ${ptStr(fRing.u2)} ${ptStr(fRing.u1)} L ${ptStr(fRing.u0)}`,
    `Q ${ptStr(webRP)} ${ptStr(fPinky.r0)}`,
    // Pinky finger
    `L ${ptStr(fPinky.r1)} Q ${ptStr(fPinky.r2)} ${ptStr(fPinky.rTip)}`,
    `Q ${ptStr(fPinky.tipCap)} ${ptStr(fPinky.uTip)}`,
    `Q ${ptStr(fPinky.u2)} ${ptStr(fPinky.u1)} L ${ptStr(fPinky.u0)}`,
    // Outer palm (hypothenar curve) back to wrist cuff
    `Q ${ptStr(hypoMid)} ${ptStr(wristR)}`,
    `Q ${ptStr(vMid(wristR, cuffR, 0.35))} ${ptStr(cuffR)}`,
    `Q ${ptStr(vMid(cuffL, cuffR, 0.5))} ${ptStr(cuffL)}`,
    'Z',
  ].join(' ');
}

/**
 * Converts an array of projected {x,y} vertices into a smooth quadratic SVG path.
 */
export function buildSmoothLinePath(points) {
  if (!Array.isArray(points) || points.length < 2) return '';
  if (points.length === 2) {
    return `M ${ptStr(points[0])} L ${ptStr(points[1])}`;
  }
  const cmds = [`M ${ptStr(points[0])}`];
  for (let i = 1; i < points.length - 1; i += 1) {
    const mid = vMid(points[i], points[i + 1], 0.5);
    cmds.push(`Q ${ptStr(points[i])} ${ptStr(mid)}`);
  }
  cmds.push(`L ${ptStr(points[points.length - 1])}`);
  return cmds.join(' ');
}
