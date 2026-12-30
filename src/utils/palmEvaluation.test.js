/**
 * Stage D — Repeatable Palm Reading Evaluation & Regression Suite.
 *
 * NOTE: All fixtures in this file are DETERMINISTIC SYNTHETIC LANDMARKS AND
 * CANVASES for regression verification. They do NOT substitute for a labelled
 * real-world photographic evaluation dataset.
 */
import { describe, expect, it } from 'vitest';
import {
  buildPalmRoiBasis,
  classifyHandShape,
  extractHandGeometryProfile,
  locateMajorMounts,
} from './handGeometry.js';
import { extractPalmLines, PALM_LINE_METHOD_ID } from './palmLineExtractor.js';
import { buildPalmistryInterpretation } from './palmistryInterpreter.js';
import { analyzePalmPhotograph } from './palmPipeline.js';

/** Base upright synthetic landmark generator for controlled geometry comparisons. */
function makeHand({
  palmWidth = 0.28,
  palmLength = 0.34,
  middleLen = 0.28,
  indexRatio = 0.9,
  ringRatio = 0.92,
  pinkyRatio = 0.72,
  thumbSpreadX = 0.24,
  thumbReachY = 0.19,
  splayFactor = 1.0,
} = {}) {
  const wrist = { x: 0.5, y: 0.85 };
  const middleMcp = { x: 0.5, y: wrist.y - palmLength };
  const halfW = palmWidth / 2;
  const indexMcp = { x: 0.5 - halfW, y: middleMcp.y + 0.02 };
  const ringMcp = { x: 0.5 + halfW * 0.42, y: middleMcp.y + 0.02 };
  const pinkyMcp = { x: 0.5 + halfW, y: middleMcp.y + 0.06 };

  const finger = (mcp, len, leanX) => [
    mcp,
    { x: mcp.x + leanX * 0.35, y: mcp.y - len * 0.38 },
    { x: mcp.x + leanX * 0.7, y: mcp.y - len * 0.7 },
    { x: mcp.x + leanX, y: mcp.y - len },
  ];

  return [
    wrist,
    { x: 0.5 - halfW * 0.9, y: wrist.y - palmLength * 0.3 }, // 1 thumb CMC
    { x: 0.5 - halfW - thumbSpreadX * 0.35, y: wrist.y - palmLength * 0.52 }, // 2 thumb MCP
    { x: 0.5 - halfW - thumbSpreadX * 0.7, y: wrist.y - palmLength * 0.65 - thumbReachY * 0.45 }, // 3 thumb IP
    { x: 0.5 - halfW - thumbSpreadX, y: wrist.y - palmLength * 0.7 - thumbReachY }, // 4 thumb tip
    ...finger(indexMcp, middleLen * indexRatio, -0.04 * splayFactor),
    ...finger(middleMcp, middleLen, 0),
    ...finger(ringMcp, middleLen * ringRatio, 0.035 * splayFactor),
    ...finger(pinkyMcp, middleLen * pinkyRatio, 0.075 * splayFactor),
  ];
}

/** Creates a 360×360 synthetic textured palm canvas with optional drawn dark creases. */
function makeSyntheticPalmCanvas(landmarks, drawCreasesFn, size = 360) {
  const data = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      // Deterministic gentle skin texture + slight broad illumination gradient
      const grad = Math.round(((x / size) - 0.5) * 18);
      const grain = ((x * 7 + y * 11) % 7) - 3;
      const i = (y * size + x) * 4;
      data[i] = Math.max(0, Math.min(255, 195 + grad + grain));
      data[i + 1] = Math.max(0, Math.min(255, 160 + grad + grain));
      data[i + 2] = Math.max(0, Math.min(255, 138 + grad + grain));
      data[i + 3] = 255;
    }
  }

  const basis = buildPalmRoiBasis(landmarks);
  const darken = (u, v, radiusPx = 3, depth = 72) => {
    const pt = basis.toImagePoint(u, v);
    const cx = Math.round(pt.x * (size - 1));
    const cy = Math.round(pt.y * (size - 1));
    for (let dy = -radiusPx; dy <= radiusPx; dy += 1) {
      for (let dx = -radiusPx; dx <= radiusPx; dx += 1) {
        const px = cx + dx;
        const py = cy + dy;
        if (px < 0 || px >= size || py < 0 || py >= size) continue;
        const d = Math.hypot(dx, dy);
        if (d > radiusPx) continue;
        const falloff = 1 - d / (radiusPx + 0.5);
        const idx = (py * size + px) * 4;
        const drop = Math.round(depth * falloff);
        data[idx] = Math.max(0, data[idx] - drop);
        data[idx + 1] = Math.max(0, data[idx + 1] - drop);
        data[idx + 2] = Math.max(0, data[idx + 2] - drop);
      }
    }
  };

  if (typeof drawCreasesFn === 'function') {
    drawCreasesFn(darken);
  }

  return { width: size, height: size, data };
}

