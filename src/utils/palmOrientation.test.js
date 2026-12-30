import { describe, expect, it } from 'vitest';
import {
  HANDEDNESS_CONFIDENCE_THRESHOLD,
  normalizeImageHandedness,
  readJpegExifOrientation,
  resolveHandConfirmation,
} from './palmOrientation.js';
import { analyzePalmPhotograph } from './palmPipeline.js';

function makeOpenHandLandmarks() {
  return [
    { x: 0.5, y: 0.85 },
    { x: 0.34, y: 0.72 },
    { x: 0.25, y: 0.6 },
    { x: 0.19, y: 0.49 },
    { x: 0.15, y: 0.4 },
    { x: 0.36, y: 0.46 },
    { x: 0.34, y: 0.33 },
    { x: 0.33, y: 0.22 },
    { x: 0.32, y: 0.14 },
    { x: 0.46, y: 0.44 },
    { x: 0.46, y: 0.3 },
    { x: 0.46, y: 0.19 },
    { x: 0.46, y: 0.1 },
    { x: 0.57, y: 0.46 },
    { x: 0.58, y: 0.33 },
    { x: 0.59, y: 0.22 },
    { x: 0.6, y: 0.14 },
    { x: 0.67, y: 0.51 },
    { x: 0.7, y: 0.4 },
    { x: 0.72, y: 0.31 },
    { x: 0.74, y: 0.24 },
  ];
}

function makeSolidImageData(width = 160, height = 160) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      // Deterministic fine texture so image-quality blur gate passes cleanly in orientation tests
      const grain = ((x * 13 + y * 17) % 11) - 5;
      const i = (y * width + x) * 4;
      data[i] = 190 + grain;
      data[i + 1] = 155 + grain;
      data[i + 2] = 130 + grain;
      data[i + 3] = 255;
    }
  }
  return { width, height, data };
}

/**
 * Builds a minimal valid JPEG binary containing an APP1 EXIF Orientation tag (0x0112).
 */
function buildJpegWithExifOrientation(orientationValue, littleEndian = false) {
  const buf = new ArrayBuffer(36);
  const view = new DataView(buf);
  view.setUint16(0, 0xffd8, false); // SOI
  view.setUint16(2, 0xffe1, false); // APP1
  view.setUint16(4, 30, false); // segment length
  view.setUint32(6, 0x45786966, false); // "Exif"
  view.setUint16(10, 0x0000, false); // "\0\0"
  // TIFF header starts at offset 12
  view.setUint16(12, littleEndian ? 0x4949 : 0x4d4d, false);
  view.setUint16(14, 0x002a, littleEndian);
  view.setUint32(16, 8, littleEndian); // IFD0 at tiffStart + 8 = 20
  view.setUint16(20, 1, littleEndian); // 1 tag entry
  view.setUint16(22, 0x0112, littleEndian); // Orientation tag
  view.setUint16(24, 3, littleEndian); // SHORT
  view.setUint32(26, 1, littleEndian); // count = 1
  view.setUint16(30, orientationValue, littleEndian);
  view.setUint16(34, 0xffd9, false); // EOI
  return buf;
}

describe('palmOrientation — EXIF parser', () => {
  it('parses big-endian (MM) and little-endian (II) JPEG EXIF orientations safely', () => {
    expect(readJpegExifOrientation(buildJpegWithExifOrientation(6, false))).toBe(6);
    expect(readJpegExifOrientation(buildJpegWithExifOrientation(2, true))).toBe(2);
    expect(readJpegExifOrientation(buildJpegWithExifOrientation(8, true))).toBe(8);
    expect(readJpegExifOrientation(new ArrayBuffer(8))).toBeNull();
    expect(readJpegExifOrientation(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0, 0, 0, 0, 0]).buffer)).toBeNull();
  });
});

