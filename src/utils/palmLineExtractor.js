import { buildPalmRoiBasis } from './handGeometry.js';

export const PALM_LINE_METHOD_ID = 'experimental-classical-ridge-v1';

/**
 * Computes a fast integral-image-free box blur grayscale buffer for local
 * adaptive background subtraction (Black-Hat crease enhancement).
 */
function boxBlur(src, width, height, radius) {
  const tmp = new Float32Array(width * height);
  const dst = new Float32Array(width * height);

  // Horizontal pass
  for (let y = 0; y < height; y += 1) {
    let sum = 0;
    const row = y * width;
    for (let x = -radius; x <= radius; x += 1) {
      sum += src[row + Math.max(0, Math.min(width - 1, x))];
    }
    const win = radius * 2 + 1;
    for (let x = 0; x < width; x += 1) {
      tmp[row + x] = sum / win;
      const removeX = Math.max(0, Math.min(width - 1, x - radius));
      const addX = Math.max(0, Math.min(width - 1, x + radius + 1));
      sum += src[row + addX] - src[row + removeX];
    }
  }

  // Vertical pass
  const win = radius * 2 + 1;
  for (let x = 0; x < width; x += 1) {
    let sum = 0;
    for (let y = -radius; y <= radius; y += 1) {
      sum += tmp[Math.max(0, Math.min(height - 1, y)) * width + x];
    }
    for (let y = 0; y < height; y += 1) {
      dst[y * width + x] = sum / win;
      const removeY = Math.max(0, Math.min(height - 1, y - radius));
      const addY = Math.max(0, Math.min(height - 1, y + radius + 1));
      sum += tmp[addY * width + x] - tmp[removeY * width + x];
    }
  }

  return dst;
}

/**
 * Extracts a canonical grayscale patch [patchSize x patchSize] inside the
 * palm ROI basis from full image RGBA ImageData using bilinear sampling.
 */
function samplePalmPatch(imageData, basis, patchSize = 140) {
  const { width, height, data } = imageData;
  const gray = new Float32Array(patchSize * patchSize);

  for (let py = 0; py < patchSize; py += 1) {
    const v = py / (patchSize - 1);
    for (let px = 0; px < patchSize; px += 1) {
      const u = px / (patchSize - 1);
      const pt = basis.toImagePoint(u, v);
      const sx = Math.max(0, Math.min(width - 1, Math.round(pt.x * (width - 1))));
      const sy = Math.max(0, Math.min(height - 1, Math.round(pt.y * (height - 1))));
      const idx = (sy * width + sx) * 4;
      gray[py * patchSize + px] =
        0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    }
  }

  return gray;
}

/**
 * Computes dark-ridge response map highlighting skin creases deeper/darker than
 * their immediate neighborhood while rejecting broad lighting gradients.
 */
function computeRidgeResponse(gray, size) {
  const smooth = boxBlur(gray, size, size, 1);
  const bg = boxBlur(gray, size, size, 7);
  const ridge = new Float32Array(size * size);
  let sum = 0;
  let sqSum = 0;

  for (let i = 0; i < ridge.length; i += 1) {
    // Positive when pixel is darker than its surrounding palm skin
    const r = Math.max(0, bg[i] - smooth[i]);
    ridge[i] = r;
    sum += r;
    sqSum += r * r;
  }

  const mean = sum / ridge.length;
  const std = Math.sqrt(Math.max(0.0001, sqSum / ridge.length - mean * mean));

  return { ridge, mean, std };
}

/**
 * Computes a qualitative (non-calibrated) experimental evidence label.
 */
function qualitativeConfidence(continuity, meanZScore, lengthRatio) {
  const score = continuity * 0.45 + Math.min(1, meanZScore / 3.2) * 0.35 + Math.min(1, lengthRatio) * 0.2;
  if (score >= 0.72) return 'high';
  if (score >= 0.54) return 'moderate';
  if (score >= 0.4) return 'low';
  return null;
}

/**
 * Traces a continuous dark-ridge path across columns (for transverse Heart/Head lines)
 * or rows (for longitudinal Fate/Sun lines) inside an anatomical search band.
 */