function makeFlatImage(width, height, value) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    data[i * 4] = value;
    data[i * 4 + 1] = value;
    data[i * 4 + 2] = value;
    data[i * 4 + 3] = 255;
  }
  return { width, height, data };
}

describe('Stage A — rich hand geometry & profile differentiation', () => {
  it('computes distinct continuous profiles for Earth/close vs. Air/wide vs. Water/ring-dominant hands', () => {
    const earthClose = makeHand({
      palmWidth: 0.34,
      palmLength: 0.32,
      middleLen: 0.22,
      indexRatio: 0.94,
      ringRatio: 0.87,
      pinkyRatio: 0.62,
      thumbSpreadX: 0.08,
      thumbReachY: 0.05,
      splayFactor: 0.2,
    });
    const airWide = makeHand({
      palmWidth: 0.34,
      palmLength: 0.33,
      middleLen: 0.31,
      indexRatio: 0.94,
      ringRatio: 0.88,
      pinkyRatio: 0.78,
      thumbSpreadX: 0.29,
      thumbReachY: 0.22,
      splayFactor: 1.9,
    });
    const waterRing = makeHand({
      palmWidth: 0.25,
      palmLength: 0.36,
      middleLen: 0.31,
      indexRatio: 0.84,
      ringRatio: 0.96,
      pinkyRatio: 0.75,
      thumbSpreadX: 0.16,
      thumbReachY: 0.14,
      splayFactor: 1.0,
    });

    const pEarth = extractHandGeometryProfile(earthClose);
    const pAir = extractHandGeometryProfile(airWide);
    const pWater = extractHandGeometryProfile(waterRing);

    expect(pEarth.shapeId).toBe('earth');
    expect(pAir.shapeId).toBe('air');
    expect(pWater.shapeId).toBe('water');

    expect(pEarth.profileSignature).not.toBe(pAir.profileSignature);
    expect(pAir.profileSignature).not.toBe(pWater.profileSignature);

    expect(pAir.anglesDeg.thumbSpread).toBeGreaterThan(pEarth.anglesDeg.thumbSpread);
    expect(pAir.anglesDeg.totalSpread).toBeGreaterThan(pEarth.anglesDeg.totalSpread);
    expect(pEarth.fingerBalance).toBe('index_dominant');
    expect(pWater.fingerBalance).toBe('ring_dominant');
  });
});

describe('Stage B — multi-scale Hessian ridge + DP crease extractor v2', () => {
  const lm = makeHand();

  it('produces distinct descriptors for long-curved Head + straight Heart vs. short-straight Head + curved Heart', () => {
    const profileA = makeSyntheticPalmCanvas(lm, (darken) => {
      // Long curved Head line (slopes sharply downward across 0.12..0.85)
      for (let t = 0; t <= 1; t += 0.004) {
        const u = 0.12 + t * 0.73;
        const v = 0.44 + Math.sin(t * Math.PI) * 0.12 + t * 0.06;
        darken(u, v, 3, 82);
      }
      // Straight level Heart line
      for (let t = 0; t <= 1; t += 0.004) {
        const u = 0.2 + t * 0.68;
        const v = 0.27;
        darken(u, v, 3, 80);
      }
    });

    const profileB = makeSyntheticPalmCanvas(lm, (darken) => {
      // Short straight Head line
      for (let t = 0; t <= 1; t += 0.005) {
        const u = 0.16 + t * 0.34;
        const v = 0.5;
        darken(u, v, 3, 82);
      }
      // Long curved Heart line rising upward
      for (let t = 0; t <= 1; t += 0.004) {
        const u = 0.18 + t * 0.72;
        const v = 0.33 - Math.sin(t * Math.PI) * 0.08 - t * 0.08;
        darken(u, v, 3, 80);
      }
    });

    const resA = extractPalmLines({ imageData: profileA, landmarks: lm });
    const resB = extractPalmLines({ imageData: profileB, landmarks: lm });

    expect(resA.method).toBe(PALM_LINE_METHOD_ID);
    expect(resA.patchSize).toBe(256);

    const headA = resA.lines.find((l) => l.id === 'head');
    const heartA = resA.lines.find((l) => l.id === 'heart');
    const headB = resB.lines.find((l) => l.id === 'head');
    const heartB = resB.lines.find((l) => l.id === 'heart');

    expect(headA.status).toBe('detected');
    expect(heartA.status).toBe('detected');
    expect(headB.status).not.toBe('not_detected');
    expect(heartB.status).toBe('detected');

    // Measurable differences between distinct crease geometries
    expect(headA.metrics.curvatureRatio).toBeGreaterThan(headB.metrics.curvatureRatio);
    expect(headA.metrics.lengthRatio).toBeGreaterThan(headB.metrics.lengthRatio);
    expect(heartB.metrics.curvatureRatio).toBeGreaterThan(heartA.metrics.curvatureRatio);

    const interpA = buildPalmistryInterpretation({
      selectedHand: 'right',
      handShape: classifyHandShape(lm),
      mounts: locateMajorMounts(lm),
      lineExtraction: resA,
      qualityReport: { issues: [] },
    });
    const interpB = buildPalmistryInterpretation({
      selectedHand: 'right',
      handShape: classifyHandShape(lm),
      mounts: locateMajorMounts(lm),
      lineExtraction: resB,
      qualityReport: { issues: [] },
    });

    expect(interpA.compositionInsights[0]?.title).not.toBe(
      interpB.compositionInsights[0]?.title
    );
    expect(interpA.overallSummary).not.toBe(interpB.overallSummary);
  });

  it('does NOT fabricate branching hints from interior gaps in a crease', () => {
    const gapped = makeSyntheticPalmCanvas(lm, (darken) => {
      for (let t = 0; t <= 1; t += 0.004) {
        // Two clear interior gaps (no diverging secondary ridge)
        if ((t > 0.25 && t < 0.38) || (t > 0.56 && t < 0.69)) continue;
        darken(0.16 + t * 0.76, 0.28, 3, 82);
      }
    });

    const res = extractPalmLines({ imageData: gapped, landmarks: lm });
    const heart = res.lines.find((l) => l.id === 'heart');
    expect(heart.status).not.toBe('not_detected');
    expect(heart.metrics.breaks).toBeGreaterThanOrEqual(2);
    expect(heart.metrics.branching.status).not.toBe('detected');
  });

  it('downgrades confidence to low/uncertain when qualityDowngrade is true', () => {
    const canvas = makeSyntheticPalmCanvas(lm, (darken) => {
      for (let t = 0; t <= 1; t += 0.004) {
        darken(0.18 + t * 0.7, 0.28, 3, 80);
      }
    });

    const degraded = extractPalmLines({
      imageData: canvas,
      landmarks: lm,
      qualityDowngrade: true,
    });
    const heart = degraded.lines.find((l) => l.id === 'heart');
    expect(heart.status).toBe('uncertain');
    expect(heart.confidenceLabel).toBe('low');
    expect(heart.metrics.branching.status).toBe('not_assessed');
  });
});

