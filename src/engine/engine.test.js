import { describe, expect, it } from 'vitest';
import {
  angularSeparation,
  calculateAngles,
  calculateAspects,
  calculateEqualHouses,
  calculateLunarNodes,
  calculatePartOfFortune,
  calculateTransitsToNatal,
  determineApplyingStatus,
  getBodyLongitude,
  getEssentialDignity,
  longitudeToSign,
  NATAL_BODY_BY_ID,
  normalize360,
  signedAngleDiff,
} from './index.js';
import {
  calculateCurrentTransits,
  calculateNatalChart,
  validateBirthInput,
} from '../utils/birthChart.js';
import { getPrincipalEventsInRange } from '../utils/moonCalculations.js';
import { localDateTimeToUtc } from '../utils/timezoneUtils.js';
import { findPersonalTransitsForDate } from '../utils/cosmicCalendar.js';

describe('src/engine — angle math & longitudeToSign rollover regression', () => {
  it('wraps longitudes safely and fixes the 29°59\'35" -> 30°00\' rollover bug', () => {
    expect(normalize360(-10)).toBe(350);
    expect(normalize360(725)).toBe(5);
    expect(signedAngleDiff(5, 355)).toBeCloseTo(10, 6);
    expect(angularSeparation(359, 1)).toBeCloseTo(2, 6);

    const ariesCusp = longitudeToSign(29.999);
    expect(ariesCusp.signId).toBe('taurus');
    expect(ariesCusp.formattedDegree).toBe("0°00'");

    const piscesWrap = longitudeToSign(359.999);
    expect(piscesWrap.signId).toBe('aries');
    expect(piscesWrap.formattedDegree).toBe("0°00'");
  });

  it('determines applying, separating, and exact aspect motion accurately', () => {
    // Sun approaching exact 0° conjunction with fixed Saturn at 100°
    expect(
      determineApplyingStatus({
        lonA: 98.5,
        velA: 1.0,
        lonB: 100,
        velB: 0,
        targetAngle: 0,
      })
    ).toBe('applying');

    // Sun moving away from fixed Saturn at 100°
    expect(
      determineApplyingStatus({
        lonA: 101.5,
        velA: 1.0,
        lonB: 100,
        velB: 0,
        targetAngle: 0,
      })
    ).toBe('separating');

    // Within 0.05° exact threshold
    expect(
      determineApplyingStatus({
        lonA: 100.02,
        velA: 1.0,
        lonB: 100,
        velB: 0,
        targetAngle: 0,
      })
    ).toBe('exact');
  });
});

describe('src/engine — independent USNO / Timeanddate 2026 reference validation', () => {
  it('matches 2026 Equinoxes & Solstices within < 0.05° tropical longitude', () => {
    const refs = [
      { iso: '2026-03-20T14:46:00Z', expected: 0 }, // March Equinox
      { iso: '2026-06-21T08:24:00Z', expected: 90 }, // June Solstice
      { iso: '2026-09-23T00:05:00Z', expected: 180 }, // September Equinox
      { iso: '2026-12-21T20:50:00Z', expected: 270 }, // December Solstice
    ];

    for (const ref of refs) {
      const sunLon = getBodyLongitude(NATAL_BODY_BY_ID.sun.body, new Date(ref.iso));
      expect(angularSeparation(sunLon, ref.expected)).toBeLessThan(0.05);
    }
  });

  it('matches published Jan–Mar 2026 USNO / Timeanddate New & Full Moons within <= 3 minutes', () => {
    const events = getPrincipalEventsInRange(
      new Date('2026-01-01T00:00:00Z'),
      new Date('2026-03-31T23:59:59Z')
    );

    const refs = [
      { id: 'full-moon', iso: '2026-01-03T10:03:00Z' },
      { id: 'new-moon', iso: '2026-01-18T19:52:00Z' },
      { id: 'full-moon', iso: '2026-02-01T22:09:00Z' },
      { id: 'new-moon', iso: '2026-02-17T12:01:00Z' },
      { id: 'full-moon', iso: '2026-03-03T11:37:00Z' },
      { id: 'new-moon', iso: '2026-03-19T01:23:00Z' },
    ];

    for (const ref of refs) {
      const refMs = Date.parse(ref.iso);
      const match = events.find(
        (ev) => ev.id === ref.id && Math.abs(ev.date.getTime() - refMs) < 10 * 60000
      );
      expect(match).toBeDefined();
      const diffMinutes = Math.abs(match.date.getTime() - refMs) / 60000;
      expect(diffMinutes).toBeLessThanOrEqual(3);
    }
  });
});

