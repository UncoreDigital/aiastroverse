import { buildPalmRoiBasis } from './handGeometry.js';

export const PALM_LINE_METHOD_ID = 'experimental-multiscale-hessian-dp-v2';

/**
 * Fast separable box blur used to approximate Gaussian smoothing at multiple
 * spatial scales without external libraries.
 */
function boxBlur(src, width, height, radius) {
  if (radius <= 0) return Float32Array.from(src);
  const tmp = new Float32Array(width * height);
  const dst = new Float32Array(width * height);
  const win = radius * 2 + 1;

  for (let y = 0; y < height; y += 1) {
    const row = y * width;
    let sum = 0;
    for (let x = -radius; x <= radius; x += 1) {
      sum += src[row + Math.max(0, Math.min(width - 1, x))];
    }
    for (let x = 0; x < width; x += 1) {
      tmp[row + x] = sum / win;
      const removeX = Math.max(0, Math.min(width - 1, x - radius));
      const addX = Math.max(0, Math.min(width - 1, x + radius + 1));
      sum += src[row + addX] - src[row + removeX];
    }
  }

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
 * palm ROI basis using true 4-tap bilinear interpolation (never nearest-neighbor).
 */
function samplePalmPatchBilinear(imageData, basis, patchSize = 256) {
  const { width, height, data } = imageData;
  const gray = new Float32Array(patchSize * patchSize);
  const lumAt = (ix, iy) => {
    const cx = Math.max(0, Math.min(width - 1, ix));
    const cy = Math.max(0, Math.min(height - 1, iy));
    const idx = (cy * width + cx) * 4;
    return 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
  };

  for (let py = 0; py < patchSize; py += 1) {
    const v = py / (patchSize - 1);
    for (let px = 0; px < patchSize; px += 1) {
      const u = px / (patchSize - 1);
      const pt = basis.toImagePoint(u, v);
      const fx = pt.x * (width - 1);
      const fy = pt.y * (height - 1);
      const x0 = Math.floor(fx);
      const y0 = Math.floor(fy);
      const tx = fx - x0;
      const ty = fy - y0;

      const l00 = lumAt(x0, y0);
      const l10 = lumAt(x0 + 1, y0);
      const l01 = lumAt(x0, y0 + 1);
      const l11 = lumAt(x0 + 1, y0 + 1);

      const top = l00 + (l10 - l00) * tx;
      const bottom = l01 + (l11 - l01) * tx;
      gray[py * patchSize + px] = top + (bottom - top) * ty;
    }
  }

  return gray;
}

/**
 * Local adaptive illumination normalization removing broad flash gradients and
 * palm-edge shadows while keeping skin crease contrast comparable across hands.
 */
function normalizeIllumination(gray, size) {
  const bg = boxBlur(gray, size, size, 16);
  const diff = new Float32Array(size * size);
  let sum = 0;
  let sqSum = 0;

  for (let i = 0; i < gray.length; i += 1) {
    const d = gray[i] - bg[i];
    diff[i] = d;
    sum += d;
    sqSum += d * d;
  }

  const mean = sum / diff.length;
  const std = Math.sqrt(Math.max(1e-4, sqSum / diff.length - mean * mean));
  const out = new Float32Array(diff.length);
  for (let i = 0; i < diff.length; i += 1) {
    // Clamp extreme outliers (rings, stray hair, sharp edge speculars)
    out[i] = Math.max(-4, Math.min(4, (diff[i] - mean) / std));
  }
  return out;
}

/**
 * Original pure-JS multi-scale Hessian-inspired dark-ridge (valley) filter.
 *
 * A genuine palm crease is darker than adjacent skin across one axis
 * (principal eigenvalue lambda1 > 0) and relatively flat along its length
 * (|lambda2| << lambda1). Blobness suppression filters out dots/noise, while
 * multi-scale max pooling catches both fine Fate/Sun lines and broader Life/Heart creases.
 */
function computeMultiscaleHessianRidge(normGray, size) {
  const scales = [1, 2, 4];
  const combined = new Float32Array(size * size);
  const beta2 = 2 * 0.55 * 0.55;
  const c2 = 2 * 0.45 * 0.45;

  for (const r of scales) {
    // Two box-blur passes approximate Gaussian smoothing at scale sigma ~ r
    const s = boxBlur(boxBlur(normGray, size, size, r), size, size, r);
    const scaleWeight = Math.pow(r + 0.5, 1.35);

    for (let y = 2; y < size - 2; y += 1) {
      const row = y * size;
      for (let x = 2; x < size - 2; x += 1) {
        const idx = row + x;
        const Ixx = s[idx + 1] - 2 * s[idx] + s[idx - 1];
        const Iyy = s[idx + size] - 2 * s[idx] + s[idx - size];
        const Ixy =
          (s[idx + size + 1] - s[idx + size - 1] - s[idx - size + 1] + s[idx - size - 1]) * 0.25;

        // Analytic eigenvalues of 2x2 symmetric Hessian matrix
        const trace = Ixx + Iyy;
        const disc = Math.sqrt(Math.max(0, (Ixx - Iyy) * (Ixx - Iyy) + 4 * Ixy * Ixy));
        const eigA = 0.5 * (trace + disc);
        const eigB = 0.5 * (trace - disc);

        const [l1, l2] = Math.abs(eigA) >= Math.abs(eigB) ? [eigA, eigB] : [eigB, eigA];

        // Dark valley creases produce positive principal second derivative (concave upward)
        if (l1 <= 0) continue;

        const scaledL1 = l1 * scaleWeight;
        const scaledL2 = l2 * scaleWeight;
        const rb = Math.abs(scaledL2) / (Math.abs(scaledL1) + 1e-4);
        const structure = scaledL1 * scaledL1 + scaledL2 * scaledL2;
        const response =
          Math.exp(-(rb * rb) / beta2) * (1 - Math.exp(-structure / c2)) * scaledL1;

        if (response > combined[idx]) {
          combined[idx] = response;
        }
      }
    }
  }

  let sum = 0;
  let sqSum = 0;
  for (let i = 0; i < combined.length; i += 1) {
    sum += combined[i];
    sqSum += combined[i] * combined[i];
  }
  const mean = sum / combined.length;
  const std = Math.sqrt(Math.max(1e-5, sqSum / combined.length - mean * mean));

  return { ridge: combined, mean, std };
}

/**
 * Classifies qualitative confidence (non-calibrated experimental estimate).
 * Automatically caps confidence at 'low' when `qualityDowngrade` is true.
 */
function classifyLineConfidence({ continuity, meanZScore, lengthRatio, qualityDowngrade }) {
  const score =
    continuity * 0.42 +
    Math.min(1, meanZScore / 3.4) * 0.36 +
    Math.min(1, lengthRatio) * 0.22;

  let label = null;
  if (score >= 0.7) label = 'high';
  else if (score >= 0.52) label = 'moderate';
  else if (score >= 0.36) label = 'low';

  if (!label) return null;
  if (qualityDowngrade) return 'low';
  return label;
}

/**
 * Maps canonical normalized palm coordinates (u: thumb=0 -> pinky=1, v: knuckles=0 -> wrist=1)
 * to clear anatomical zone labels for human-readable observations.
 */
function describePalmZone(lineId, u, v) {
  if (lineId === 'heart' || lineId === 'head') {
    if (u >= 0.78) return 'outer pinky edge';
    if (u >= 0.62) return 'below ring finger';
    if (u >= 0.44) return 'below middle finger';
    if (u >= 0.26) return 'between index & middle';
    return 'radial index side';
  }
  if (lineId === 'life') {
    if (v <= 0.48) return 'near thumb-index web';
    if (v <= 0.72) return 'around upper thumb curve';
    return 'toward lower wrist curve';
  }
  if (lineId === 'fate') {
    if (v <= 0.38) return 'upper palm near middle mount';
    if (v <= 0.66) return 'central palm';
    return 'lower palm near wrist';
  }
  if (v <= 0.38) return 'below ring finger (Apollo mount)';
  if (v <= 0.64) return 'upper-mid ring side';
  return 'mid-lower palm';
}

/**
 * Scans strictly OFF the traced main crease path for a genuine diverging
 * secondary dark ridge (fork/branch). Never infers branching from gaps!
 */
function detectBranchForks({ steps, ridge, mean, std, size, orientation, qualityDowngrade }) {
  if (qualityDowngrade) {
    return { status: 'not_assessed', forkCount: 0, note: 'Image quality was too degraded to assess fine crease branching reliably.' };
  }
  if (!steps || steps.length < 18) {
    return { status: 'not_assessed', forkCount: 0, note: 'Traced segment was too short to evaluate diverging forks.' };
  }

  const branchThreshold = mean + std * 1.45;
  const startI = Math.floor(steps.length * 0.2);
  const endI = Math.floor(steps.length * 0.85);
  let forkCount = 0;
  let lastForkPrimary = -999;

  for (let i = startI; i < endI; i += 1) {
    const pt = steps[i];
    const px = Math.round(pt.u * (size - 1));
    const py = Math.round(pt.v * (size - 1));
    const primaryCoord = orientation === 'horizontal' ? px : py;

    if (primaryCoord - lastForkPrimary < 18) continue;

    for (const side of [-1, 1]) {
      let alignedStrong = 0;
      // Walk diagonally away from the main path (offsets 6..18 px)
      for (let d = 6; d <= 18; d += 1) {
        const slopeOffset = Math.round(d * 0.65);
        const sx = orientation === 'horizontal' ? px + slopeOffset : px + side * d;
        const sy = orientation === 'horizontal' ? py + side * d : py + slopeOffset;
        if (sx < 2 || sx >= size - 2 || sy < 2 || sy >= size - 2) break;
        if (ridge[sy * size + sx] >= branchThreshold) {
          alignedStrong += 1;
        }
      }

      if (alignedStrong >= 8) {
        forkCount += 1;
        lastForkPrimary = primaryCoord;
        break;
      }
    }
  }

  if (forkCount > 0) {
    return {
      status: 'detected',
      forkCount: Math.min(forkCount, 3),
      note: `Detected ${Math.min(forkCount, 3)} diverging secondary ridge${
        forkCount === 1 ? '' : 's'
      } beside the main crease.`,
    };
  }

  return {
    status: 'not_detected',
    forkCount: 0,
    note: 'No clear diverging crease branches met the continuity threshold.',
  };
}

/**
 * Continuity-aware Dynamic Programming (DP) path search inside an anatomical band.
 * Replaces fragile greedy column-by-column peak picking.
 */
function traceCreaseDP({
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
  minContinuity = 0.4,
  minZScore = 0.95,
  minLengthRatio = 0.28,
  qualityDowngrade = false,
}) {
  const startIdx = Math.max(3, Math.floor(bandStart * (size - 1)));
  const endIdx = Math.min(size - 4, Math.floor(bandEnd * (size - 1)));
  const stepsCount = Math.max(1, endIdx - startIdx + 1);
  const cMinGlobal = Math.max(3, Math.floor(crossStart * (size - 1)));
  const cMaxGlobal = Math.min(size - 4, Math.floor(crossEnd * (size - 1)));
  const crossSpan = Math.max(1, cMaxGlobal - cMinGlobal + 1);

  const maxJump = orientation === 'arc' ? 4 : 3;
  const smoothPenalty = 0.35;

  const dp = new Float32Array(stepsCount * crossSpan);
  const back = new Int16Array(stepsCount * crossSpan);
  dp.fill(-1e9);
  back.fill(-1);

  const sampleRidge = (primary, cross) =>
    orientation === 'horizontal'
      ? ridge[cross * size + primary]
      : ridge[primary * size + cross];

  const zAt = (val) => (val - mean) / std;

  const corridorForStep = (t) => {
    if (orientation !== 'arc') return [0, crossSpan - 1];
    // Adaptive curve around the Venus/thumb mound based on palm coordinates
    const p = t / Math.max(1, stepsCount - 1);
    const arcFrac = Math.sin(p * Math.PI * 0.72);
    const center = Math.round(arcFrac * (crossSpan - 1) * 0.75);
    const halfW = Math.max(10, Math.round(crossSpan * 0.34));
    return [Math.max(0, center - halfW), Math.min(crossSpan - 1, center + halfW)];
  };

  // Initialize first row of DP
  const [initLo, initHi] = corridorForStep(0);
  for (let c = initLo; c <= initHi; c += 1) {
    dp[c] = zAt(sampleRidge(startIdx, cMinGlobal + c));
  }

  // Forward DP accumulation
  for (let t = 1; t < stepsCount; t += 1) {
    const primary = startIdx + t;
    const [lo, hi] = corridorForStep(t);
    const rowOff = t * crossSpan;
    const prevOff = (t - 1) * crossSpan;

    for (let c = lo; c <= hi; c += 1) {
      const nodeScore = zAt(sampleRidge(primary, cMinGlobal + c));
      let bestPrevScore = -1e9;
      let bestPrevC = -1;

      const pLo = Math.max(0, c - maxJump);
      const pHi = Math.min(crossSpan - 1, c + maxJump);
      for (let pc = pLo; pc <= pHi; pc += 1) {
        const candidate = dp[prevOff + pc] - smoothPenalty * Math.abs(c - pc);
        if (candidate > bestPrevScore) {
          bestPrevScore = candidate;
          bestPrevC = pc;
        }
      }

      if (bestPrevC >= 0) {
        dp[rowOff + c] = bestPrevScore + nodeScore;
        back[rowOff + c] = bestPrevC;
      }
    }
  }

  // Backtrack optimal path
  let bestEndC = 0;
  let bestEndVal = -1e9;
  const lastRow = (stepsCount - 1) * crossSpan;
  for (let c = 0; c < crossSpan; c += 1) {
    if (dp[lastRow + c] > bestEndVal) {
      bestEndVal = dp[lastRow + c];
      bestEndC = c;
    }
  }

  const rawPath = new Array(stepsCount);
  let curC = bestEndC;
  for (let t = stepsCount - 1; t >= 0; t -= 1) {
    const primary = startIdx + t;
    const cross = cMinGlobal + Math.max(0, curC);
    const val = sampleRidge(primary, cross);
    const z = zAt(val);
    rawPath[t] = {
      u: orientation === 'horizontal' ? primary / (size - 1) : cross / (size - 1),
      v: orientation === 'horizontal' ? cross / (size - 1) : primary / (size - 1),
      z,
      strong: z >= minZScore,
    };
    const prevC = back[t * crossSpan + Math.max(0, curC)];
    curC = prevC >= 0 ? prevC : curC;
  }

  // Trim weak leading/trailing ends so short creases aren't artificially stretched
  let firstStrong = rawPath.findIndex((p) => p.strong);
  let lastStrong = -1;
  for (let i = rawPath.length - 1; i >= 0; i -= 1) {
    if (rawPath[i].strong) {
      lastStrong = i;
      break;
    }
  }

  const notDetected = (reason) => ({
    id,
    name,
    status: 'not_detected',
    confidenceLabel: null,
    path: [],
    metrics: {
      lengthRatio: 0,
      lengthCategory: 'unknown',
      depthCategory: 'unknown',
      continuity: 0,
      meanRidgeStrength: 0,
      curvature: 'unknown',
      curvatureRatio: 0,
      slope: 'unknown',
      slopeDeg: null,
      breaks: 0,
      startZone: null,
      endZone: null,
      branching: { status: 'not_assessed', forkCount: 0, note: 'Line was not detected reliably.' },
    },
    qualityNotes:
      'Multi-scale Hessian ridge tracing did not find sufficient continuous contrast in this anatomical band.',
    reasonIfMissing: reason,
  });

  if (firstStrong < 0 || lastStrong - firstStrong < 18) {
    return notDetected(
      'Crease contrast was too faint or disconnected across this region to label reliably.'
    );
  }

  const trimmed = rawPath.slice(firstStrong, lastStrong + 1);
  let strongCount = 0;
  let zSum = 0;
  let gaps = 0;
  let inGap = false;
  let totalArcLen = 0;

  for (let i = 0; i < trimmed.length; i += 1) {
    const pt = trimmed[i];
    if (pt.strong) {
      strongCount += 1;
      zSum += pt.z;
      inGap = false;
    } else if (!inGap) {
      gaps += 1;
      inGap = true;
    }
    if (i > 0) {
      totalArcLen += Math.hypot(pt.u - trimmed[i - 1].u, pt.v - trimmed[i - 1].v);
    }
  }

  const spanRatio = trimmed.length / Math.max(1, stepsCount);
  const continuity = strongCount / Math.max(1, trimmed.length);
  const meanZScore = strongCount > 0 ? zSum / strongCount : 0;
  const lengthRatio = Math.min(1, totalArcLen / Math.max(0.01, bandEnd - bandStart));

  const confidenceLabel = classifyLineConfidence({
    continuity,
    meanZScore,
    lengthRatio: Math.max(lengthRatio, spanRatio),
    qualityDowngrade,
  });

  const passesFull =
    Boolean(confidenceLabel) &&
    continuity >= minContinuity &&
    meanZScore >= minZScore &&
    lengthRatio >= minLengthRatio;

  const passesUncertain =
    !passesFull &&
    continuity >= minContinuity * 0.72 &&
    meanZScore >= minZScore * 0.8 &&
    lengthRatio >= minLengthRatio * 0.7;

  if (!passesFull && !passesUncertain) {
    return notDetected(
      continuity < minContinuity
        ? 'Ridge trace contained too many interruptions to confirm this line.'
        : meanZScore < minZScore
        ? 'Local crease contrast did not rise sufficiently above surrounding skin texture.'
        : 'Visible ridge segment was too short to distinguish reliably.'
    );
  }

  const status = qualityDowngrade ? 'uncertain' : passesFull ? 'detected' : 'uncertain';
  const finalConfidence =
    status === 'uncertain' ? 'low' : confidenceLabel || 'low';

  // Compute real geometric descriptors from the trimmed continuous path
  const first = trimmed[0];
  const last = trimmed[trimmed.length - 1];
  const dx = last.u - first.u;
  const dy = last.v - first.v;
  const chordLen = Math.max(1e-4, Math.hypot(dx, dy));

  let maxSignedDev = 0;
  for (let i = 1; i < trimmed.length - 1; i += 1) {
    const p = trimmed[i];
    const distPerp = Math.abs(dy * p.u - dx * p.v + last.u * first.v - last.v * first.u) / chordLen;
    if (distPerp > maxSignedDev) maxSignedDev = distPerp;
  }

  const curvatureRatio = maxSignedDev / chordLen;
  const curvature =
    curvatureRatio >= 0.14 ? 'curved' : curvatureRatio >= 0.065 ? 'gently_curved' : 'straight';

  // Slope relative to horizontal axis for Heart/Head (negative dy = rising toward fingers)
  const rawAngleDeg = Math.atan2(dy, Math.abs(dx) < 1e-4 ? 1e-4 : dx) * (180 / Math.PI);
  const slope =
    orientation === 'horizontal'
      ? dy < -0.045
        ? 'rising'
        : dy > 0.045
        ? 'sloping'
        : 'level'
      : orientation === 'arc'
      ? 'curving_arc'
      : 'vertical';

  const lengthCategory =
    lengthRatio >= 0.68 ? 'long' : lengthRatio >= 0.44 ? 'medium' : 'short';
  const depthCategory =
    meanZScore >= 2.3 ? 'clear' : meanZScore >= 1.45 ? 'moderate' : 'faint';

  const startZone = describePalmZone(id, first.u, first.v);
  const endZone = describePalmZone(id, last.u, last.v);

  const branching =
    status === 'detected'
      ? detectBranchForks({
          steps: trimmed,
          ridge,
          mean,
          std,
          size,
          orientation,
          qualityDowngrade,
        })
      : {
          status: 'not_assessed',
          forkCount: 0,
          note: 'Branching is not assessed when a line is marked uncertain.',
        };

  // Downsample path cleanly for canvas annotation (<= 22 vertices)
  const stride = Math.max(1, Math.floor(trimmed.length / 20));
  const imagePath = [];
  for (let i = 0; i < trimmed.length; i += stride) {
    imagePath.push(basis.toImagePoint(trimmed[i].u, trimmed[i].v));
  }
  const endPt = basis.toImagePoint(last.u, last.v);
  const prevOut = imagePath[imagePath.length - 1];
  if (!prevOut || Math.hypot(prevOut.x - endPt.x, prevOut.y - endPt.y) > 1e-4) {
    imagePath.push(endPt);
  }

  return {
    id,
    name,
    status,
    confidenceLabel: finalConfidence,
    path: imagePath,
    metrics: {
      lengthRatio: Math.round(lengthRatio * 100) / 100,
      lengthCategory,
      depthCategory,
      continuity: Math.round(continuity * 100) / 100,
      meanRidgeStrength: Math.round(meanZScore * 100) / 100,
      curvature,
      curvatureRatio: Math.round(curvatureRatio * 100) / 100,
      breaks: Math.min(gaps, 8),
      slope,
      slopeDeg: Math.round(rawAngleDeg * 10) / 10,
      startZone,
      endZone,
      branching,
    },
    qualityNotes:
      status === 'uncertain'
        ? qualityDowngrade
          ? 'Confidence downgraded due to lighting or focus issues. Retake in even daylight for clearer results.'
          : 'Partial or lower-contrast ridge detected; interpret cautiously.'
        : 'Detected via experimental multi-scale Hessian ridge + dynamic-programming path search (classical CV, not a trained segmentation model).',
    reasonIfMissing: null,
  };
}

/**
 * Modular palm-line extraction entry point (v2).
 * Compatible with dropping in a trained ONNX/U-Net segmentation model in the future.
 */
export function extractPalmLines({
  imageData,
  landmarks,
  qualityDowngrade = false,
}) {
  if (!imageData || !Array.isArray(landmarks) || landmarks.length < 21) {
    return {
      method: PALM_LINE_METHOD_ID,
      experimental: true,
      patchSize: 0,
      roiCorners: [],
      lines: [],
    };
  }

  const basis = buildPalmRoiBasis(landmarks);
  const patchSize = 256;
  const gray = samplePalmPatchBilinear(imageData, basis, patchSize);
  const norm = normalizeIllumination(gray, patchSize);
  const { ridge, mean, std } = computeMultiscaleHessianRidge(norm, patchSize);

  const lines = [
    traceCreaseDP({
      id: 'heart',
      name: 'Heart Line',
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'horizontal',
      bandStart: 0.14,
      bandEnd: 0.94,
      crossStart: 0.16,
      crossEnd: 0.41,
      minContinuity: 0.42,
      minZScore: 1.0,
      minLengthRatio: 0.3,
      qualityDowngrade,
    }),
    traceCreaseDP({
      id: 'head',
      name: 'Head Line',
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'horizontal',
      bandStart: 0.1,
      bandEnd: 0.88,
      crossStart: 0.38,
      crossEnd: 0.64,
      minContinuity: 0.42,
      minZScore: 1.0,
      minLengthRatio: 0.3,
      qualityDowngrade,
    }),
    traceCreaseDP({
      id: 'life',
      name: 'Life Line',
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'arc',
      bandStart: 0.34,
      bandEnd: 0.96,
      crossStart: 0.14,
      crossEnd: 0.52,
      minContinuity: 0.4,
      minZScore: 1.0,
      minLengthRatio: 0.3,
      qualityDowngrade,
    }),
    traceCreaseDP({
      id: 'fate',
      name: 'Fate Line',
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'vertical',
      bandStart: 0.25,
      bandEnd: 0.94,
      crossStart: 0.36,
      crossEnd: 0.64,
      minContinuity: 0.44,
      minZScore: 1.15,
      minLengthRatio: 0.32,
      qualityDowngrade,
    }),
    traceCreaseDP({
      id: 'sun',
      name: 'Sun Line',
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'vertical',
      bandStart: 0.2,
      bandEnd: 0.75,
      crossStart: 0.58,
      crossEnd: 0.82,
      minContinuity: 0.46,
      minZScore: 1.25,
      minLengthRatio: 0.28,
      qualityDowngrade,
    }),
  ];

  return {
    method: PALM_LINE_METHOD_ID,
    experimental: true,
    patchSize,
    qualityDowngrade,
    roiCorners: basis.corners,
    lines,
  };
}
