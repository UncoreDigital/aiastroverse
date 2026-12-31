import { buildPalmRoiBasis } from './handGeometry.js';

export const PALM_LINE_METHOD_ID = 'experimental-clahe-hessian-dp-v3';

/**
 * Fast separable box blur used to approximate Gaussian smoothing at multiple
 * spatial scales without external dependencies.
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
 * Gentle edge-preserving 3×3 denoise: blends original pixel (65%) with a light
 * Gaussian-weighted neighbourhood (35%) to suppress sensor grain & fine skin pores
 * while keeping faint palm creases crisp.
 */
function gentleDenoise3x3(src, size) {
  const dst = new Float32Array(src.length);
  for (let y = 0; y < size; y += 1) {
    const ym = Math.max(0, y - 1);
    const yp = Math.min(size - 1, y + 1);
    for (let x = 0; x < size; x += 1) {
      const xm = Math.max(0, x - 1);
      const xp = Math.min(size - 1, x + 1);
      const c = src[y * size + x];
      const blur =
        (src[ym * size + xm] + 2 * src[ym * size + x] + src[ym * size + xp] +
          2 * src[y * size + xm] + 4 * c + 2 * src[y * size + xp] +
          src[yp * size + xm] + 2 * src[yp * size + x] + src[yp * size + xp]) /
        16;
      dst[y * size + x] = c * 0.65 + blur * 0.35;
    }
  }
  return dst;
}

/**
 * Extracts a canonical grayscale patch [patchSize x patchSize] inside the
 * palm ROI basis using true 4-tap bilinear interpolation (never nearest-neighbor).
 * Original imageData is never mutated.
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
 * Pure-JS Contrast Limited Adaptive Histogram Equalization (CLAHE) with bilinear
 * tile interpolation. Enhances faint creases across varied skin tones and uneven
 * lighting while clipping histogram peaks so flat skin noise is never amplified.
 */
function applyClahe(gray, size, gridCount = 8, clipFactor = 2.0) {
  let gMin = 255;
  let gMax = 0;
  for (let i = 0; i < gray.length; i += 1) {
    if (gray[i] < gMin) gMin = gray[i];
    if (gray[i] > gMax) gMax = gray[i];
  }
  const range = gMax - gMin;
  // Flat/uniform patch — do NOT amplify numerical noise!
  if (range < 4) return Float32Array.from(gray);

  const BINS = 64;
  const tileSize = size / gridCount;
  const cdfs = new Array(gridCount * gridCount);

  for (let ty = 0; ty < gridCount; ty += 1) {
    const y0 = Math.floor(ty * tileSize);
    const y1 = Math.min(size, Math.floor((ty + 1) * tileSize));
    for (let tx = 0; tx < gridCount; tx += 1) {
      const x0 = Math.floor(tx * tileSize);
      const x1 = Math.min(size, Math.floor((tx + 1) * tileSize));
      const hist = new Float32Array(BINS);
      let count = 0;

      for (let y = y0; y < y1; y += 1) {
        const row = y * size;
        for (let x = x0; x < x1; x += 1) {
          const bin = Math.min(
            BINS - 1,
            Math.max(0, Math.floor(((gray[row + x] - gMin) / range) * (BINS - 1)))
          );
          hist[bin] += 1;
          count += 1;
        }
      }

      const clipLimit = Math.max(1, (count / BINS) * clipFactor);
      let excess = 0;
      for (let b = 0; b < BINS; b += 1) {
        if (hist[b] > clipLimit) {
          excess += hist[b] - clipLimit;
          hist[b] = clipLimit;
        }
      }
      const addEach = excess / BINS;
      const cdf = new Float32Array(BINS);
      let running = 0;
      for (let b = 0; b < BINS; b += 1) {
        running += hist[b] + addEach;
        cdf[b] = (running / Math.max(1, count)) * 255;
      }
      cdfs[ty * gridCount + tx] = cdf;
    }
  }

  const out = new Float32Array(gray.length);
  for (let y = 0; y < size; y += 1) {
    const fy = (y + 0.5) / tileSize - 0.5;
    const ty0 = Math.max(0, Math.min(gridCount - 1, Math.floor(fy)));
    const ty1 = Math.max(0, Math.min(gridCount - 1, ty0 + 1));
    const wy = Math.max(0, Math.min(1, fy - ty0));

    const row = y * size;
    for (let x = 0; x < size; x += 1) {
      const fx = (x + 0.5) / tileSize - 0.5;
      const tx0 = Math.max(0, Math.min(gridCount - 1, Math.floor(fx)));
      const tx1 = Math.max(0, Math.min(gridCount - 1, tx0 + 1));
      const wx = Math.max(0, Math.min(1, fx - tx0));

      const bin = Math.min(
        BINS - 1,
        Math.max(0, Math.floor(((gray[row + x] - gMin) / range) * (BINS - 1)))
      );

      const v00 = cdfs[ty0 * gridCount + tx0][bin];
      const v10 = cdfs[ty0 * gridCount + tx1][bin];
      const v01 = cdfs[ty1 * gridCount + tx0][bin];
      const v11 = cdfs[ty1 * gridCount + tx1][bin];

      const top = v00 + (v10 - v00) * wx;
      const bottom = v01 + (v11 - v01) * wx;
      out[row + x] = top + (bottom - top) * wy;
    }
  }

  return out;
}