describe('palmOrientation — complete handedness normalization matrix (@mediapipe/tasks-vision@1.5.0)', () => {
  const cases = [
    {
      name: 'Front camera, right hand (raw unmirrored capture frame)',
      input: { sourceType: 'front_camera', detectedLabel: 'Right', handednessScore: 0.94, pixelsMirrored: false },
      expected: 'right',
      rawExpected: 'Right',
      status: 'ok',
    },
    {
      name: 'Front camera, left hand (raw unmirrored capture frame)',
      input: { sourceType: 'front_camera', detectedLabel: 'Left', handednessScore: 0.93, pixelsMirrored: false },
      expected: 'left',
      rawExpected: 'Left',
      status: 'ok',
    },
    {
      name: 'Rear camera, right hand (unmirrored frame)',
      input: { sourceType: 'rear_camera', detectedLabel: 'Right', handednessScore: 0.95, pixelsMirrored: false },
      expected: 'right',
      rawExpected: 'Right',
      status: 'ok',
    },
    {
      name: 'Rear camera, left hand (unmirrored frame)',
      input: { sourceType: 'rear_camera', detectedLabel: 'Left', handednessScore: 0.92, pixelsMirrored: false },
      expected: 'left',
      rawExpected: 'Left',
      status: 'ok',
    },
    {
      name: 'Unmirrored uploaded right hand (reproduces 97% gallery photo case)',
      input: { sourceType: 'upload', detectedLabel: 'Right', handednessScore: 0.97, pixelsMirrored: false },
      expected: 'right',
      rawExpected: 'Right',
      status: 'ok',
    },
    {
      name: 'Unmirrored uploaded left hand',
      input: { sourceType: 'upload', detectedLabel: 'Left', handednessScore: 0.91, pixelsMirrored: false },
      expected: 'left',
      rawExpected: 'Left',
      status: 'ok',
    },
    {
      name: 'Horizontally flipped uploaded right hand (MediaPipe returns Left on mirrored pixels)',
      input: { sourceType: 'upload', detectedLabel: 'Left', handednessScore: 0.9, pixelsMirrored: true },
      expected: 'right',
      rawExpected: 'Left',
      status: 'ok',
    },
    {
      name: 'Horizontally flipped uploaded left hand (MediaPipe returns Right on mirrored pixels)',
      input: { sourceType: 'upload', detectedLabel: 'Right', handednessScore: 0.9, pixelsMirrored: true },
      expected: 'left',
      rawExpected: 'Right',
      status: 'ok',
    },
    {
      name: 'EXIF-rotated photograph (tag 6 = 90° CW, unmirrored)',
      input: { sourceType: 'upload', detectedLabel: 'Right', handednessScore: 0.93, pixelsMirrored: false, exifOrientation: 6 },
      expected: 'right',
      rawExpected: 'Right',
      status: 'ok',
    },
  ];

  for (const tc of cases) {
    it(tc.name, () => {
      const result = normalizeImageHandedness(tc.input);
      expect(result.anatomicalHand).toBe(tc.expected);
      expect(result.rawDetectedLabel).toBe(tc.rawExpected);
      expect(result.status).toBe(tc.status);
    });
  }

  it('flags EXIF-mirrored uploaded photographs (tag 2) for user confirmation', () => {
    const res = normalizeImageHandedness({
      sourceType: 'upload',
      detectedLabel: 'Right',
      handednessScore: 0.92,
      pixelsMirrored: false,
      exifOrientation: 2,
    });
    expect(res.exifContainsMirror).toBe(true);
    expect(res.status).toBe('orientation_uncertain');

    const conf = resolveHandConfirmation({ normalized: res, selectedHand: 'right' });
    expect(conf.needsConfirmation).toBe(true);
  });

  it('returns unknown & prompts manual confirmation for ambiguous/low-confidence detections', () => {
    const low = normalizeImageHandedness({
      sourceType: 'front_camera',
      detectedLabel: 'Left',
      handednessScore: HANDEDNESS_CONFIDENCE_THRESHOLD - 0.1,
      pixelsMirrored: false,
    });
    expect(low.anatomicalHand).toBe('unknown');
    expect(low.status).toBe('low_confidence');

    const conf = resolveHandConfirmation({ normalized: low, selectedHand: 'right' });
    expect(conf.needsConfirmation).toBe(true);
    expect(conf.effectiveHand).toBeNull();
  });

  it('handles no hand and two hands detected explicitly', () => {
    const none = normalizeImageHandedness({ handCount: 0 });
    expect(none.status).toBe('no_hand');
    expect(none.anatomicalHand).toBe('unknown');

    const two = normalizeImageHandedness({
      handCount: 2,
      detectedLabel: 'Left',
      handednessScore: 0.95,
    });
    expect(two.status).toBe('multiple_hands');
    expect(two.anatomicalHand).toBe('unknown');
  });

  it('preserves explicit manual hand confirmation even when subsequent detection is low confidence', () => {
    const low = normalizeImageHandedness({
      sourceType: 'upload',
      detectedLabel: 'Right',
      handednessScore: 0.42,
      pixelsMirrored: false,
    });
    const conf = resolveHandConfirmation({
      normalized: low,
      selectedHand: 'right',
      manualConfirmedHand: 'right',
    });
    expect(conf.needsConfirmation).toBe(false);
    expect(conf.effectiveHand).toBe('right');
    expect(conf.manualConfirmationPreserved).toBe(true);
  });
});