describe('Stage C & D — determinism, image-quality gating, and left/right handling', () => {
  it('returns identical features and interpretations when the same photograph is analyzed twice', async () => {
    const lm = makeHand();
    const imgData = makeSyntheticPalmCanvas(lm, (darken) => {
      for (let t = 0; t <= 1; t += 0.004) {
        darken(0.18 + t * 0.68, 0.28, 3, 78);
        darken(0.14 + t * 0.62, 0.49, 3, 78);
      }
    });

    const mockDetect = async () => ({
      detected: true,
      handCount: 1,
      landmarks: lm,
      detectedLabel: 'Right', // unmirrored -> anatomical right hand (@mediapipe/tasks-vision@1.5.0)
      detectionScore: 0.95,
    });

    const run1 = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      sourceType: 'rear_camera',
      pixelsMirrored: false,
      detectHandFn: mockDetect,
    });
    const run2 = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      sourceType: 'rear_camera',
      pixelsMirrored: false,
      detectHandFn: mockDetect,
    });

    expect(run1.success).toBe(true);
    expect(run1.handShape.geometryProfile.profileSignature).toBe(
      run2.handShape.geometryProfile.profileSignature
    );
    expect(run1.interpretation.overallSummary).toBe(run2.interpretation.overallSummary);
    expect(run1.interpretation.interpretedLines).toEqual(
      run2.interpretation.interpretedLines
    );
  });

  it('gates severely dark, overexposed, and blurry uniform images instead of analyzing noise', async () => {
    const mockDetect = async () => ({
      detected: true,
      handCount: 1,
      landmarks: makeHand(),
      detectedLabel: 'Left',
      detectionScore: 0.95,
    });

    const dark = await analyzePalmPhotograph({
      imageElement: {},
      imageData: makeFlatImage(120, 120, 20),
      selectedHand: 'right',
      detectHandFn: mockDetect,
    });
    const bright = await analyzePalmPhotograph({
      imageElement: {},
      imageData: makeFlatImage(120, 120, 250),
      selectedHand: 'right',
      detectHandFn: mockDetect,
    });
    const blurry = await analyzePalmPhotograph({
      imageElement: {},
      imageData: makeFlatImage(120, 120, 150),
      selectedHand: 'right',
      detectHandFn: mockDetect,
    });

    for (const r of [dark, bright, blurry]) {
      expect(r.success).toBe(false);
      expect(r.stage).toBe('image_quality');
      expect(r.status).toBe('retake_recommended');
    }
  });
});
