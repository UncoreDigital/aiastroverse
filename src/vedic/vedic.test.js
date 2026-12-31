import { describe, expect, it } from 'vitest';
import { calculateNatalChart } from '../utils/birthChart.js';
import {
  LAHIRI_J2000_DEG,
  buildFullVedicKundli,
  calculateD1RashiChart,
  calculateD9NavamsaChart,
  calculateVedicGochar,
  calculateVimshottariDasha,
  evaluateSadeSati,
  formatDms,
  getDrishtiHouses,
  getLahiriAyanamsa,
  getNakshatraInfo,
  getNavamsaFromSidereal,
  tropicalToSidereal,
  VIMSHOTTARI_ORDER,
} from './index.js';

function makeSampleInput(overrides = {}) {
  return {
    name: 'Asha',
    dateOfBirth: '1995-03-28',
    timeOfBirth: '07:30',
    timeUnknown: false,
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    lat: 19.076,
    lon: 72.8777,
    timeZone: 'Asia/Kolkata',
    ...overrides,
  };
}

describe('Phase 4 — Vedic Astrology (Jyotish) Engine', () => {
  it('computes Lahiri / Chitrapaksha ayanamsa accurately at J2000 and 2026-01-01', () => {
    const j2000 = getLahiriAyanamsa(new Date('2000-01-01T12:00:00Z'));
    expect(j2000).toBeCloseTo(LAHIRI_J2000_DEG, 5);
    expect(formatDms(j2000)).toBe(`23°51'26"`);

    // Swiss Ephemeris SIDM_LAHIRI on 2026-01-01 is ~24°13'19" (mean precession ~24°13'13", Δ ≈ 6")
    const y2026 = getLahiriAyanamsa(new Date('2026-01-01T00:00:00Z'));
    expect(y2026).toBeGreaterThan(24.21);
    expect(y2026).toBeLessThan(24.23);
  });

  it('keeps sidereal planetary longitudes strictly offset from Western tropical longitudes by Lahiri ayanamsa', () => {
    const input = makeSampleInput();
    const western = calculateNatalChart(input);
    const vedic = calculateD1RashiChart(input);

    const ayanamsa = getLahiriAyanamsa(vedic.utcDate);
    expect(vedic.meta.zodiacSystem).toBe('Sidereal (Nirayana)');
    expect(western.meta.zodiacSystem).toBe('Tropical (Western)');

    for (const id of ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']) {
      const wLon = western.placementMap[id].longitude;
      const vLon = vedic.grahaMap[id].longitude;
      const expected = tropicalToSidereal(wLon, vedic.utcDate, ayanamsa);
      expect(vLon).toBeCloseTo(expected, 6);
    }

    // Confirm separation: on 1995-03-28 Sun is ~7° Aries (tropical) -> ~13° Pisces/Meena (sidereal)
    expect(western.bigThree.sun.signId).toBe('aries');
    expect(vedic.grahaMap.sun.rashiId).toBe('meena');
  });

  it('computes all 9 traditional Grahas including Rahu & Ketu exactly 180° apart', () => {
    const d1 = calculateD1RashiChart(makeSampleInput());
    expect(d1.grahas).toHaveLength(9);
    expect(d1.bhavas).toHaveLength(12);

    const rahu = d1.grahaMap.rahu;
    const ketu = d1.grahaMap.ketu;
    expect(rahu.retrograde).toBe(true);
    expect(ketu.retrograde).toBe(true);
    const rawSep = Math.abs(ketu.longitude - rahu.longitude);
    const sep = Math.min(rawSep, 360 - rawSep);
    expect(sep).toBeCloseTo(180, 6);
  });

  it('maps Nakshatra and Pada boundaries precisely across 0°–360°', () => {
    const ashwini1 = getNakshatraInfo(0.1);
    expect(ashwini1.name).toBe('Ashwini');
    expect(ashwini1.pada).toBe(1);
    expect(ashwini1.lord).toBe('ketu');

    const ashwini4 = getNakshatraInfo(13.2);
    expect(ashwini4.name).toBe('Ashwini');
    expect(ashwini4.pada).toBe(4);

    const bharani1 = getNakshatraInfo(13.4);
    expect(bharani1.name).toBe('Bharani');
    expect(bharani1.pada).toBe(1);
    expect(bharani1.lord).toBe('venus');

    const revati4 = getNakshatraInfo(359.9);
    expect(revati4.name).toBe('Revati');
    expect(revati4.pada).toBe(4);
    expect(revati4.lord).toBe('mercury');
  });

  it('computes D9 Navamsa placements accurately using classical Parashari rules', () => {
    // Fire sign (Mesha 0°) starts at Mesha (0)
    expect(getNavamsaFromSidereal(1.0).rashiId).toBe('mesha');
    expect(getNavamsaFromSidereal(1.0).vargottama).toBe(true);
    expect(getNavamsaFromSidereal(4.0).rashiId).toBe('vrishabha');

    // Earth sign (Vrishabha 30°) starts at Makara (9)
    expect(getNavamsaFromSidereal(30.5).rashiId).toBe('makara');

    // Air sign (Mithuna 60°) starts at Tula (6)
    expect(getNavamsaFromSidereal(60.5).rashiId).toBe('tula');

    // Water sign (Karka 90°) starts at Karka (3)
    expect(getNavamsaFromSidereal(90.5).rashiId).toBe('karka');
    expect(getNavamsaFromSidereal(90.5).vargottama).toBe(true);

    const d1 = calculateD1RashiChart(makeSampleInput());
    const d9 = calculateD9NavamsaChart(d1);
    expect(d9.grahas).toHaveLength(9);
    expect(d9.bhavas).toHaveLength(12);
    expect(d9.lagna).not.toBeNull();
  });

  it('calculates Vimshottari Dasha balance at birth, 120-year sum, Antardashas, and active period', () => {
    expect(VIMSHOTTARI_ORDER.reduce((sum, x) => sum + x.years, 0)).toBe(120);

    const d1 = calculateD1RashiChart(makeSampleInput());
    const dasha = calculateVimshottariDasha(d1, new Date('2026-12-31T06:30:00Z'));

    expect(dasha.available).toBe(true);
    expect(dasha.mahadashas).toHaveLength(9);
    expect(dasha.mahadashas[0].lordId).toBe(d1.janmaNakshatra.lord);
    expect(dasha.balanceAtBirthYears).toBeGreaterThan(0);
    expect(dasha.balanceAtBirthYears).toBeLessThanOrEqual(
      dasha.mahadashas[0].fullDurationYears
    );
    expect(dasha.currentMahadasha).not.toBeNull();
    expect(dasha.currentAntardasha).not.toBeNull();
    expect(dasha.mahadashas[8].antardashas).toHaveLength(9);
  });

  it('handles unknown birth time honestly without fabricating Lagna, Bhavas, D9 Lagna, or uncertain Dasha', () => {
    const noTime = makeSampleInput({ timeUnknown: true });
    const kundli = buildFullVedicKundli(noTime, '2026-12-31');

    expect(kundli.d1.lagna).toBeNull();
    expect(kundli.d1.bhavas).toBeNull();
    expect(kundli.d9.lagna).toBeNull();
    expect(kundli.d9.bhavas).toBeNull();
    expect(kundli.gochar.hasReliableLagna).toBe(false);
    expect(kundli.gochar.placements.every((g) => g.houseFromLagna === null)).toBe(true);

    // 1995-03-28 Moon crosses Aquarius/Pisces (and Nakshatra) in sidereal/tropical check
    expect(kundli.interpretation.limitations.length).toBeGreaterThan(0);
  });

  it('computes Vedic Gochar, Parashari special Drishti, and Sade Sati phases accurately', () => {
    // Verify special Drishti offsets
    expect(getDrishtiHouses('mars', 1)).toEqual([4, 7, 8]);
    expect(getDrishtiHouses('jupiter', 1)).toEqual([5, 7, 9]);
    expect(getDrishtiHouses('saturn', 1)).toEqual([3, 7, 10]);

    // Verify Sade Sati (including explicit unknown/indeterminate state)
    expect(evaluateSadeSati(12)).toEqual({ active: true, status: 'active', phase: 'Rising (1st Phase)', houseFromMoon: 12 });
    expect(evaluateSadeSati(1)).toEqual({ active: true, status: 'active', phase: 'Peak (2nd Phase)', houseFromMoon: 1 });
    expect(evaluateSadeSati(2)).toEqual({ active: true, status: 'active', phase: 'Setting (3rd Phase)', houseFromMoon: 2 });
    expect(evaluateSadeSati(5)).toEqual({ active: false, status: 'inactive', phase: null, houseFromMoon: 5 });
    expect(evaluateSadeSati(null)).toEqual({ active: null, status: 'unknown', phase: null, houseFromMoon: null });

    const d1 = calculateD1RashiChart(makeSampleInput());
    const gochar = calculateVedicGochar(d1, '2026-12-31');
    expect(gochar.placements).toHaveLength(9);
    expect(gochar.hasReliableLagna).toBe(true);
    expect(gochar.hasReliableMoonRashi).toBe(true);
    expect(gochar.majorTransits.saturn.houseFromMoon).toBeGreaterThanOrEqual(1);
    expect(gochar.majorTransits.saturn.houseFromMoon).toBeLessThanOrEqual(12);
  });

  it('respects timezone conversions and produces different sidereal Lagna for distinct cities', () => {
    const mumbai = calculateD1RashiChart(makeSampleInput({ city: 'Mumbai', lat: 19.076, lon: 72.8777, timeZone: 'Asia/Kolkata' }));
    const london = calculateD1RashiChart(
      makeSampleInput({
        city: 'London',
        state: 'England',
        country: 'United Kingdom',
        lat: 51.5072,
        lon: -0.1276,
        timeZone: 'Europe/London',
        timeOfBirth: '03:00', // 07:30 IST = 02:00 UTC = 03:00 BST
      })
    );
    expect(mumbai.meta.utcIso).toBe(london.meta.utcIso);
    expect(mumbai.lagna.longitude).not.toBeCloseTo(london.lagna.longitude, 0);
  });
});
