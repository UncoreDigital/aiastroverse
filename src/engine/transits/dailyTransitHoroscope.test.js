import { describe, expect, it } from 'vitest';
import { ZODIAC_SIGNS } from '../../data/zodiacSigns.js';
import {
  DAILY_HOROSCOPE_SOURCE,
  buildDailyHoroscopesFromSnapshot,
  clearDailyHoroscopeCache,
  computeDailySkySnapshot,
  getKolkataNoonUtc,
  getTransitDailyHoroscopes,
} from './dailyTransitHoroscope.js';

describe('dailyTransitHoroscope (Phase 2 — astronomy-driven readings)', () => {
  it('returns different readings for dates with different sky conditions', () => {
    clearDailyHoroscopeCache();
    const d1 = getTransitDailyHoroscopes('2026-01-15');
    const d2 = getTransitDailyHoroscopes('2026-07-15');

    expect(d1.source).toBe(DAILY_HOROSCOPE_SOURCE);
    expect(d1.calculationTimestampUtc).toBe('2026-01-15T06:30:00.000Z');
    expect(d2.calculationTimestampUtc).toBe('2026-07-15T06:30:00.000Z');
    expect(d1.readings).toHaveLength(12);
    expect(d2.readings).toHaveLength(12);

    // Every sign reflects distinct planetary placements across January vs July
    expect(d1.readings[0].reading.horoscope).not.toBe(
      d2.readings[0].reading.horoscope
    );
    expect(d1.readings[0].reading.signRuler.house).not.toBe(
      d2.readings[0].reading.signRuler.house
    );
  });

  it('activates different Whole Sign houses for different zodiac signs on the same date', () => {
    const day = getTransitDailyHoroscopes('2026-12-29');
    const aries = day.readings.find((r) => r.id === 'aries');
    const libra = day.readings.find((r) => r.id === 'libra');
    const capricorn = day.readings.find((r) => r.id === 'capricorn');

    // Sun position in Capricorn (Dec 29) -> House 10 for Aries, House 4 for Libra, House 1 for Capricorn
    const ariesSun = aries.reading.supportingFactors.find((f) => f.planetId === 'sun' && f.type === 'placement');
    const libraSun = libra.reading.supportingFactors.find((f) => f.planetId === 'sun' && f.type === 'placement');
    const capSun = capricorn.reading.supportingFactors.find((f) => f.planetId === 'sun' && f.type === 'placement');

    expect(ariesSun.house).toBe(10);
    expect(libraSun.house).toBe(4);
    expect(capSun.house).toBe(1);
    expect(aries.reading.horoscope).not.toBe(libra.reading.horoscope);
    expect(aries.reading.sections.career).toBeDefined();
  });

  it('changes interpretations directly when actual planetary inputs change', () => {
    const dateUtc = getKolkataNoonUtc('2026-12-29');
    const baseSnap = computeDailySkySnapshot(dateUtc, '2026-12-29');

    // Perturb Mercury to be retrograde in Aries (House 1 for Aries)
    const perturbedSnap = {
      ...baseSnap,
      placements: baseSnap.placements.map((p) =>
        p.id === 'mercury'
          ? {
              ...p,
              longitude: 15,
              signId: 'aries',
              signName: 'Aries',
              signIndex: 0,
              formattedDegree: "15°00'",
              retrograde: true,
            }
          : p
      ),
    };
    perturbedSnap.placementMap = Object.fromEntries(
      perturbedSnap.placements.map((p) => [p.id, p])
    );

    const before = buildDailyHoroscopesFromSnapshot({
      dateKey: '2026-12-29',
      skySnapshot: baseSnap,
    }).readings.find((r) => r.id === 'aries');

    const after = buildDailyHoroscopesFromSnapshot({
      dateKey: '2026-12-29',
      skySnapshot: perturbedSnap,
    }).readings.find((r) => r.id === 'aries');

    expect(after.reading.sections.challenges?.text).toMatch(/re-check messages|schedules/i);
    expect(after.reading.horoscope).not.toBe(before.reading.horoscope);
  });

  it('returns identical deterministic cached results for identical inputs and timestamps', () => {
    clearDailyHoroscopeCache();
    const first = getTransitDailyHoroscopes('2026-06-21');
    const second = getTransitDailyHoroscopes('2026-06-21');
    expect(second).toBe(first); // exact cache hit
    expect(second.readings.map((r) => r.id)).toEqual(ZODIAC_SIGNS.map((s) => s.id));
  });

  it('handles missing or invalid inputs honestly without fabricating readings', () => {
    const badDate = getTransitDailyHoroscopes('not-a-date');
    expect(badDate.readings).toEqual([]);
    expect(badDate.error).toMatch(/Invalid date key/i);

    const emptySnap = buildDailyHoroscopesFromSnapshot({
      dateKey: '2026-12-29',
      skySnapshot: null,
    });
    expect(emptySnap.readings).toEqual([]);
    expect(emptySnap.missingSigns).toHaveLength(12);
    expect(emptySnap.error).toMatch(/unavailable/i);
  });

  it('attaches traceable supporting astronomical factors to every displayed section', () => {
    const day = getTransitDailyHoroscopes('2026-03-20');
    for (const sign of day.readings) {
      expect(sign.reading.luckyNumbers).toBeNull();
      expect(sign.reading.luckyColor).toBeNull();
      expect(sign.reading.supportingFactors.length).toBeGreaterThanOrEqual(3);
      for (const [, section] of Object.entries(sign.reading.sections)) {
        expect(section.factors.length).toBeGreaterThanOrEqual(1);
        for (const f of section.factors) {
          expect(f.rationale.length).toBeGreaterThan(10);
          expect(f.planet).toBeTruthy();
        }
      }
    }
  });
});
