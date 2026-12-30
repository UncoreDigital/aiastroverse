import { describe, expect, it } from 'vitest';
import { ZODIAC_SIGNS } from '../data/zodiacSigns.js';
import {
  DAILY_HOROSCOPE_SOURCE,
  clearDailyHoroscopeCache,
  getDailyHoroscopesForDate,
} from './dailyHoroscopeService.js';

describe('dailyHoroscopeService (Phase 2 transit-driven service)', () => {
  it('returns all 12 Western zodiac signs in canonical order without network access', () => {
    clearDailyHoroscopeCache();
    const result = getDailyHoroscopesForDate('2026-12-29');

    expect(result.source).toBe(DAILY_HOROSCOPE_SOURCE);
    expect(result.date).toBe('2026-12-29');
    expect(result.timezone).toBe('Asia/Kolkata');
    expect(result.calculationTimestampUtc).toBe('2026-12-29T06:30:00.000Z');
    expect(result.missingSigns).toEqual([]);
    expect(result.readings.map((r) => r.id)).toEqual(ZODIAC_SIGNS.map((s) => s.id));

    for (const sign of result.readings) {
      expect(sign.reading).toBeTruthy();
      expect(sign.reading.horoscope.length).toBeGreaterThan(80);
      expect(sign.reading.luckyNumbers).toBeNull();
      expect(sign.reading.luckyColor).toBeNull();
      expect(sign.reading.supportingFactors.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('produces identical deterministic readings for the same IST date and sign', () => {
    const first = getDailyHoroscopesForDate('2026-12-29');
    const second = getDailyHoroscopesForDate('2026-12-29');
    expect(first).toEqual(second);
  });

  it('changes readings across distinct IST dates as actual sky positions shift', () => {
    const day1 = getDailyHoroscopesForDate('2026-12-29');
    const day2 = getDailyHoroscopesForDate('2026-12-30');
    const day3 = getDailyHoroscopesForDate('2027-01-15');

    for (let i = 0; i < 12; i += 1) {
      expect(day1.readings[i].reading.horoscope).not.toBe(
        day2.readings[i].reading.horoscope
      );
      expect(day2.readings[i].reading.horoscope).not.toBe(
        day3.readings[i].reading.horoscope
      );
    }
  });
});