describe('src/engine — Lunar Nodes, Part of Fortune, Dignities & Equal Houses', () => {
  it('computes regressing Mean North Node and exact 180° opposite South Node', () => {
    const t1 = new Date('2026-01-01T00:00:00Z');
    const t2 = new Date('2026-04-01T00:00:00Z');
    const n1 = calculateLunarNodes(t1);
    const n2 = calculateLunarNodes(t2);

    expect(n1.nodeType).toBe('mean');
    expect(angularSeparation(n1.northNode.longitude, n1.southNode.longitude)).toBeCloseTo(180, 5);
    // Mean node moves backward ~ -0.05295°/day (~ -4.77° in 90 days)
    const delta = signedAngleDiff(n2.northNode.longitude, n1.northNode.longitude);
    expect(delta).toBeLessThan(-4.5);
    expect(delta).toBeGreaterThan(-5.0);
  });

  it('switches Part of Fortune formula between day (diurnal) and night (nocturnal) charts', () => {
    // Sun above horizon (rel angle in (-180, 0)): diurnal -> ASC + Moon - Sun
    const day = calculatePartOfFortune({
      ascLongitude: 120,
      sunLongitude: 40, // 80° below? Wait: 40 - 120 = -80 -> upper hemisphere -> day
      moonLongitude: 200,
    });
    expect(day.sect).toBe('diurnal');
    expect(day.longitude).toBeCloseTo(280, 5);

    // Sun below horizon (rel angle in (0, 180)): nocturnal -> ASC + Sun - Moon
    const night = calculatePartOfFortune({
      ascLongitude: 120,
      sunLongitude: 210, // 210 - 120 = +90 -> lower hemisphere -> night
      moonLongitude: 200,
    });
    expect(night.sect).toBe('nocturnal');
    expect(night.longitude).toBeCloseTo(130, 5);
  });

  it('evaluates classical Ptolemaic/Lilly essential dignities and flags modern outer planets', () => {
    expect(getEssentialDignity('sun', 'leo').status).toBe('domicile');
    expect(getEssentialDignity('sun', 'aries').status).toBe('exaltation');
    expect(getEssentialDignity('sun', 'aquarius').status).toBe('detriment');
    expect(getEssentialDignity('sun', 'libra').status).toBe('fall');
    expect(getEssentialDignity('moon', 'gemini').status).toBe('peregrine');
    expect(getEssentialDignity('pluto', 'scorpio').status).toBe('modern_outer');
  });

  it('builds 12 Equal Houses spaced exactly 30° from Ascendant', () => {
    const equal = calculateEqualHouses(15.5);
    expect(equal).toHaveLength(12);
    expect(equal[0].cuspLongitude).toBeCloseTo(15.5, 5);
    expect(equal[3].cuspLongitude).toBeCloseTo(105.5, 5);
  });
});

