import { describe, expect, it } from 'vitest';
import {
  buildSynastryReport,
  calculateSynastryAspects,
  getAngularSeparation,
  getSynastryOrb,
  getSynastryWheelPoint,
  runSynastryAnalysis,
  validateSynastryInput,
} from './synastry.js';
import { SYNASTRY_ASPECT_MAP } from '../data/synastryConfig.js';
import { calculateNatalChart } from './birthChart.js';

function makeMockChart({
  name = 'Test',
  timeUnknown = false,
  placements = [],
  ascendantLon = null,
}) {
  const placementMap = Object.fromEntries(placements.map((p) => [p.id, p]));
  const angles =
    ascendantLon === null
      ? null
      : {
          ascendant: {
            longitude: ascendantLon,
            signId: 'aries',
            signName: 'Aries',
            signIndex: 0,
            formattedDegree: `${Math.floor(ascendantLon % 30)}°00'`,
          },
          midheaven: {
            longitude: (ascendantLon + 270) % 360,
            signId: 'capricorn',
            signName: 'Capricorn',
            signIndex: 9,
            formattedDegree: '0°00\'',
          },
        };

  return {
    meta: {
      name,
      dateOfBirth: '1995-05-15',
      timeOfBirth: timeUnknown ? null : '10:30',
      timeUnknown,
      city: 'Mumbai',
      country: 'India',
      lat: 19.076,
      lon: 72.8777,
      timeZone: 'Asia/Kolkata',
      utcOffsetLabel: 'UTC+05:30',
    },
    bigThree: {
      sun: placementMap.sun || null,
      moon: placementMap.moon || null,
      ascendant: angles ? angles.ascendant : null,
    },
    angles,
    placements,
    placementMap,
  };
}

function makePlacement(id, name, symbol, longitude, signName = 'Aries', extra = {}) {
  return {
    id,
    name,
    symbol,
    longitude,
    signId: signName.toLowerCase(),
    signName,
    formattedDegree: `${Math.floor(longitude % 30)}°00'`,
    retrograde: false,
    signUncertain: false,
    possibleSigns: [signName],
    house: null,
    ...extra,
  };
}

describe('synastry angular separation & orbs', () => {
  it('computes wrap-around-safe angular separation across 0°/360°', () => {
    expect(getAngularSeparation(359, 1)).toBeCloseTo(2, 5);
    expect(getAngularSeparation(1, 359)).toBeCloseTo(2, 5);
    expect(getAngularSeparation(355, 5)).toBeCloseTo(10, 5);
    expect(getAngularSeparation(0, 180)).toBeCloseTo(180, 5);
    expect(getAngularSeparation(90, 300)).toBeCloseTo(150, 5);
  });

  it('applies configured orb rules by planetary tier', () => {
    const conjunction = SYNASTRY_ASPECT_MAP.conjunction; // base 8
    const sextile = SYNASTRY_ASPECT_MAP.sextile; // base 5

    expect(getSynastryOrb('sun', 'moon', conjunction)).toBe(9); // luminary +1 clamped at 9
    expect(getSynastryOrb('venus', 'mars', sextile)).toBe(5); // personal base
    expect(getSynastryOrb('uranus', 'neptune', conjunction)).toBeLessThanOrEqual(3.5);
    expect(getSynastryOrb('ascendant', 'sun', conjunction)).toBeLessThanOrEqual(6);
  });
});

