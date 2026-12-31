import { describe, expect, it } from 'vitest';
import { assessPalmSide } from './palmSideValidator.js';

function makeLandmarks() {
  return [
    { x: 0.5, y: 0.85, z: 0 }, // 0 wrist
    { x: 0.35, y: 0.72, z: 0 },
    { x: 0.27, y: 0.6, z: 0 },
    { x: 0.22, y: 0.5, z: 0 },
    { x: 0.18, y: 0.42, z: 0 },
    { x: 0.38, y: 0.52, z: -0.01 }, // 5 index mcp
    { x: 0.36, y: 0.36, z: -0.01 },
    { x: 0.35, y: 0.24, z: -0.01 },
    { x: 0.35, y: 0.15, z: -0.01 },
    { x: 0.48, y: 0.49, z: -0.01 }, // 9 middle mcp
    { x: 0.48, y: 0.32, z: -0.01 },
    { x: 0.48, y: 0.2, z: -0.01 },
    { x: 0.48, y: 0.11, z: -0.01 },
    { x: 0.58, y: 0.51, z: -0.01 }, // 13 ring mcp
    { x: 0.59, y: 0.35, z: -0.01 },
    { x: 0.6, y: 0.23, z: -0.01 },
    { x: 0.61, y: 0.15, z: -0.01 },
    { x: 0.68, y: 0.56, z: -0.01 }, // 17 pinky mcp
    { x: 0.7, y: 0.44, z: -0.01 },
    { x: 0.72, y: 0.34, z: -0.01 },
    { x: 0.73, y: 0.26, z: -0.01 },
  ];
}

function makeImageData(width, height, pixelFn) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const lum = Math.max(0, Math.min(255, Math.round(pixelFn(x, y))));
      const i = (y * width + x) * 4;
      data[i] = lum;
      data[i + 1] = lum;
      data[i + 2] = lum;
      data[i + 3] = 255;
    }
  }
  return { width, height, data };
}

describe('assessPalmSide (handedness-independent conservative check)', () => {
  it('returns uncertain for flat/low-contrast images rather than guessing', () => {
    const flat = makeImageData(240, 240, () => 140);
    const res = assessPalmSide({ imageData: flat, landmarks: makeLandmarks() });
    expect(res.side).toBe('uncertain');
  });

  it('classifies strong vertical parallel ridges without horizontal flexion creases as dorsal', () => {
    // High-contrast vertical tendon-like stripes, zero horizontal crease variation
    const dorsal = makeImageData(240, 240, (x) => 150 + Math.sin(x * 0.55) * 45);
    const res = assessPalmSide({ imageData: dorsal, landmarks: makeLandmarks() });
    expect(res.side).toBe('dorsal');
    expect(res.reason).toMatch(/back of the hand/i);
  });

  it('classifies clear horizontal/curved dark flexion creases as palm', () => {
    const palm = makeImageData(240, 240, (x, y) => {
      // Simulate heart/head/life dark flexion crease bands over smooth skin
      const curve1 = Math.abs(y - (155 + Math.sin(x * 0.04) * 6));
      const curve2 = Math.abs(y - (176 + (x - 120) * 0.12));
      const curve3 = Math.abs(y - (196 - (x - 120) * 0.18));
      const isCrease = curve1 < 2.2 || curve2 < 2.2 || curve3 < 2.2;
      return isCrease ? 70 : 175 + Math.sin(x * 0.05) * 4;
    });
    const res = assessPalmSide({ imageData: palm, landmarks: makeLandmarks() });
    expect(res.side).toBe('palm');
  });

  it('returns uncertain when landmarks are missing or incomplete', () => {
    const img = makeImageData(120, 120, () => 140);
    expect(assessPalmSide({ imageData: img, landmarks: [] }).side).toBe('uncertain');
  });
});
