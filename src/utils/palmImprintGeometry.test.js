import { describe, expect, it } from 'vitest';
import {
  IMPRINT_VIEW_H,
  IMPRINT_VIEW_W,
  PALM_LINE_COLORS,
  buildAnatomicalHandOutlinePath,
  buildSmoothLinePath,
  computeImprintViewport,
  resolveImprintHandSide,
} from './palmImprintGeometry.js';

function makeRightHandLandmarks() {
  // Open RIGHT palm facing camera -> thumb sits on viewer's LEFT (smaller x)
  return [
    { x: 0.5, y: 0.84 }, // 0 wrist
    { x: 0.35, y: 0.72 }, // 1 thumb cmc
    { x: 0.25, y: 0.59 }, // 2 thumb mcp
    { x: 0.19, y: 0.48 }, // 3 thumb ip
    { x: 0.15, y: 0.39 }, // 4 thumb tip
    { x: 0.37, y: 0.47 }, // 5 index mcp
    { x: 0.35, y: 0.34 },
    { x: 0.34, y: 0.23 },
    { x: 0.33, y: 0.14 },
    { x: 0.47, y: 0.45 }, // 9 middle mcp
    { x: 0.47, y: 0.31 },
    { x: 0.47, y: 0.2 },
    { x: 0.47, y: 0.11 },
    { x: 0.57, y: 0.47 }, // 13 ring mcp
    { x: 0.58, y: 0.34 },
    { x: 0.59, y: 0.23 },
    { x: 0.6, y: 0.15 },
    { x: 0.67, y: 0.52 }, // 17 pinky mcp
    { x: 0.69, y: 0.41 },
    { x: 0.71, y: 0.32 },
    { x: 0.73, y: 0.25 },
  ];
}

function makeLeftHandLandmarks() {
  // Open LEFT palm facing camera -> mirror horizontally (thumb on viewer's RIGHT)
  return makeRightHandLandmarks().map((p) => ({ x: 1 - p.x, y: p.y }));
}

describe('palmImprintGeometry — orientation, proportions, mirroring & line alignment', () => {
  it('supports colors for all 6 palm lines including Mercury', () => {
    for (const id of ['heart', 'head', 'life', 'fate', 'sun', 'mercury']) {
      expect(PALM_LINE_COLORS[id]).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('resolves left/right/unknown orientation strictly without guessing', () => {
    expect(
      resolveImprintHandSide({
        handIdentity: { detectedHand: 'right', confirmedHand: 'right', pixelsMirrored: false },
      })
    ).toEqual({
      handSide: 'right',
      label: 'Right Hand Imprint',
      pixelsMirrored: false,
      shouldMirrorDisplay: false,
    });

    expect(
      resolveImprintHandSide({
        handIdentity: { detectedHand: 'left', confirmedHand: 'left', pixelsMirrored: false },
      })
    ).toEqual({
      handSide: 'left',
      label: 'Left Hand Imprint',
      pixelsMirrored: false,
      shouldMirrorDisplay: false,
    });

    expect(
      resolveImprintHandSide({
        handIdentity: { detectedHand: 'unknown', confirmedHand: null, pixelsMirrored: false },
      })
    ).toEqual({
      handSide: 'unknown',
      label: 'Palm Imprint',
      pixelsMirrored: false,
      shouldMirrorDisplay: false,
    });

    expect(
      resolveImprintHandSide({
        handIdentity: { detectedHand: 'right', confirmedHand: 'right', pixelsMirrored: true },
      }).shouldMirrorDisplay
    ).toBe(true);
  });

  it('keeps thumb on the anatomically correct side for right vs left hands and preserves all 21 points inside the viewport', () => {
    const rightVp = computeImprintViewport({
      landmarks: makeRightHandLandmarks(),
      sourceWidth: 1080,
      sourceHeight: 1440,
      mirrorX: false,
    });
    const leftVp = computeImprintViewport({
      landmarks: makeLeftHandLandmarks(),
      sourceWidth: 1440,
      sourceHeight: 1080,
      mirrorX: false,
    });

    // Right palm facing camera: thumb (4) left of pinky (20)
    expect(rightVp.viewLandmarks[4].x).toBeLessThan(rightVp.viewLandmarks[20].x);
    // Left palm facing camera: thumb (4) right of pinky (20)
    expect(leftVp.viewLandmarks[4].x).toBeGreaterThan(leftVp.viewLandmarks[20].x);

    // No landmark clipped outside viewBox across portrait & landscape aspect ratios
    for (const vp of [rightVp, leftVp]) {
      for (const p of vp.viewLandmarks) {
        expect(p.x).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(IMPRINT_VIEW_W);
        expect(p.y).toBeGreaterThan(0);
        expect(p.y).toBeLessThan(IMPRINT_VIEW_H);
      }
    }
  });

  it('mirrors hand landmarks AND palm-line vertices identically when mirrorX is true', () => {
    const lm = makeRightHandLandmarks();
    const linePt = { x: 0.36, y: 0.48 }; // near index MCP / life start

    const normal = computeImprintViewport({ landmarks: lm, mirrorX: false });
    const mirrored = computeImprintViewport({ landmarks: lm, mirrorX: true });

    const normLine = normal.toView(linePt);
    const mirrLine = mirrored.toView(linePt);

    // Relative offset from middle MCP (9) flips sign exactly without stretching or shifting
    const normDx = normLine.x - normal.viewLandmarks[9].x;
    const mirrDx = mirrLine.x - mirrored.viewLandmarks[9].x;
    expect(mirrDx).toBeCloseTo(-normDx, 1);
    expect(mirrLine.y).toBeCloseTo(normLine.y, 1);
  });

  it('generates valid closed anatomical outline paths for both left & right hands', () => {
    const rightPath = buildAnatomicalHandOutlinePath(
      computeImprintViewport({ landmarks: makeRightHandLandmarks() }).viewLandmarks
    );
    const leftPath = buildAnatomicalHandOutlinePath(
      computeImprintViewport({ landmarks: makeLeftHandLandmarks() }).viewLandmarks
    );
    expect(rightPath.startsWith('M ')).toBe(true);
    expect(rightPath.endsWith('Z')).toBe(true);
    expect(leftPath.startsWith('M ')).toBe(true);
    expect(leftPath.endsWith('Z')).toBe(true);
    expect(rightPath).not.toBe(leftPath);

    expect(buildSmoothLinePath([{ x: 1, y: 2 }, { x: 10, y: 20 }, { x: 30, y: 40 }])).toMatch(
      /^M .* Q .* L /
    );
  });
});