describe('calculateSynastryAspects', () => {
  it('detects all five major Ptolemaic aspects accurately', () => {
    const chartA = makeMockChart({
      name: 'A',
      placements: [
        makePlacement('sun', 'Sun', '☉', 359),
        makePlacement('moon', 'Moon', '☽', 10),
        makePlacement('mercury', 'Mercury', '☿', 20),
        makePlacement('venus', 'Venus', '♀', 30),
        makePlacement('mars', 'Mars', '♂', 40),
      ],
    });
    const chartB = makeMockChart({
      name: 'B',
      placements: [
        makePlacement('sun', 'Sun', '☉', 1), // 2° conjunction across 360° boundary
        makePlacement('moon', 'Moon', '☽', 70), // 60° sextile
        makePlacement('mercury', 'Mercury', '☿', 110), // 90° square
        makePlacement('venus', 'Venus', '♀', 150), // 120° trine
        makePlacement('mars', 'Mars', '♂', 220), // 180° opposition
      ],
    });

    const aspects = calculateSynastryAspects(chartA, chartB, {
      personALabel: 'A',
      personBLabel: 'B',
    });

    const find = (a, b) => aspects.find((x) => x.bodyAId === a && x.bodyBId === b);

    expect(find('sun', 'sun')?.aspectId).toBe('conjunction');
    expect(find('sun', 'sun')?.exactSeparation).toBeCloseTo(2, 2);
    expect(find('moon', 'moon')?.aspectId).toBe('sextile');
    expect(find('mercury', 'mercury')?.aspectId).toBe('square');
    expect(find('venus', 'venus')?.aspectId).toBe('trine');
    expect(find('mars', 'mars')?.aspectId).toBe('opposition');
  });

  it('respects exact orb boundaries and rejects placements outside orb', () => {
    const chartA = makeMockChart({
      placements: [makePlacement('venus', 'Venus', '♀', 10)],
    });
    const chartBIn = makeMockChart({
      placements: [makePlacement('mars', 'Mars', '♂', 15)], // 5° orb on sextile (wait: 5° conj within 8°)
    });
    const chartBExactSextileOut = makeMockChart({
      placements: [makePlacement('mars', 'Mars', '♂', 75.5)], // 65.5° -> 5.5° away from 60° sextile (max orb 5)
    });
    const chartBExactSextileIn = makeMockChart({
      placements: [makePlacement('mars', 'Mars', '♂', 75)], // 65° -> 5.0° away from 60° sextile (max orb 5)
    });

    expect(calculateSynastryAspects(chartA, chartBIn)).toHaveLength(1);
    expect(calculateSynastryAspects(chartA, chartBExactSextileOut)).toHaveLength(0);
    expect(calculateSynastryAspects(chartA, chartBExactSextileIn)).toHaveLength(1);
  });

  it('prevents duplicate aspects for any ordered (A, B) planetary pair', () => {
    const chartA = calculateNatalChart({
      name: 'Asha',
      dateOfBirth: '1993-04-12',
      timeOfBirth: '08:15',
      timeUnknown: false,
      city: 'Mumbai',
      country: 'India',
      lat: 19.076,
      lon: 72.8777,
      timeZone: 'Asia/Kolkata',
    });
    const chartB = calculateNatalChart({
      name: 'Rohan',
      dateOfBirth: '1991-09-24',
      timeOfBirth: '18:45',
      timeUnknown: false,
      city: 'Delhi',
      country: 'India',
      lat: 28.6139,
      lon: 77.209,
      timeZone: 'Asia/Kolkata',
    });

    const aspects = calculateSynastryAspects(chartA, chartB, {
      personALabel: 'Asha',
      personBLabel: 'Rohan',
    });

    const pairKeys = aspects.map((a) => `${a.bodyAId}::${a.bodyBId}`);
    expect(new Set(pairKeys).size).toBe(pairKeys.length);
    expect(aspects.length).toBeGreaterThan(0);

    // Static natal-to-natal comparison explicitly sets applyingStatus to null
    for (const asp of aspects) {
      expect(asp.applyingStatus).toBeNull();
      expect(asp.astronomyFact).toContain('tropical ecliptic longitude');
      expect(asp.interpretation.length).toBeGreaterThan(20);
    }
  });

  it('omits Ascendant and uncertain Moon placements when birth time is unknown', () => {
    const chartA = makeMockChart({
      name: 'Unknown Time A',
      timeUnknown: true,
      ascendantLon: null,
      placements: [
        makePlacement('sun', 'Sun', '☉', 15, 'Aries'),
        makePlacement('moon', 'Moon', '☽', 60, 'Gemini', {
          signUncertain: true,
          possibleSigns: ['Taurus', 'Gemini'],
        }),
      ],
    });
    const chartB = makeMockChart({
      name: 'Known B',
      timeUnknown: false,
      ascendantLon: 15,
      placements: [
        makePlacement('sun', 'Sun', '☉', 15, 'Aries'),
        makePlacement('moon', 'Moon', '☽', 60, 'Gemini'),
      ],
    });

    const aspects = calculateSynastryAspects(chartA, chartB, {
      personALabel: 'A',
      personBLabel: 'B',
    });

    expect(aspects.some((a) => a.bodyAId === 'ascendant')).toBe(false);
    expect(aspects.some((a) => a.bodyAId === 'moon')).toBe(false);
    expect(aspects.some((a) => a.bodyAId === 'sun' && a.bodyBId === 'sun')).toBe(true);

    const report = buildSynastryReport({
      personALabel: 'A',
      personBLabel: 'B',
      chartA,
      chartB,
      aspects,
    });

    expect(report.hasReducedPrecision).toBe(true);
    expect(report.precisionWarnings.join(' ')).toMatch(/Ascendant/i);
    expect(report.precisionWarnings.join(' ')).toMatch(/Moon changed zodiac signs/i);
    expect(report.categories.find((c) => c.id === 'emotional')?.precisionStatus).toBe('reduced');
    expect(report.categories.find((c) => c.id === 'identity')?.precisionStatus).toBe('reduced');
  });
});