function traceRidgeLine({
  id,
  name,
  ridge,
  mean,
  std,
  size,
  basis,
  orientation, // 'horizontal' | 'vertical' | 'arc'
  bandStart,
  bandEnd,
  crossStart,
  crossEnd,
  minContinuity = 0.42,
  minZScore = 0.85,
  minLengthRatio = 0.32,
}) {
  const steps = [];
  const startIdx = Math.max(2, Math.floor(bandStart * (size - 1)));
  const endIdx = Math.min(size - 3, Math.floor(bandEnd * (size - 1)));
  const cStart = Math.max(2, Math.floor(crossStart * (size - 1)));
  const cEnd = Math.min(size - 3, Math.floor(crossEnd * (size - 1)));

  let prevCross = null;
  let strongSteps = 0;
  let zSum = 0;
  let breakCount = 0;
  let inGap = false;

  const threshold = mean + std * minZScore;
  const maxStepDrift = orientation === 'arc' ? 4 : 3;

  for (let primary = startIdx; primary <= endIdx; primary += 1) {
    let bestCross = -1;
    let bestVal = -1;

    // For arc (life line), shift expected horizontal center gradually outward as we descend toward wrist.
    let searchMin = cStart;
    let searchMax = cEnd;
    if (orientation === 'arc') {
      const progress = (primary - startIdx) / Math.max(1, endIdx - startIdx);
      const center = cStart + (cEnd - cStart) * Math.sin(progress * Math.PI * 0.65);
      searchMin = Math.max(2, Math.floor(center - size * 0.1));
      searchMax = Math.min(size - 3, Math.floor(center + size * 0.1));
    }

    if (prevCross !== null) {
      searchMin = Math.max(searchMin, prevCross - maxStepDrift);
      searchMax = Math.min(searchMax, prevCross + maxStepDrift);
    }

    for (let cross = searchMin; cross <= searchMax; cross += 1) {
      const val =
        orientation === 'horizontal'
          ? ridge[cross * size + primary]
          : ridge[primary * size + cross];
      if (val > bestVal) {
        bestVal = val;
        bestCross = cross;
      }
    }

    const zScore = (bestVal - mean) / std;
    const isStrong = bestVal >= threshold && bestCross >= 0;

    if (isStrong) {
      strongSteps += 1;
      zSum += zScore;
      inGap = false;
      prevCross = bestCross;
      const u = orientation === 'horizontal' ? primary / (size - 1) : bestCross / (size - 1);
      const v = orientation === 'horizontal' ? bestCross / (size - 1) : primary / (size - 1);
      steps.push({ u, v, strength: Math.min(1, zScore / 3.5) });
    } else if (steps.length > 0 && !inGap) {
      breakCount += 1;
      inGap = true;
    }
  }

  const spanCount = Math.max(1, endIdx - startIdx + 1);
  const continuity = strongSteps / spanCount;
  const meanZScore = strongSteps > 0 ? zSum / strongSteps : 0;

  let lengthRatio = 0;
  if (steps.length >= 2) {
    let totalLen = 0;
    for (let i = 1; i < steps.length; i += 1) {
      totalLen += Math.hypot(steps[i].u - steps[i - 1].u, steps[i].v - steps[i - 1].v);
    }
    lengthRatio = Math.min(1, totalLen / Math.max(0.01, bandEnd - bandStart));
  }

  const confidenceLabel = qualitativeConfidence(continuity, meanZScore, lengthRatio);
  const detected =
    Boolean(confidenceLabel) &&
    steps.length >= 12 &&
    continuity >= minContinuity &&
    meanZScore >= minZScore &&
    lengthRatio >= minLengthRatio;

  if (!detected) {
    return {
      id,
      name,
      status: 'not_detected',
      confidenceLabel: null,
      path: [],
      metrics: {
        lengthRatio: Math.round(lengthRatio * 100) / 100,
        continuity: Math.round(continuity * 100) / 100,
        meanRidgeStrength: Math.round(meanZScore * 100) / 100,
        curvature: 'unknown',
        breaks: breakCount,
        slope: 'unknown',
      },
      qualityNotes:
        'Experimental classical ridge tracing did not find sufficient continuous contrast in this anatomical band.',
      reasonIfMissing:
        continuity < minContinuity
          ? 'Crease contrast was interrupted or too faint across this region.'
          : meanZScore < minZScore
          ? 'Ridge contrast did not stand out clearly from surrounding palm lighting.'
          : 'Detected ridge segment was too short to label reliably.',
    };
  }

  // Estimate curvature & slope from normalized trace points
  const first = steps[0];
  const last = steps[steps.length - 1];
  const mid = steps[Math.floor(steps.length / 2)];
  const dx = last.u - first.u;
  const dy = last.v - first.v;
  const lineDist = Math.max(0.001, Math.hypot(dx, dy));
  const midDev =
    Math.abs(dy * mid.u - dx * mid.v + last.u * first.v - last.v * first.u) / lineDist;

  const curvature = midDev > 0.055 ? 'curved' : midDev > 0.028 ? 'gently_curved' : 'straight';
  const slope =
    orientation === 'horizontal'
      ? dy < -0.05
        ? 'rising'
        : dy > 0.05
        ? 'sloping'
        : 'level'
      : 'vertical';

  const lengthCategory =
    lengthRatio >= 0.72 ? 'long' : lengthRatio >= 0.48 ? 'medium' : 'short';
  const depthCategory =
    meanZScore >= 2.2 ? 'clear' : meanZScore >= 1.4 ? 'moderate' : 'faint';

  // Downsample path cleanly to <= 18 points mapped back to normalized image coordinates
  const stride = Math.max(1, Math.floor(steps.length / 16));
  const imagePath = [];
  for (let i = 0; i < steps.length; i += stride) {
    imagePath.push(basis.toImagePoint(steps[i].u, steps[i].v));
  }
  const lastStep = steps[steps.length - 1];
  const lastPt = basis.toImagePoint(lastStep.u, lastStep.v);
  if (imagePath[imagePath.length - 1] !== lastPt) {
    imagePath.push(lastPt);
  }

  return {
    id,
    name,
    status: 'detected',
    confidenceLabel,
    path: imagePath,
    metrics: {
      lengthRatio: Math.round(lengthRatio * 100) / 100,
      lengthCategory,
      depthCategory,
      continuity: Math.round(continuity * 100) / 100,
      meanRidgeStrength: Math.round(meanZScore * 100) / 100,
      curvature,
      breaks: Math.min(breakCount, 6),
      slope,
      branchingHint: breakCount >= 2 ? 'possible_branches_or_forks' : 'none_clear',
    },
    qualityNotes:
      'Detected via experimental classical ridge tracing (non-calibrated qualitative estimate). Lighting, shadows, and hand angle can shift crease paths.',
    reasonIfMissing: null,
  };
}