describe('palmPipeline integration with handedness normalization', () => {
  const lm = makeOpenHandLandmarks();
  const imgData = makeSolidImageData();

  it('returns stage="multiple_hands" when two hands are visible', async () => {
    const outcome = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      sourceType: 'rear_camera',
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 2,
        landmarks: lm,
        detectedLabel: 'Left',
        detectionScore: 0.92,
      }),
    });
    expect(outcome.success).toBe(false);
    expect(outcome.stage).toBe('multiple_hands');
    expect(outcome.status).toBe('multiple_hands');
  });

  it('returns stage="hand_confirmation" instead of silently switching when detected hand conflicts', async () => {
    const outcome = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'left',
      sourceType: 'front_camera',
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Right', // unmirrored front camera -> anatomical right hand!
        detectionScore: 0.94,
      }),
    });
    expect(outcome.success).toBe(false);
    expect(outcome.stage).toBe('hand_confirmation');
    expect(outcome.needsConfirmation).toBe(true);
    expect(outcome.conflict).toBe(true);
    expect(outcome.suggestedHand).toBe('right');
    expect(outcome.detection.rawDetectedLabel).toBe('Right');
  });

  it('preserves rawDetectedLabel separately from normalized anatomicalHand on mirrored uploads', async () => {
    const outcome = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      sourceType: 'upload',
      pixelsMirrored: true,
      exifOrientation: 1,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Left', // mirrored upload -> anatomical right hand!
        detectionScore: 0.95,
      }),
    });
    expect(outcome.success).toBe(true);
    expect(outcome.selectedHand).toBe('right');
    expect(outcome.detection.rawDetectedLabel).toBe('Left');
    expect(outcome.detection.anatomicalHand).toBe('right');
    expect(outcome.detection.pixelsMirrored).toBe(true);
    expect(outcome.detection.exifOrientation).toBe(1);
  });

  it('completes reading consistently with manualConfirmedHand even when detection conflicts', async () => {
    const outcome = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      sourceType: 'upload',
      pixelsMirrored: false,
      manualConfirmedHand: 'right',
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Left',
        detectionScore: 0.97,
      }),
    });
    expect(outcome.success).toBe(true);
    expect(outcome.selectedHand).toBe('right');
    expect(outcome.detection.rawDetectedLabel).toBe('Left');
    expect(outcome.detection.anatomicalHand).toBe('left');
    expect(outcome.detection.manualConfirmation).toBe(true);
    expect(outcome.detection.manualConfirmationPreserved).toBe(true);
    expect(outcome.metadata.manualConfirmation).toBe(true);
  });
});
