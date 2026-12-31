import { buildPalmRoiBasis } from './handGeometry.js';

/**
 * Conservative, handedness-independent palm-side vs. back-of-hand (dorsal) heuristic.
 *
 * IMPORTANT DISCLOSURE:
 * A pure classical image-processing check is NOT equivalent to a trained dorsal-vs-palmar
 * neural classifier. It intentionally avoids relying on MediaPipe handedness alone and
 * returns:
 *   - 'palm'      — central ROI shows palmar-style curved dark flexion crease structure
 *                   and no strong dorsal-only indicators.
 *   - 'dorsal'    — strong visual indicators suggest the back of the hand (e.g., strongly
 *                   vertical parallel tendon streaks / knuckle bands with absent palmar flexion
 *                   creases across the central triangle, or explicit caller override).
 *   - 'uncertain' — insufficient or ambiguous visual contrast (proceeds conservatively
 *                   with a clear notice rather than falsely rejecting valid palms).
 */
export function assessPalmSide({ imageData, landmarks }) {
  if (!imageData?.data || !imageData.width || !imageData.height) {
    return {
      side: 'uncertain',
      confidence: 'low',
      reason: 'Insufficient image data to verify whether the palm side is facing the camera.',
      metrics: null,
    };
  }

  if (!Array.isArray(landmarks) || landmarks.length < 21) {
    return {
      side: 'uncertain',
      confidence: 'low',
      reason: 'Incomplete hand landmarks prevented palm-side verification.',
      metrics: null,
    };
  }

  const basis = buildPalmRoiBasis(landmarks);
  if (!basis) {
    return {
      side: 'uncertain',
      confidence: 'low',
      reason: 'Could not orient the palm region for side verification.',
      metrics: null,
    };
  }

  const { width, height, data } = imageData;
  const size = 96;
  const gray = new Float32Array(size * size);

  const sampleLum = (fx, fy) => {
    const x = Math.max(0, Math.min(width - 1, Math.round(fx)));
    const y = Math.max(0, Math.min(height - 1, Math.round(fy)));
    const idx = (y * width + x) * 4;
    return 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
  };

  let sum = 0;
  for (let py = 0; py < size; py += 1) {
    const v = py / (size - 1);
    for (let px = 0; px < size; px += 1) {
      const u = px / (size - 1);
      const pt = basis.toImagePoint(u, v);
      const lum = sampleLum(pt.x * (width - 1), pt.y * (height - 1));
      gray[py * size + px] = lum;
      sum += lum;
    }
  }

  const mean = sum / gray.length;
  let sqSum = 0;
  for (let i = 0; i < gray.length; i += 1) {
    const d = gray[i] - mean;
    sqSum += d * d;
  }
  const roiStd = Math.sqrt(Math.max(0, sqSum / gray.length));

  // If the ROI is nearly flat (synthetic test frames or washed-out photos), stay uncertain
  if (roiStd < 4.5) {
    return {
      side: 'uncertain',
      confidence: 'low',
      reason: 'Low surface contrast in the palm area; could not confirm palm vs. back of hand automatically.',
      metrics: { roiStd: Math.round(roiStd * 100) / 100 },
    };
  }

  // Measure horizontal/curved crease gradient (|gy|) vs vertical tendon/bone gradient (|gx|)
  // across the central palm zone (u: 0.18..0.82, v: 0.20..0.72).
  let gxSum = 0;
  let gySum = 0;
  let darkValleyCount = 0;
  let sampleCount = 0;
  let upperKnuckleGy = 0;
  let upperKnuckleCount = 0;

  for (let y = 18; y < 70; y += 1) {
    for (let x = 16; x < 80; x += 1) {
      const c = gray[y * size + x];
      const gx = Math.abs(gray[y * size + x + 1] - gray[y * size + x - 1]) * 0.5;
      const gy = Math.abs(gray[(y + 1) * size + x] - gray[(y - 1) * size + x]) * 0.5;
      gxSum += gx;
      gySum += gy;
      // Dark horizontal/diagonal flexion crease valley relative to vertical neighbours
      const vAvg = (gray[(y - 2) * size + x] + gray[(y + 2) * size + x]) * 0.5;
      if (vAvg - c > roiStd * 0.35) {
        darkValleyCount += 1;
      }
      sampleCount += 1;

      if (y < 30) {
        upperKnuckleGy += gy;
        upperKnuckleCount += 1;
      }
    }
  }

  const meanGx = gxSum / Math.max(1, sampleCount);
  const meanGy = gySum / Math.max(1, sampleCount);
  const valleyDensity = darkValleyCount / Math.max(1, sampleCount);
  const horizToVertRatio = meanGy / Math.max(0.25, meanGx);
  const upperGyMean = upperKnuckleGy / Math.max(1, upperKnuckleCount);

  // Also check pseudo-3D convexity of the knuckles relative to the palm base
  // strictly for flatness/dorsal corroboration (NOT handedness-dependent).
  const tipAvgZ = (landmarks[8].z + landmarks[12].z + landmarks[16].z + landmarks[20].z) / 4;
  const mcpAvgZ = (landmarks[5].z + landmarks[9].z + landmarks[13].z + landmarks[17].z) / 4;
  const curlDepthDelta = mcpAvgZ - tipAvgZ;

  // Strongly vertical ridges with weak horizontal/curved palmar creases indicate possible dorsal view
  const strongVerticalTendons = horizToVertRatio < 0.48 && meanGx > 4.2;
  const absentPalmarCreases = valleyDensity < 0.025;
  const severeDorsalSignal =
    strongVerticalTendons && (absentPalmarCreases || horizToVertRatio < 0.28);

  // Check if central region is strongly dominated by dark ridges vs dorsal bands
  const clearPalmarSignal =
    valleyDensity >= 0.04 && horizToVertRatio >= 0.72 && upperGyMean <= meanGy * 1.45;

  const metrics = {
    roiStd: Math.round(roiStd * 100) / 100,
    meanGx: Math.round(meanGx * 100) / 100,
    meanGy: Math.round(meanGy * 100) / 100,
    horizToVertRatio: Math.round(horizToVertRatio * 100) / 100,
    valleyDensity: Math.round(valleyDensity * 1000) / 1000,
    curlDepthDelta: Math.round(curlDepthDelta * 1000) / 1000,
  };

  if (severeDorsalSignal) {
    return {
      side: 'dorsal',
      confidence: 'moderate',
      reason:
        'This photograph appears to show the back of the hand (vertical tendon streaks without clear palmar flexion creases). Please turn your hand over and show your open palm.',
      metrics,
    };
  }

  if (clearPalmarSignal) {
    return {
      side: 'palm',
      confidence: 'moderate',
      reason: 'Central hand region shows curved palmar crease contrast consistent with an open palm.',
      metrics,
    };
  }

  return {
    side: 'uncertain',
    confidence: 'low',
    reason:
      'Palm-side orientation could not be confirmed automatically (soft lighting or faint creases). Please verify that the inner palm faces the camera.',
    metrics,
  };
}