/**
 * Combines gentle denoising, broad illumination detrending (r=22 so wide creases
 * aren't suppressed), and CLAHE-normalized luminance into a stable crease signal.
 */
function preprocessPalmPatch(gray, size) {
  const denoised = gentleDenoise3x3(gray, size);

  // Broad background illumination detrend (preserves wider deep creases than r=16)
  const bg = boxBlur(denoised, size, size, 22);
  const detrend = new Float32Array(gray.length);
  let sumD = 0;
  let sqSumD = 0;
  for (let i = 0; i < gray.length; i += 1) {
    const d = denoised[i] - bg[i];
    detrend[i] = d;
    sumD += d;
    sqSumD += d * d;
  }
  const meanD = sumD / detrend.length;
  const stdD = Math.sqrt(Math.max(1e-4, sqSumD / detrend.length - meanD * meanD));

  // If patch is effectively uniform / pure low-amplitude grain, keep flat zero map
  if (stdD < 1.25) {
    return { norm: new Float32Array(gray.length), detrend, stdD };
  }

  const clahe = applyClahe(denoised, size, 8, 2.0);
  const claheBg = boxBlur(clahe, size, size, 18);
  const claheDetrend = new Float32Array(gray.length);
  let sumC = 0;
  let sqSumC = 0;
  for (let i = 0; i < gray.length; i += 1) {
    const d = clahe[i] - claheBg[i];
    claheDetrend[i] = d;
    sumC += d;
    sqSumC += d * d;
  }
  const meanC = sumC / claheDetrend.length;
  const stdC = Math.sqrt(Math.max(1e-4, sqSumC / claheDetrend.length - meanC * meanC));

  const norm = new Float32Array(gray.length);
  for (let i = 0; i < gray.length; i += 1) {
    const zRaw = Math.max(-4.5, Math.min(4.5, (detrend[i] - meanD) / stdD));
    const zClahe = Math.max(-4.5, Math.min(4.5, (claheDetrend[i] - meanC) / stdC));
    // Weighted blend keeps raw crease depth truthful while lifting shadowed faint creases
    norm[i] = zRaw * 0.6 + zClahe * 0.4;
  }

  return { norm, detrend, stdD };
}

/**
 * Pure-JS multi-scale Hessian-inspired dark-ridge (valley) filter.
 * Uses interior ROI statistics (excluding 10% border margin) so wrist/background
 * edges do not inflate `std` and suppress genuine fine creases.
 */
