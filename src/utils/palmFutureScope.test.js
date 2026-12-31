import { describe, expect, it } from 'vitest';
import { buildPalmFutureScope } from './palmFutureScope.js';

function makeLine(id, name, status, metricsOverrides = {}, conf = 'moderate') {
  return {
    id,
    name,
    status,
    confidenceLabel: conf,
    metrics: {
      lengthCategory: 'medium',
      curvature: 'gently_curved',
      slope: 'sloping',
      depthCategory: 'moderate',
      continuity: 0.78,
      breaks: 0,
      branching: { status: 'none', forkCount: 0 },
      ...metricsOverrides,
    },
  };
}

function makeShape(overrides = {}) {
  return {
    shapeId: 'earth',
    geometryProfile: {
      available: true,
      palmAspectClass: 'square',
      fingerBalance: 'index_longer',
      thumbSetClass: 'moderate',
      thumbReachClass: 'average',
      fingerSpreadClass: 'even',
      widestGap: 'index_middle',
      pinkyReachClass: 'at_crease',
      ratios: { indexToRingRatio: 1.04 },
      anglesDeg: { thumbSpread: 38 },
      ...overrides,
    },
  };
}

describe('buildPalmFutureScope', () => {
  it('generates distinct feature-backed themes and cites exact observed basis', () => {
    const profileA = buildPalmFutureScope({
      handShape: makeShape(),
      lineExtraction: {
        lines: [
          makeLine('head', 'Head Line', 'detected', { slope: 'sloping', lengthCategory: 'long' }),
          makeLine('heart', 'Heart Line', 'detected', { curvature: 'straight' }),
          makeLine('fate', 'Fate Line', 'detected', { continuity: 0.85, breaks: 0, depthCategory: 'deep' }),
          makeLine('life', 'Life Line', 'detected', { continuity: 0.82 }),
          makeLine('sun', 'Sun Line', 'detected', { branching: { status: 'detected', forkCount: 1 } }),
        ],
      },
    });

    const profileB = buildPalmFutureScope({
      handShape: makeShape({
        palmAspectClass: 'oblong',
        fingerBalance: 'ring_longer',
        fingerSpreadClass: 'wide',
        thumbSetClass: 'close',
      }),
      lineExtraction: {
        lines: [
          makeLine('head', 'Head Line', 'detected', { slope: 'straight', lengthCategory: 'short' }),
          makeLine('heart', 'Heart Line', 'detected', { curvature: 'curved', breaks: 3 }),
          makeLine('fate', 'Fate Line', 'detected', { continuity: 0.45, breaks: 3 }),
        ],
      },
    });

    expect(profileA.length).toBe(5);
    expect(profileB.length).toBe(5);

    const textA = profileA.map((i) => i.text).join(' ');
    const textB = profileB.map((i) => i.text).join(' ');
    expect(textA).not.toBe(textB);

    for (const item of profileA) {
      expect(item.basedOn.length).toBeGreaterThan(0);
      expect(item.text).not.toMatch(/exact date|guaranteed|you will marry|you will become rich/i);
    }
  });

  it('omits unsupported areas (such as Opportunities) when no backing features exist', () => {
    const minimal = buildPalmFutureScope({
      handShape: { geometryProfile: { available: false } },
      lineExtraction: { lines: [] },
    });
    expect(minimal).toEqual([]);

    const noChangeSignals = buildPalmFutureScope({
      handShape: makeShape({ thumbSetClass: 'moderate' }),
      lineExtraction: {
        lines: [
          makeLine('head', 'Head Line', 'detected', { breaks: 0, branching: { status: 'none', forkCount: 0 } }),
          makeLine('heart', 'Heart Line', 'detected', { breaks: 0, branching: { status: 'none', forkCount: 0 } }),
        ],
      },
    });
    expect(noChangeSignals.some((i) => i.id === 'opportunities')).toBe(false);
  });
});