describe('validateSynastryInput & runSynastryAnalysis', () => {
  const validBase = {
    name: 'Test',
    dateOfBirth: '1994-07-08',
    timeOfBirth: '14:20',
    timeUnknown: false,
    city: 'Mumbai',
    country: 'India',
    lat: 19.076,
    lon: 72.8777,
    timeZone: 'Asia/Kolkata',
  };

  it('rejects future birth dates and impossible calendar dates', () => {
    const futureErrors = validateSynastryInput(
      { ...validBase, dateOfBirth: '2030-01-01' },
      '2026-12-29'
    );
    expect(futureErrors.dateOfBirth).toMatch(/future/i);

    const impossibleErrors = validateSynastryInput(
      { ...validBase, dateOfBirth: '2021-02-30' },
      '2026-12-29'
    );
    expect(impossibleErrors.dateOfBirth).toBeTruthy();

    const invalidTimeErrors = validateSynastryInput(
      { ...validBase, timeOfBirth: '25:99' },
      '2026-12-29'
    );
    expect(invalidTimeErrors.timeOfBirth).toBeTruthy();
  });

  it('returns structured errors instead of fabricating charts for invalid inputs', () => {
    const res = runSynastryAnalysis(
      { ...validBase, dateOfBirth: '2099-05-01' },
      validBase,
      '2026-12-29'
    );
    expect(res.ok).toBe(false);
    expect(res.chartA).toBeNull();
    expect(res.chartB).toBeNull();
    expect(res.aspects).toEqual([]);
    expect(res.report).toBeNull();
  });

  it('produces complete 7-category report and save-ready payload with zero fabricated scores', () => {
    const res = runSynastryAnalysis(
      { ...validBase, name: 'Maya' },
      { ...validBase, name: 'Arjun', dateOfBirth: '1992-11-19', timeOfBirth: '06:40' },
      '2026-12-29'
    );

    expect(res.ok).toBe(true);
    expect(res.report.categories.map((c) => c.id)).toEqual([
      'emotional',
      'communication',
      'romance',
      'attraction',
      'longTerm',
      'growth',
      'identity',
    ]);
    expect(res.report.saveReadyPayload.targetTable).toBe('synastry_reports');
    expect(res.report.saveReadyPayload.overall_score).toBeUndefined();
    expect(res.report.overview).not.toMatch(/soulmate|divorce|cheating|guaranteed/i);
  });
});

describe('getSynastryWheelPoint geometry consistency', () => {
  it('places Ascendant longitude at 9 o’clock (left horizon) and opposite point at 3 o’clock', () => {
    const asc = 123.4;
    const ptAsc = getSynastryWheelPoint(asc, asc, 100, 230, 230);
    const ptDsc = getSynastryWheelPoint((asc + 180) % 360, asc, 100, 230, 230);
    const ptMc = getSynastryWheelPoint((asc + 270) % 360, asc, 100, 230, 230);

    expect(ptAsc.x).toBeCloseTo(130, 4);
    expect(ptAsc.y).toBeCloseTo(230, 4);
    expect(ptDsc.x).toBeCloseTo(330, 4);
    expect(ptDsc.y).toBeCloseTo(230, 4);
    expect(ptMc.x).toBeCloseTo(230, 4);
    expect(ptMc.y).toBeCloseTo(130, 4);
  });
});