/**
 * Modular palm-line extraction entry point.
 * Can be replaced in the future with a pretrained ONNX/U-Net segmentation model
 * implementing the same return schema.
 */
export function extractPalmLines({ imageData, landmarks }) {
  if (!imageData || !Array.isArray(landmarks) || landmarks.length < 21) {
    return {
      method: PALM_LINE_METHOD_ID,
      experimental: true,
      roiCorners: [],
      lines: [],
    };
  }

  const basis = buildPalmRoiBasis(landmarks);
  const patchSize = 140;
  const gray = samplePalmPatch(imageData, basis, patchSize);
  const { ridge, mean, std } = computeRidgeResponse(gray, patchSize);

  const lines = [
    traceRidgeLine({
      id: 'heart',
      name: 'Heart Line',
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'horizontal',
      bandStart: 0.16,
      bandEnd: 0.92,
      crossStart: 0.18,
      crossEnd: 0.41,
      minContinuity: 0.44,
      minZScore: 0.9,
      minLengthRatio: 0.36,
    }),
    traceRidgeLine({
      id: 'head',
      name: 'Head Line',
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'horizontal',
      bandStart: 0.12,
      bandEnd: 0.86,
      crossStart: 0.39,
      crossEnd: 0.62,
      minContinuity: 0.44,
      minZScore: 0.9,
      minLengthRatio: 0.36,
    }),
    traceRidgeLine({
      id: 'life',
      name: 'Life Line',
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'arc',
      bandStart: 0.36,
      bandEnd: 0.95,
      crossStart: 0.16,
      crossEnd: 0.48,
      minContinuity: 0.44,
      minZScore: 0.9,
      minLengthRatio: 0.34,
    }),
    traceRidgeLine({
      id: 'fate',
      name: 'Fate Line',
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'vertical',
      bandStart: 0.28,
      bandEnd: 0.92,
      crossStart: 0.38,
      crossEnd: 0.62,
      minContinuity: 0.46,
      minZScore: 1.05,
      minLengthRatio: 0.35,
    }),
    traceRidgeLine({
      id: 'sun',
      name: 'Sun Line',
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'vertical',
      bandStart: 0.22,
      bandEnd: 0.72,
      crossStart: 0.6,
      crossEnd: 0.8,
      minContinuity: 0.5,
      minZScore: 1.15,
      minLengthRatio: 0.32,
    }),
  ];

  return {
    method: PALM_LINE_METHOD_ID,
    experimental: true,
    roiCorners: basis.corners,
    lines,
  };
}
