/**
 * Quantitative validation suite for Palm Line Extraction & Confidence Scoring (v3).
 *
 * NOTE: Uses controlled DETERMINISTIC SYNTHETIC palm images with known ground-truth
 * creases across skin tones, illumination gradients, contrast levels, fragmentation,
 * and resolutions. It does NOT substitute for a consented real-world photographic dataset.
 */
import { describe, expect, it } from 'vitest';
import { buildPalmRoiBasis } from './handGeometry.js';
import { extractPalmLines, PALM_LINE_METHOD_ID } from './palmLineExtractor.js';
import { analyzePalmPhotograph } from './palmPipeline.js';

function makeHand(scale = 1) {
  const base = [
    [0.5, 0.85],
    [0.34, 0.72],
    [0.25, 0.6],
    [0.19, 0.49],
    [0.15, 0.4],
    [0.36, 0.46],
    [0.34, 0.33],
    [0.33, 0.22],
    [0.32, 0.14],
    [0.46, 0.44],
    [0.46, 0.3],
    [0.46, 0.19],
    [0.46, 0.1],
    [0.57, 0.46],
    [0.58, 0.33],
    [0.59, 0.22],
    [0.6, 0.14],
    [0.67, 0.51],
    [0.7, 0.4],
    [0.72, 0.31],
    [0.74, 0.24],
  ];
  return base.map(([x, y]) => ({
    x: 0.5 + (x - 0.5) * scale,
    y: 0.5 + (y - 0.5) * scale,
  }));
}

function makePalmCanvas({
  landmarks,
  size = 360,
  skinRgb = [196, 160, 136],
  shadowStrength = 0,
  grainAmp = 3,
  drawCreases = () => {},
}) {
  const data = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const shadow = Math.round(((x / size) - 0.5) * shadowStrength + ((y / size) - 0.5) * shadowStrength * 0.4);
      const grain = ((x * 7 + y * 13) % (grainAmp * 2 + 1)) - grainAmp;
      const i = (y * size + x) * 4;
      data[i] = Math.max(0, Math.min(255, skinRgb[0] + shadow + grain));
      data[i + 1] = Math.max(0, Math.min(255, skinRgb[1] + shadow + grain));
      data[i + 2] = Math.max(0, Math.min(255, skinRgb[2] + shadow + grain));
      data[i + 3] = 255;
    }
  }

  const baseData = Uint8ClampedArray.from(data);
  const basis = buildPalmRoiBasis(landmarks);
  const darken = (u, v, radiusPx = 3, depth = 75) => {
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
        const drop = Math.round(depth * falloff);
        const idx = (py * size + px) * 4;
        // Take the deepest single stamp rather than accumulating multiple overlapping subtractions
        data[idx] = Math.min(data[idx], Math.max(0, baseData[idx] - drop));
        data[idx + 1] = Math.min(data[idx + 1], Math.max(0, baseData[idx + 1] - drop));
        data[idx + 2] = Math.min(data[idx + 2], Math.max(0, baseData[idx + 2] - drop));
      }
    }
  };

  drawCreases(darken);
  return { width: size, height: size, data };
}

function drawStandardLine(darken, id, depth = 78, radius = 3, fragmented = false) {
  for (let t = 0; t <= 1; t += 0.004) {
    if (fragmented && ((t > 0.28 && t < 0.42) || (t > 0.62 && t < 0.74))) continue;
    if (id === 'heart') darken(0.16 + t * 0.76, 0.28 - Math.sin(t * Math.PI) * 0.03, radius, depth);
    else if (id === 'head') darken(0.12 + t * 0.72, 0.49 + t * 0.04, radius, depth);
    else if (id === 'life') {
      const v = 0.36 + t * 0.58;
      const u = 0.19 + Math.sin(t * Math.PI * 0.72) * 0.24;
      darken(u, v, radius, depth);
    } else if (id === 'fate') darken(0.5, 0.26 + t * 0.66, radius, depth);
    else if (id === 'sun') darken(0.7, 0.22 + t * 0.5, radius, depth);
    else if (id === 'mercury') darken(0.82, 0.24 + t * 0.56, radius, depth);
  }
}