function computeMultiscaleHessianRidge(normGray, size) {
  const scales = [1, 2, 3.5];
  const combined = new Float32Array(size * size);
  const beta2 = 2 * 0.55 * 0.55;
  const c2 = 2 * 0.45 * 0.45;

  for (const sigma of scales) {
    const r = Math.max(1, Math.round(sigma));
    const s = boxBlur(boxBlur(normGray, size, size, r), size, size, r);
    const scaleWeight = Math.pow(sigma + 0.5, 1.32);

    for (let y = 2; y < size - 2; y += 1) {
      const row = y * size;
      for (let x = 2; x < size - 2; x += 1) {
        const idx = row + x;
        const Ixx = s[idx + 1] - 2 * s[idx] + s[idx - 1];
        const Iyy = s[idx + size] - 2 * s[idx] + s[idx - size];
        const Ixy =
          (s[idx + size + 1] - s[idx + size - 1] - s[idx - size + 1] + s[idx - size - 1]) * 0.25;

        const trace = Ixx + Iyy;
        const disc = Math.sqrt(Math.max(0, (Ixx - Iyy) * (Ixx - Iyy) + 4 * Ixy * Ixy));
        const eigA = 0.5 * (trace + disc);
        const eigB = 0.5 * (trace - disc);

        const [l1, l2] = Math.abs(eigA) >= Math.abs(eigB) ? [eigA, eigB] : [eigB, eigA];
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

  // Interior-only stats prevent border artifacts from distorting global z-scores
  const margin = Math.floor(size * 0.1);
  let sum = 0;
  let sqSum = 0;
  let count = 0;
  for (let y = margin; y < size - margin; y += 1) {
    const row = y * size;
    for (let x = margin; x < size - margin; x += 1) {
      const val = combined[row + x];
      sum += val;
      sqSum += val * val;
      count += 1;
    }
  }

  const mean = sum / Math.max(1, count);
  const std = Math.sqrt(Math.max(1e-5, sqSum / Math.max(1, count) - mean * mean));

  return { ridge: combined, mean, std };
}

/**
 * Measures true physical crease-vs-flanking-skin SNR on the raw detrended patch
 * plus local sharpness (gradient magnitude) strictly inside this line's region.
 */
function computeLocalCreaseEvidence({
  trimmed,
  detrend,
  ridge,
  mean,
  size,
  orientation,
  bandStart,
  bandEnd,
  crossStart,
  crossEnd,
}) {
  let onVals = 0;
  let offSum = 0;
  let offSqSum = 0;
  let offCount = 0;
  let ridgeOnSum = 0;
  let gradSum = 0;
  let gradCount = 0;

  for (const pt of trimmed) {
    const px = Math.max(2, Math.min(size - 3, Math.round(pt.u * (size - 1))));
    const py = Math.max(2, Math.min(size - 3, Math.round(pt.v * (size - 1))));
    const idx = py * size + px;
    onVals += detrend[idx];
    ridgeOnSum += ridge[idx];

    // Measure max perpendicular crease-wall gradient across ±3 px so wide/deep creases
    // with a flat valley bottom are accurately scored by their true edge sharpness.
    let edgeGrad = 0;
    for (let d = -3; d <= 3; d += 1) {
      const gxPos = orientation === 'horizontal' ? px : Math.max(1, Math.min(size - 2, px + d));
      const gyPos = orientation === 'horizontal' ? Math.max(1, Math.min(size - 2, py + d)) : py;
      const pIdx = gyPos * size + gxPos;
      const gx = Math.abs(detrend[pIdx + 1] - detrend[pIdx - 1]) * 0.5;
      const gy = Math.abs(detrend[pIdx + size] - detrend[pIdx - size]) * 0.5;
      const gMag = Math.hypot(gx, gy);
      if (gMag > edgeGrad) edgeGrad = gMag;
    }
    gradSum += edgeGrad;
    gradCount += 1;

    for (const side of [-1, 1]) {
      for (const offset of [6, 9]) {
        const sx = orientation === 'horizontal' ? px : px + side * offset;
        const sy = orientation === 'horizontal' ? py + side * offset : py;
        if (sx < 1 || sx >= size - 1 || sy < 1 || sy >= size - 1) continue;
        const v = detrend[sy * size + sx];
        offSum += v;
        offSqSum += v * v;
        offCount += 1;
      }
    }
  }

  const onMean = onVals / Math.max(1, trimmed.length);
  const offMean = offCount > 0 ? offSum / offCount : 0;
  const offStd =
    offCount > 0
      ? Math.sqrt(Math.max(4.0, offSqSum / offCount - offMean * offMean))
      : 2.0;

  // Positive rawContrastDrop & SNR mean crease is physically darker than flanking skin
  const rawContrastDrop = Math.max(0, offMean - onMean);
  const localContrastSnr = rawContrastDrop / offStd;
  const localSharpness = gradCount > 0 ? gradSum / gradCount : 0;

  // Mean ridge strength in the line's anatomical search band (excluding traced path)
  const p0 = Math.max(2, Math.floor(bandStart * (size - 1)));
  const p1 = Math.min(size - 3, Math.floor(bandEnd * (size - 1)));
  const c0 = Math.max(2, Math.floor(crossStart * (size - 1)));
  const c1 = Math.min(size - 3, Math.floor(crossEnd * (size - 1)));
  let bandSum = 0;
  let bandCount = 0;
  for (let p = p0; p <= p1; p += 2) {
    for (let c = c0; c <= c1; c += 2) {
      bandSum += orientation === 'horizontal' ? ridge[c * size + p] : ridge[p * size + c];
      bandCount += 1;
    }
  }
  const bandMean = bandCount > 0 ? bandSum / bandCount : mean;
  const ridgeOnMean = ridgeOnSum / Math.max(1, trimmed.length);
  const distinctnessRatio = ridgeOnMean / Math.max(1e-4, bandMean);

  return {
    rawContrastDrop: Math.round(rawContrastDrop * 100) / 100,
    localContrastSnr: Math.round(localContrastSnr * 100) / 100,
    distinctnessRatio: Math.round(distinctnessRatio * 100) / 100,
    localSharpness: Math.round(localSharpness * 100) / 100,
  };
}

/**
 * Evidence-based per-line confidence scoring (never double-penalizes global quality).
 *
 * Weights (sum = 1.0):
 * - continuity        (0.26): uninterrupted crease tracking
 * - localContrastSnr  (0.24): actual crease darkness vs flanking skin
 * - distinctnessRatio (0.20): separation from surrounding search-band noise
 * - lengthRatio       (0.16): anatomical span coverage
 * - localSharpness    (0.14): crispness strictly inside this line's neighbourhood
 */
function classifyLineConfidence({
  continuity,
  rawContrastDrop,
  localContrastSnr,
  distinctnessRatio,
  lengthRatio,
  localSharpness,
  qualityDowngrade,
}) {
  const contNorm = Math.max(0, Math.min(1, continuity));
  const snrNorm = Math.max(0, Math.min(1, localContrastSnr / 2.2));
  const distNorm = Math.max(0, Math.min(1, (distinctnessRatio - 1.0) / 2.2));
  const lenNorm = Math.max(0, Math.min(1, lengthRatio / 0.72));
  const sharpNorm = Math.max(0, Math.min(1, localSharpness / 8.0));

  const score =
    contNorm * 0.26 +
    snrNorm * 0.24 +
    distNorm * 0.2 +
    lenNorm * 0.16 +
    sharpNorm * 0.14;

  let label = null;
  if (
    score >= 0.64 &&
    continuity >= 0.65 &&
    rawContrastDrop >= 12.0 &&
    localContrastSnr >= 1.0 &&
    distinctnessRatio >= 1.5 &&
    localSharpness >= 2.2
  ) {
    label = 'high';
  } else if (
    score >= 0.44 &&
    continuity >= 0.44 &&
    rawContrastDrop >= 6.0 &&
    localContrastSnr >= 0.5 &&
    localSharpness >= 1.2
  ) {
    label = 'moderate';
  } else if (score >= 0.26 && rawContrastDrop >= 4.0 && localSharpness >= 0.8) {
    label = 'low';
  }

  if (!label) return { label: null, score: Math.round(score * 100) / 100 };
  if (qualityDowngrade) {
    return { label: 'low', score: Math.round(score * 100) / 100 };
  }
  return { label, score: Math.round(score * 100) / 100 };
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
  if (lineId === 'mercury') {
    if (v <= 0.38) return 'below pinky (Mercury mount)';
    if (v <= 0.66) return 'outer upper-mid palm';
    return 'outer lower palm';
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
    return {
      status: 'not_assessed',
      forkCount: 0,
      note: 'Image quality was too degraded to assess fine crease branching reliably.',
    };
  }
  if (!steps || steps.length < 18) {
    return {
      status: 'not_assessed',
      forkCount: 0,
      note: 'Traced segment was too short to evaluate diverging forks.',
    };
  }

  const branchThreshold = mean + std * 1.4;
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
 */
function traceCreaseDP({
  id,
  name,
  detrend,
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
  minZScore = 0.9,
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
  const smoothPenalty = 0.34;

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
    const p = t / Math.max(1, stepsCount - 1);
    const arcFrac = Math.sin(p * Math.PI * 0.72);
    const center = Math.round(arcFrac * (crossSpan - 1) * 0.75);
    const halfW = Math.max(10, Math.round(crossSpan * 0.34));
    return [Math.max(0, center - halfW), Math.min(crossSpan - 1, center + halfW)];
  };

  const [initLo, initHi] = corridorForStep(0);
  for (let c = initLo; c <= initHi; c += 1) {
    dp[c] = zAt(sampleRidge(startIdx, cMinGlobal + c));
  }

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
      evidence: null,
      detectionConfidence: 0,
      branching: { status: 'not_assessed', forkCount: 0, note: 'Line was not detected reliably.' },
    },
    qualityNotes:
      'Insufficient continuous ridge contrast in this anatomical band.',
    reasonIfMissing: reason,
  });

  if (firstStrong < 0 || lastStrong - firstStrong < 16) {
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

  const evidence = computeLocalCreaseEvidence({
    trimmed,
    detrend,
    ridge,
    mean,
    size,
    orientation,
    bandStart,
    bandEnd,
    crossStart,
    crossEnd,
  });

  const confResult = classifyLineConfidence({
    continuity,
    rawContrastDrop: evidence.rawContrastDrop,
    localContrastSnr: evidence.localContrastSnr,
    distinctnessRatio: evidence.distinctnessRatio,
    lengthRatio: Math.max(lengthRatio, spanRatio),
    localSharpness: evidence.localSharpness,
    qualityDowngrade,
  });

  const passesFull =
    Boolean(confResult.label) &&
    continuity >= minContinuity &&
    meanZScore >= minZScore &&
    lengthRatio >= minLengthRatio &&
    evidence.rawContrastDrop >= 6.0 &&
    evidence.localSharpness >= 1.2 &&
    evidence.localContrastSnr >= 0.45;

  const passesUncertain =
    !passesFull &&
    continuity >= minContinuity * 0.7 &&
    meanZScore >= minZScore * 0.78 &&
    lengthRatio >= minLengthRatio * 0.68 &&
    evidence.rawContrastDrop >= 4.0 &&
    evidence.localSharpness >= 0.8 &&
    evidence.localContrastSnr >= 0.25;

  if (!passesFull && !passesUncertain) {
    return notDetected(
      evidence.rawContrastDrop < 4.0 || evidence.localContrastSnr < 0.25
        ? 'Darkness along this trace did not stand out from adjacent skin.'
        : evidence.localSharpness < 0.8
        ? 'Texture in this region was too soft to separate a crease from skin grain.'
        : continuity < minContinuity
        ? 'Ridge trace contained too many interruptions to confirm this line.'
        : meanZScore < minZScore
        ? 'Local crease contrast did not rise sufficiently above surrounding skin texture.'
        : 'Visible ridge segment was too short to distinguish reliably.'
    );
  }

  const status = qualityDowngrade ? 'uncertain' : passesFull ? 'detected' : 'uncertain';
  const finalConfidence =
    qualityDowngrade
      ? 'low'
      : status === 'uncertain'
      ? confResult.label === 'high'
        ? 'moderate'
        : confResult.label || 'low'
      : confResult.label || 'low';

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
    evidence.localContrastSnr >= 1.45 || meanZScore >= 2.2
      ? 'clear'
      : evidence.localContrastSnr >= 0.75 || meanZScore >= 1.4
      ? 'moderate'
      : 'faint';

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
      evidence,
      detectionConfidence: confResult.score,
      branching,
    },
    qualityNotes:
      status === 'uncertain'
        ? qualityDowngrade
          ? 'Confidence downgraded due to lighting or focus issues. Retake in even daylight for clearer results.'
          : 'Partial or lower-contrast ridge detected; interpret cautiously.'
        : 'Detected via CLAHE + multi-scale Hessian ridge + dynamic-programming path search (classical CV, not a trained ML model).',
    reasonIfMissing: null,
  };
}

