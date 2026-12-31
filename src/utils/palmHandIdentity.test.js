import { describe, expect, it } from 'vitest';
import {
  buildHandIdentityRecord,
  normalizeImageHandedness,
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

function makeSyntheticPalmImage(width = 220, height = 220) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const grain = ((x * 13 + y * 17) % 11) - 5;
      const inHeartBand = Math.abs(y - height * 0.47) < 2 && x > width * 0.32 && x < width * 0.7;
      const dark = inHeartBand ? -55 : 0;
      const i = (y * width + x) * 4;
      data[i] = Math.max(0, Math.min(255, 190 + grain + dark));
      data[i + 1] = Math.max(0, Math.min(255, 155 + grain + dark));
      data[i + 2] = Math.max(0, Math.min(255, 130 + grain + dark));
      data[i + 3] = 255;
    }
  }
  return { width, height, data };
}

describe('Palm hand identity, verification, dominance & image-analysis isolation', () => {
  const lm = makeOpenHandLandmarks();
  const imgData = makeSyntheticPalmImage();

  it('1. Detected right + confirmed right produces verified_match with no correction flag', async () => {
    const res = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      manualConfirmedHand: 'right',
      dominantHand: 'right',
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
    expect(res.handIdentity.detectedHand).toBe('right');
    expect(res.handIdentity.confirmedHand).toBe('right');
    expect(res.handIdentity.dominantHand).toBe('right');
    expect(res.handIdentity.manualCorrectionApplied).toBe(false);
    expect(res.handIdentity.mismatchDetected).toBe(false);
    expect(res.handIdentity.verificationStatus).toBe('verified_match');
  });

  it('2. Detected left + confirmed left produces verified_match with no correction flag', async () => {
    const res = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'left',
      manualConfirmedHand: 'left',
      dominantHand: 'right',
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Left',
        detectionScore: 0.95,
      }),
    });

    expect(res.success).toBe(true);
    expect(res.handIdentity.detectedHand).toBe('left');
    expect(res.handIdentity.confirmedHand).toBe('left');
    expect(res.handIdentity.verificationStatus).toBe('verified_match');
    expect(res.interpretation.handTraditionNote).toMatch(/non-dominant/i);
  });

  it('3. Detected right + user explicitly corrects to left preserves both values', async () => {
    const res = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'left',
      manualConfirmedHand: 'left',
      dominantHand: 'left',
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Right',
        detectionScore: 0.97,
      }),
    });

    expect(res.success).toBe(true);
    expect(res.handIdentity.detectedHand).toBe('right');
    expect(res.handIdentity.rawDetectedLabel).toBe('Right');
    expect(res.handIdentity.confirmedHand).toBe('left');
    expect(res.handIdentity.mismatchDetected).toBe(true);
    expect(res.handIdentity.manualCorrectionApplied).toBe(true);
    expect(res.handIdentity.verificationStatus).toBe('verified_override');
    expect(res.interpretation.interpretationLimitations.join(' ')).toMatch(/manual correction/i);
  });

  it('4. Detected left + user explicitly corrects to right preserves both values', async () => {
    const res = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      manualConfirmedHand: 'right',
      dominantHand: 'right',
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Left',
        detectionScore: 0.94,
      }),
    });

    expect(res.success).toBe(true);
    expect(res.handIdentity.detectedHand).toBe('left');
    expect(res.handIdentity.rawDetectedLabel).toBe('Left');
    expect(res.handIdentity.confirmedHand).toBe('right');
    expect(res.handIdentity.mismatchDetected).toBe(true);
    expect(res.handIdentity.manualCorrectionApplied).toBe(true);
  });

  it('5. High-confidence detection pauses for explicit verification when requireHandVerification=true', async () => {
    const pending = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      requireHandVerification: true,
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Right',
        detectionScore: 0.97,
      }),
    });

    expect(pending.success).toBe(false);
    expect(pending.stage).toBe('hand_confirmation');
    expect(pending.status).toBe('awaiting_verification');
    expect(pending.suggestedHand).toBe('right');
    expect(pending.error).toMatch(/We detected your RIGHT hand/i);

    const conflict = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'left',
      requireHandVerification: true,
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Right',
        detectionScore: 0.97,
      }),
    });

    expect(conflict.success).toBe(false);
    expect(conflict.stage).toBe('hand_confirmation');
    expect(conflict.status).toBe('conflict');
    expect(conflict.conflict).toBe(true);
  });

  it('6. Low-confidence detection asks user to identify hand and preserves uncertainty in report', async () => {
    const pending = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Right',
        detectionScore: 0.48,
      }),
    });
    expect(pending.success).toBe(false);
    expect(pending.status).toBe('low_confidence');

    const confirmed = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      manualConfirmedHand: 'right',
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Right',
        detectionScore: 0.48,
      }),
    });
    expect(confirmed.success).toBe(true);
    expect(confirmed.handIdentity.verificationStatus).toBe('verified_uncertain');
    expect(confirmed.handIdentity.uncertaintyNote).toMatch(/low/i);
    expect(confirmed.interpretation.interpretationLimitations.join(' ')).toMatch(/low/i);
  });

  it('7. Mirrored image normalizes MediaPipe label accurately while keeping raw label separate', () => {
    const norm = normalizeImageHandedness({
      sourceType: 'upload',
      detectedLabel: 'Left',
      handednessScore: 0.95,
      pixelsMirrored: true,
    });
    const rec = buildHandIdentityRecord({
      normalized: norm,
      confirmedHand: 'right',
      dominantHand: 'right',
    });

    expect(rec.rawDetectedLabel).toBe('Left');
    expect(rec.detectedHand).toBe('right');
    expect(rec.confirmedHand).toBe('right');
    expect(rec.pixelsMirrored).toBe(true);
    expect(rec.mismatchDetected).toBe(false);
  });

  it('8. Unknown dominant hand omits dominant/non-dominant tradition notes', async () => {
    const res = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      manualConfirmedHand: 'right',
      dominantHand: 'unknown',
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Right',
        detectionScore: 0.95,
      }),
    });

    expect(res.dominantHand).toBe('unknown');
    expect(res.interpretation.dominantHandInterpretationIncluded).toBe(false);
    expect(res.interpretation.handTraditionNote).toMatch(/omitted/i);
    expect(res.interpretation.handTraditionNote).not.toMatch(/lived habits/i);
    expect(res.interpretation.handTraditionNote).not.toMatch(/inner temperament/i);
  });

  it('9. Ambidextrous user receives balanced non-binary dominance framing', async () => {
    const res = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'left',
      manualConfirmedHand: 'left',
      dominantHand: 'ambidextrous',
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Left',
        detectionScore: 0.95,
      }),
    });

    expect(res.dominantHand).toBe('ambidextrous');
    expect(res.interpretation.handTraditionNote).toMatch(/ambidextrous/i);
    expect(res.interpretation.handTraditionNote).toMatch(/rather than assigning a single dominant/i);
  });

  it('10. Changing confirmed hand or dominant hand NEVER alters image-derived lines or geometry', async () => {
    const mockDetect = async () => ({
      detected: true,
      handCount: 1,
      landmarks: lm,
      detectedLabel: 'Right',
      detectionScore: 0.96,
    });

    const asRight = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'right',
      manualConfirmedHand: 'right',
      dominantHand: 'right',
      pixelsMirrored: false,
      detectHandFn: mockDetect,
    });
    const asLeft = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'left',
      manualConfirmedHand: 'left',
      dominantHand: 'ambidextrous',
      pixelsMirrored: false,
      detectHandFn: mockDetect,
    });

    expect(asRight.handShape).toEqual(asLeft.handShape);
    expect(asRight.mounts).toEqual(asLeft.mounts);
    expect(asRight.lineExtraction.lines).toEqual(asLeft.lineExtraction.lines);
    expect(asRight.qualityReport).toEqual(asLeft.qualityReport);
    expect(asRight.interpretation.geometryObservations).toEqual(
      asLeft.interpretation.geometryObservations
    );
  });

  it('11. Original MediaPipe detection remains available in detection, handIdentity, and metadata after correction', async () => {
    const res = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'left',
      manualConfirmedHand: 'left',
      dominantHand: 'right',
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Right',
        detectionScore: 0.97,
      }),
    });

    expect(res.detection.rawDetectedLabel).toBe('Right');
    expect(res.detection.detectedHand).toBe('right');
    expect(res.detection.detectionScore).toBe(0.97);
    expect(res.handIdentity.rawDetectedLabel).toBe('Right');
    expect(res.handIdentity.detectedHand).toBe('right');
    expect(res.metadata.rawDetectedLabel).toBe('Right');
    expect(res.metadata.detectedHand).toBe('right');
    expect(res.metadata.confirmedHand).toBe('left');
    expect(res.metadata.manualCorrectionApplied).toBe(true);
  });

  it('12. Interpretation uses verified hand + dominance rather than silently using contradictory values', async () => {
    const res = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'left',
      manualConfirmedHand: 'left',
      dominantHand: 'left',
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Right',
        detectionScore: 0.96,
      }),
    });

    expect(res.interpretation.confirmedHand).toBe('left');
    expect(res.interpretation.handTraditionNote).toMatch(/Photographed left hand matches your dominant \(left\)/i);
  });

  it('13. No dominant-hand-specific interpretation is generated when dominance is omitted', async () => {
    const res = await analyzePalmPhotograph({
      imageElement: {},
      imageData: imgData,
      selectedHand: 'left',
      manualConfirmedHand: 'left',
      pixelsMirrored: false,
      detectHandFn: async () => ({
        detected: true,
        handCount: 1,
        landmarks: lm,
        detectedLabel: 'Left',
        detectionScore: 0.92,
      }),
    });

    expect(res.interpretation.dominantHand).toBe('unknown');
    expect(res.interpretation.dominantHandInterpretationIncluded).toBe(false);
    expect(res.interpretation.overallSummary).not.toMatch(/matches your dominant/i);
    expect(res.interpretation.overallSummary).not.toMatch(/is your non-dominant/i);
  });
});