describe('validation, DST ambiguity, polar latitudes, unknown birth times & cross-feature consistency', () => {
  it('rejects future birth dates in validateBirthInput', () => {
    const errs = validateBirthInput(
      {
        dateOfBirth: '2099-05-01',
        timeOfBirth: '10:00',
        timeUnknown: false,
        city: 'Mumbai',
        country: 'India',
        lat: 19.076,
        lon: 72.8777,
        timeZone: 'Asia/Kolkata',
      },
      '2026-12-29'
    );
    expect(errs.dateOfBirth).toMatch(/future/i);
  });

  it('detects spring-forward non-existent DST, fall-back ambiguous DST, and pre-1970 caveats', () => {
    const springGap = localDateTimeToUtc({
      year: 2026,
      month: 3,
      day: 8,
      hour: 2,
      minute: 30,
      timeZone: 'America/New_York',
    });
    expect(springGap.dstTransitionWarning).toBe(true);

    const fallEarlier = localDateTimeToUtc({
      year: 2026,
      month: 11,
      day: 1,
      hour: 1,
      minute: 30,
      timeZone: 'America/New_York',
      preferLaterOccurrence: false,
    });
    const fallLater = localDateTimeToUtc({
      year: 2026,
      month: 11,
      day: 1,
      hour: 1,
      minute: 30,
      timeZone: 'America/New_York',
      preferLaterOccurrence: true,
    });
    expect(fallEarlier.dstAmbiguous).toBe(true);
    expect(fallEarlier.dstOccurrences).toHaveLength(2);
    expect(fallLater.utcDate.getTime() - fallEarlier.utcDate.getTime()).toBe(3600000);

    const historic = localDateTimeToUtc({
      year: 1950,
      month: 5,
      day: 15,
      hour: 8,
      minute: 0,
      timeZone: 'Asia/Kolkata',
    });
    expect(historic.historicalTimeZoneWarning).toBe(true);
  });

  it('flags polar latitudes explicitly without throwing', () => {
    const polar = calculateAngles(new Date('2026-06-21T12:00:00Z'), 78.22, 15.63);
    expect(polar.highLatitudeWarning).toBe(true);
    expect(polar.highLatitudeNote).toMatch(/polar/i);
  });

  it('omits sect/Part of Fortune and marks non-cusp Moon approximate when birth time is unknown', () => {
    const chart = calculateNatalChart({
      name: 'NoTime',
      dateOfBirth: '1994-06-15',
      timeUnknown: true,
      city: 'Mumbai',
      country: 'India',
      lat: 19.076,
      lon: 72.8777,
      timeZone: 'Asia/Kolkata',
    });

    expect(chart.sect).toBeNull();
    expect(chart.partOfFortune).toBeNull();
    expect(chart.nodes.northNode).toBeTruthy();
    if (!chart.placementMap.moon.signUncertain) {
      expect(chart.placementMap.moon.approximate).toBe(true);
      const moonAsp = chart.aspects.find(
        (a) => a.bodyAId === 'moon' || a.bodyBId === 'moon'
      );
      if (moonAsp) {
        expect(moonAsp.approximate).toBe(true);
      }
    }
  });

  it('returns consistent transit hits across birthChart, cosmicCalendar, and transitEngine', () => {
    const natal = calculateNatalChart({
      name: 'Consistency',
      dateOfBirth: '1995-03-14',
      timeOfBirth: '09:30',
      timeUnknown: false,
      city: 'Mumbai',
      country: 'India',
      lat: 19.076,
      lon: 72.8777,
      timeZone: 'Asia/Kolkata',
    });
    const probeDate = new Date('2026-12-29T08:00:00Z');

    const viaEngine = calculateTransitsToNatal(natal, probeDate, {
      orbLimit: 2.5,
      includeOuterTransits: true,
      includeOuterNatal: false,
      includeAngles: true,
      maxResults: 6,
    });
    const viaBirthChart = calculateCurrentTransits(natal, probeDate, {
      orbLimit: 2.5,
      maxResults: 6,
    });
    const viaCalendar = findPersonalTransitsForDate(natal, probeDate);

    expect(viaBirthChart.map((x) => x.id)).toEqual(viaEngine.map((x) => x.id));
    expect(viaCalendar.map((x) => x.id)).toEqual(viaEngine.map((x) => x.id));

    for (const hit of viaEngine) {
      expect(['applying', 'separating', 'exact']).toContain(hit.applyingStatus);
    }

    // Verify natal aspects also carry applying/separating status
    const natalAspects = calculateAspects(natal.placements);
    expect(natalAspects.length).toBeGreaterThan(0);
    expect(['applying', 'separating', 'exact']).toContain(natalAspects[0].applyingStatus);
  });
});