/**
 * Modular palm-line extraction entry point (v3).
 * Independently evaluates all 6 major palm lines (Heart, Head, Life, Fate, Sun, Mercury).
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
  const { norm, detrend } = preprocessPalmPatch(gray, patchSize);
  const { ridge, mean, std } = computeMultiscaleHessianRidge(norm, patchSize);

  const lines = [
    traceCreaseDP({
      id: 'heart',
      name: 'Heart Line',
      detrend,
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'horizontal',
      bandStart: 0.14,
      bandEnd: 0.94,
      crossStart: 0.15,
      crossEnd: 0.4,
      minContinuity: 0.4,
      minZScore: 0.92,
      minLengthRatio: 0.28,
      qualityDowngrade,
    }),
    traceCreaseDP({
      id: 'head',
      name: 'Head Line',
      detrend,
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'horizontal',
      bandStart: 0.1,
      bandEnd: 0.88,
      crossStart: 0.37,
      crossEnd: 0.64,
      minContinuity: 0.4,
      minZScore: 0.92,
      minLengthRatio: 0.28,
      qualityDowngrade,
    }),
    traceCreaseDP({
      id: 'life',
      name: 'Life Line',
      detrend,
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
      minContinuity: 0.38,
      minZScore: 0.92,
      minLengthRatio: 0.28,
      qualityDowngrade,
    }),
    traceCreaseDP({
      id: 'fate',
      name: 'Fate Line',
      detrend,
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'vertical',
      bandStart: 0.24,
      bandEnd: 0.94,
      crossStart: 0.36,
      crossEnd: 0.64,
      minContinuity: 0.42,
      minZScore: 1.05,
      minLengthRatio: 0.3,
      qualityDowngrade,
    }),
    traceCreaseDP({
      id: 'sun',
      name: 'Sun Line',
      detrend,
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'vertical',
      bandStart: 0.18,
      bandEnd: 0.75,
      crossStart: 0.58,
      crossEnd: 0.82,
      minContinuity: 0.44,
      minZScore: 1.15,
      minLengthRatio: 0.26,
      qualityDowngrade,
    }),
    traceCreaseDP({
      id: 'mercury',
      name: 'Mercury Line',
      detrend,
      ridge,
      mean,
      std,
      size: patchSize,
      basis,
      orientation: 'vertical',
      bandStart: 0.22,
      bandEnd: 0.84,
      crossStart: 0.72,
      crossEnd: 0.92,
      minContinuity: 0.46,
      minZScore: 1.25,
      minLengthRatio: 0.26,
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