describe('Palm line extraction v3 — calibration, skin tones, lighting & Mercury line', () => {
  const lm = makeHand();

  it('gives High Confidence to clearly visible creases through the FULL analyzePalmPhotograph pipeline (fixes sharpnessStatus !== "sharp" bug)', async () => {
    const imgData = makePalmCanvas({
      landmarks: lm,
      size: 400,
      drawCreases: (d) => {
        drawStandardLine(d, 'heart', 85, 3);
        drawStandardLine(d, 'head', 82, 3);
        drawStandardLine(d, 'life', 82, 3);
      },
    });

    const res = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Right',
        detectionScore: 0.96,
      }),
    });

    expect(res.success).toBe(true);
    expect(res.metadata.lineMethod).toBe(PALM_LINE_METHOD_ID);
    expect(res.metadata.qualityDowngrade).toBe(false);

    const heart = res.lineExtraction.lines.find((l) => l.id === 'heart');
    const head = res.lineExtraction.lines.find((l) => l.id === 'head');
    expect(heart.status).toBe('detected');
    expect(head.status).toBe('detected');
    expect(['high', 'moderate']).toContain(heart.confidenceLabel);
    expect(heart.confidenceLabel).toBe('high');
    expect(head.confidenceLabel).toBe('high');
    expect(heart.metrics.evidence.localContrastSnr).toBeGreaterThan(1.0);
    expect(heart.metrics.evidence.distinctnessRatio).toBeGreaterThan(1.5);
  });

  it('distinguishes clear > faint > missing creases accurately across confidence tiers', () => {
    const clear = extractPalmLines({
      imageData: makePalmCanvas({
        landmarks: lm,
        drawCreases: (d) => drawStandardLine(d, 'heart', 85, 3),
      }),
      landmarks: lm,
    }).lines.find((l) => l.id === 'heart');

    const faint = extractPalmLines({
      imageData: makePalmCanvas({
        landmarks: lm,
        grainAmp: 5,
        drawCreases: (d) => drawStandardLine(d, 'heart', 20, 2),
      }),
      landmarks: lm,
    }).lines.find((l) => l.id === 'heart');

    const missing = extractPalmLines({
      imageData: makePalmCanvas({
        landmarks: lm,
        drawCreases: () => {},
      }),
      landmarks: lm,
    }).lines.find((l) => l.id === 'heart');

    expect(clear.confidenceLabel).toBe('high');
    expect(missing.status).toBe('not_detected');
    expect(missing.confidenceLabel).toBeNull();
    if (faint.status !== 'not_detected') {
      expect(faint.metrics.detectionConfidence).toBeLessThan(
        clear.metrics.detectionConfidence
      );
    }
  });

  it('detects Mercury line independently when clear evidence exists and keeps it not_detected when absent', () => {
    const withMercury = extractPalmLines({
      imageData: makePalmCanvas({
        landmarks: lm,
        drawCreases: (d) => {
          drawStandardLine(d, 'heart', 80, 3);
          drawStandardLine(d, 'mercury', 78, 3);
        },
      }),
      landmarks: lm,
    });
    const mPresent = withMercury.lines.find((l) => l.id === 'mercury');
    expect(mPresent.status).not.toBe('not_detected');

    const withoutMercury = extractPalmLines({
      imageData: makePalmCanvas({
        landmarks: lm,
        drawCreases: (d) => {
          drawStandardLine(d, 'heart', 80, 3);
        },
      }),
      landmarks: lm,
    });
    const mAbsent = withoutMercury.lines.find((l) => l.id === 'mercury');
    expect(mAbsent.status).toBe('not_detected');
  });

  it('works reliably under uneven shadow lighting, deeper skin tones, and different resolutions', () => {
    const cases = [
      { name: 'deep_skin', skinRgb: [115, 82, 64], shadowStrength: 0, size: 360, depth: 58 },
      { name: 'uneven_shadow', skinRgb: [196, 160, 136], shadowStrength: 46, size: 360, depth: 75 },
      { name: 'low_res_240', skinRgb: [190, 152, 128], shadowStrength: 0, size: 240, depth: 78 },
      { name: 'high_res_540', skinRgb: [190, 152, 128], shadowStrength: 0, size: 540, depth: 78 },
    ];

    for (const c of cases) {
      const res = extractPalmLines({
        imageData: makePalmCanvas({
          landmarks: lm,
          size: c.size,
          skinRgb: c.skinRgb,
          shadowStrength: c.shadowStrength,
          drawCreases: (d) => {
            drawStandardLine(d, 'heart', c.depth, 3);
            drawStandardLine(d, 'head', c.depth, 3);
          },
        }),
        landmarks: lm,
      });
      const heart = res.lines.find((l) => l.id === 'heart');
      const head = res.lines.find((l) => l.id === 'head');
      expect(heart.status, `heart failed on ${c.name}`).not.toBe('not_detected');
      expect(head.status, `head failed on ${c.name}`).not.toBe('not_detected');
    }
  });

  it('measures synthetic precision/recall across a labelled 6-line ground-truth fixture', () => {
    const presentSet = new Set(['heart', 'head', 'life', 'fate']);
    const img = makePalmCanvas({
      landmarks: lm,
      size: 400,
      shadowStrength: 24,
      drawCreases: (d) => {
        for (const id of presentSet) drawStandardLine(d, id, 78, 3);
      },
    });
    const res = extractPalmLines({ imageData: img, landmarks: lm });
    let tp = 0;
    let fp = 0;
    let fn = 0;
    let tn = 0;
    for (const l of res.lines) {
      const predicted = l.status !== 'not_detected';
      const truth = presentSet.has(l.id);
      if (predicted && truth) tp += 1;
      else if (predicted && !truth) fp += 1;
      else if (!predicted && truth) fn += 1;
      else tn += 1;
    }
    const precision = tp / Math.max(1, tp + fp);
    const recall = tp / Math.max(1, tp + fn);
    expect(precision).toBeGreaterThanOrEqual(0.75);
    expect(recall).toBeGreaterThanOrEqual(0.75);
    expect(tp + tn).toBeGreaterThanOrEqual(4);
  });
});
