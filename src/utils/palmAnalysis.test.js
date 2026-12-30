import { describe, expect, it } from 'vitest';
import {
  assessImageQuality,
  MAX_IMAGE_FILE_BYTES,
  validateImageFile,
} from './palmImageQuality.js';
import {
  classifyHandShape,
  locateMajorMounts,
  resolveAnatomicalHand,
  validateHandPosition,
} from './handGeometry.js';
import { extractPalmLines } from './palmLineExtractor.js';
import { buildPalmistryInterpretation } from './palmistryInterpreter.js';
import { analyzePalmPhotograph } from './palmPipeline.js';

function createOpenHandLandmarks() {
  // Synthetic upright open palm normalized inside [0.2..0.8]
  return [
    { x: 0.5, y: 0.85 }, // 0 wrist
    { x: 0.34, y: 0.72 }, // 1 thumb cmc
    { x: 0.25, y: 0.6 }, // 2 thumb mcp
    { x: 0.19, y: 0.49 }, // 3 thumb ip
    { x: 0.15, y: 0.4 }, // 4 thumb tip
    { x: 0.36, y: 0.46 }, // 5 index mcp
    { x: 0.34, y: 0.33 }, // 6
    { x: 0.33, y: 0.22 }, // 7
    { x: 0.32, y: 0.14 }, // 8 index tip
    { x: 0.46, y: 0.44 }, // 9 middle mcp
    { x: 0.46, y: 0.3 }, // 10
    { x: 0.46, y: 0.19 }, // 11
    { x: 0.46, y: 0.1 }, // 12 middle tip
    { x: 0.57, y: 0.46 }, // 13 ring mcp
    { x: 0.58, y: 0.33 }, // 14
    { x: 0.59, y: 0.22 }, // 15
    { x: 0.6, y: 0.14 }, // 16 ring tip
    { x: 0.67, y: 0.51 }, // 17 pinky mcp
    { x: 0.7, y: 0.4 }, // 18
    { x: 0.72, y: 0.31 }, // 19
    { x: 0.74, y: 0.24 }, // 20 pinky tip
  ];
}

function makeSolidImageData(width, height, r, g, b) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    data[i * 4] = r;
    data[i * 4 + 1] = g;
    data[i * 4 + 2] = b;
    data[i * 4 + 3] = 255;
  }
  return { width, height, data };
}

describe('palmImageQuality', () => {
  it('validates allowed MIME types, empty files, and max size', () => {
    expect(validateImageFile(null).valid).toBe(false);
    expect(validateImageFile({ type: 'application/pdf', size: 1000 }).valid).toBe(false);
    expect(validateImageFile({ type: 'image/jpeg', size: 0 }).valid).toBe(false);
    expect(
      validateImageFile({ type: 'image/png', size: MAX_IMAGE_FILE_BYTES + 1 }).valid
    ).toBe(false);
    expect(validateImageFile({ type: 'image/webp', size: 50000 }).valid).toBe(true);
  });

  it('flags dark, overexposed, and blurry images clearly', () => {
    const dark = assessImageQuality(makeSolidImageData(64, 64, 20, 20, 20));
    expect(dark.ok).toBe(false);
    expect(dark.lightingStatus).toBe('too_dark');
    expect(dark.sharpnessStatus).toBe('blurry');

    const bright = assessImageQuality(makeSolidImageData(64, 64, 250, 250, 250));
    expect(bright.ok).toBe(false);
    expect(bright.lightingStatus).toBe('too_bright');
  });
});

