import { describe, expect, it } from 'vitest';
import { calculateNatalChart } from '../utils/birthChart.js';
import { buildDeepNatalReport } from './interpretation/natalSynthesis.js';
import {
  buildPersonalisedDailyReading,
  scorePersonalTransit,
} from './transits/personalDailyReading.js';

function makeChart(overrides = {}) {
  return calculateNatalChart({
    name: 'Test',
    dateOfBirth: '1995-03-28', // Aries Sun
    timeOfBirth: '07:30',
    timeUnknown: false,
    city: 'Mumbai',
    country: 'India',
    lat: 19.076,
    lon: 72.8777,
    timeZone: 'Asia/Kolkata',
    ...overrides,
  });
}

describe('Phase 3 — Deep Natal & Personalised Daily Synthesis', () => {
  it('gives two users with the SAME Sun sign meaningfully different natal & daily readings', () => {
    // Both are Aries Sun, born 15 years apart at different times
    const ariesA = makeChart({
      name: 'Asha',
      dateOfBirth: '1995-03-28',
      timeOfBirth: '07:30',
    });
    const ariesB = makeChart({
      name: 'Meera',
      dateOfBirth: '1986-04-04',
      timeOfBirth: '14:15',
    });

    expect(ariesA.bigThree.sun.signId).toBe('aries');
    expect(ariesB.bigThree.sun.signId).toBe('aries');

    const natalA = buildDeepNatalReport(ariesA);
    const natalB = buildDeepNatalReport(ariesB);

    expect(natalA.corePersonality).not.toBe(natalB.corePersonality);
    expect(natalA.careerAndAmbition).not.toBe(natalB.careerAndAmbition);
    expect(natalA.nodesSummary).not.toBe(natalB.nodesSummary);
    expect(natalA.findings.length).toBeGreaterThanOrEqual(7);

    const dailyA = buildPersonalisedDailyReading({
      natalChart: ariesA,
      dateKey: '2026-12-29',
    });
    const dailyB = buildPersonalisedDailyReading({
      natalChart: ariesB,
      dateKey: '2026-12-29',
    });

    expect(dailyA.sections.overview.text).not.toBe(dailyB.sections.overview.text);
    expect(dailyA.chartRuler.id).not.toBe(dailyB.chartRuler.id);
  });

  it('produces different Ascendants, houses, and interpretations for different birth times', () => {
    const morning = makeChart({ timeOfBirth: '09:30' });
    const evening = makeChart({ timeOfBirth: '20:30' });

    expect(morning.angles.ascendant.signId).not.toBe(evening.angles.ascendant.signId);
    expect(morning.sect).toBe('diurnal');
    expect(evening.sect).toBe('nocturnal');

    const rMorning = buildPersonalisedDailyReading({ natalChart: morning, dateKey: '2026-12-29' });
    const rEvening = buildPersonalisedDailyReading({ natalChart: evening, dateKey: '2026-12-29' });

    expect(rMorning.lunarSummary.natalHouse).not.toBe(rEvening.lunarSummary.natalHouse);
    expect(rMorning.sections.overview.text).not.toBe(rEvening.sections.overview.text);
  });

  it('produces distinct location-dependent Ascendant/MC calculations for identical UTC moment', () => {
    const mumbai = makeChart({
      city: 'Mumbai',
      country: 'India',
      lat: 19.076,
      lon: 72.8777,
      timeZone: 'Asia/Kolkata',
      timeOfBirth: '12:00',
    });
    const london = makeChart({
      city: 'London',
      country: 'United Kingdom',
      lat: 51.5072,
      lon: -0.1276,
      timeZone: 'Europe/London',
      timeOfBirth: '07:30', // exact same UTC instant (12:00 IST = 07:30 BST = 06:30 UTC)
    });

    expect(mumbai.meta.utcIso).toBe(london.meta.utcIso);
    expect(mumbai.angles.ascendant.longitude).not.toBeCloseTo(
      london.angles.ascendant.longitude,
      0
    );
  });

  it('produces different transit conditions across different dates and stays deterministic for same inputs', () => {
    const chart = makeChart();
    const jan1 = buildPersonalisedDailyReading({ natalChart: chart, dateKey: '2026-01-15' });
    const jan2 = buildPersonalisedDailyReading({ natalChart: chart, dateKey: '2026-01-15' });
    const july = buildPersonalisedDailyReading({ natalChart: chart, dateKey: '2026-07-15' });

    expect(jan1).toEqual(jan2);
    expect(jan1.sections.overview.text).not.toBe(july.sections.overview.text);
    expect(jan1.calculationTimestampUtc).toBe('2026-01-15T06:30:00.000Z');
  });

  it('ranks tight exact/applying slow transits higher than wide separating fast transits', () => {
    const slowExact = scorePersonalTransit(
      {
        transitBodyId: 'saturn',
        natalBodyId: 'sun',
        orb: 0.03,
        applyingStatus: 'exact',
        approximate: false,
      },
      'mars'
    );
    const fastWideSep = scorePersonalTransit(
      {
        transitBodyId: 'moon',
        natalBodyId: 'pluto',
        orb: 2.3,
        applyingStatus: 'separating',
        approximate: false,
      },
      'mars'
    );
    expect(slowExact).toBeGreaterThan(fastWideSep);
  });

  it('never fabricates ASC, MC, houses, sect, or Part of Fortune when birth time is unknown', () => {
    const noTime = makeChart({ timeUnknown: true });
    const natal = buildDeepNatalReport(noTime);
    const daily = buildPersonalisedDailyReading({
      natalChart: noTime,
      dateKey: '2026-12-29',
    });

    expect(noTime.angles).toBeNull();
    expect(noTime.houses).toBeNull();
    expect(noTime.sect).toBeNull();
    expect(noTime.partOfFortune).toBeNull();
    expect(natal.fortuneSummary).toBeNull();
    expect(natal.findings.find((f) => f.id === 'part_of_fortune')).toBeUndefined();

    expect(daily.birthTimeUnknown).toBe(true);
    expect(daily.lunarSummary.natalHouse).toBeNull();
    expect(daily.limitations.join(' ')).toMatch(/Without a birth time.*omitted/i);
    expect(
      daily.rankedTransits.some(
        (t) => t.natalTargetId === 'ascendant' || t.natalTargetId === 'midheaven'
      )
    ).toBe(false);
  });

  it('attaches traceable supporting factors to every generated personalised reading', () => {
    const chart = makeChart();
    const daily = buildPersonalisedDailyReading({
      natalChart: chart,
      dateKey: '2026-12-29',
    });

    for (const [key, sec] of Object.entries(daily.sections)) {
      if (key === 'overview' && daily.rankedTransits.length === 0) continue;
      expect(sec.title.length).toBeGreaterThan(2);
      expect(sec.text.length).toBeGreaterThan(20);
      for (const f of sec.factors) {
        expect(f.transitingBody).toBeTruthy();
        expect(f.natalTarget).toBeTruthy();
        expect(f.rationale.length).toBeGreaterThan(15);
      }
    }
  });
});