describe('handGeometry', () => {
  it('resolves anatomical handedness accurately for mirrored vs non-mirrored frames', () => {
    expect(resolveAnatomicalHand('Right', { mirrored: false })).toBe('right');
    expect(resolveAnatomicalHand('Left', { mirrored: false })).toBe('left');
    expect(resolveAnatomicalHand('Left', { mirrored: true })).toBe('right');
    expect(resolveAnatomicalHand('Right', { mirrored: true })).toBe('left');
  });

  it('validates open hand position and catches wrong hand selection', () => {
    const lm = createOpenHandLandmarks();
    // Unmirrored MediaPipe label 'Right' => real anatomical right hand (@mediapipe/tasks-vision@1.5.0)
    const ok = validateHandPosition({
      landmarks: lm,
      selectedHand: 'right',
      detectedLabel: 'Right',
      detectionScore: 0.92,
      mirrored: false,
    });
    expect(ok.valid).toBe(true);
    expect(ok.anatomicalHand).toBe('right');

    const wrongHand = validateHandPosition({
      landmarks: lm,
      selectedHand: 'left',
      detectedLabel: 'Right',
      detectionScore: 0.92,
      mirrored: false,
    });
    expect(wrongHand.valid).toBe(false);
    expect(wrongHand.issues[0]).toMatch(/selected your left hand/i);
  });

  it('classifies hand shape and approximates 6 major mounts from landmarks', () => {
    const lm = createOpenHandLandmarks();
    const shape = classifyHandShape(lm);
    const mounts = locateMajorMounts(lm);

    expect(['earth', 'air', 'fire', 'water']).toContain(shape.shapeId);
    expect(mounts).toHaveLength(6);
  });
});

function makeTexturedSkinImageData(width, height, r = 185, g = 150, b = 125) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      // Deterministic fine grain mimicking normal skin texture so Laplacian focus check passes
      const grain = ((x * 13 + y * 17) % 11) - 5;
      const i = (y * width + x) * 4;
      data[i] = Math.max(0, Math.min(255, r + grain));
      data[i + 1] = Math.max(0, Math.min(255, g + grain));
      data[i + 2] = Math.max(0, Math.min(255, b + grain));
      data[i + 3] = 255;
    }
  }
  return { width, height, data };
}

describe('palmLineExtractor & palmistryInterpreter', () => {
  it('does NOT fabricate lines on a flat uniform image and refuses to interpret undetected lines', () => {
    const lm = createOpenHandLandmarks();
    const blank = makeSolidImageData(240, 240, 190, 155, 130);
    const extraction = extractPalmLines({ imageData: blank, landmarks: lm });

    expect(extraction.experimental).toBe(true);
    expect(extraction.patchSize).toBe(256);
    expect(extraction.lines.every((line) => line.status === 'not_detected')).toBe(true);

    const interp = buildPalmistryInterpretation({
      selectedHand: 'right',
      handShape: classifyHandShape(lm),
      mounts: locateMajorMounts(lm),
      lineExtraction: extraction,
      qualityReport: { issues: [] },
    });

    expect(interp.detectedCount).toBe(0);
    expect(interp.interpretedLines).toHaveLength(0);
    expect(interp.undetectedLines).toHaveLength(5);
    expect(interp.disclaimer).toMatch(/entertainment/i);
  });

  it('runs the full analyzePalmPhotograph pipeline with mocked MediaPipe hand detection', async () => {
    const lm = createOpenHandLandmarks();
    const imgData = makeTexturedSkinImageData(240, 240, 185, 150, 125);

    const notFound = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      detectHandFn: async () => ({ detected: false, landmarks: null }),
    });
    expect(notFound.success).toBe(false);
    expect(notFound.stage).toBe('hand_detection');

    const ok = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      mirrored: false,
      detectHandFn: async () => ({
        detected: true,
        landmarks: lm,
        detectedLabel: 'Right', // anatomical right hand on non-mirrored photo (@mediapipe/tasks-vision@1.5.0)
        detectionScore: 0.94,
      }),
    });
    expect(ok.success).toBe(true);
    expect(ok.metadata.lineMethodExperimental).toBe(true);
    expect(ok.interpretation.disclaimer).toMatch(/no scientific, medical/i);
  });
});
