import { describe, expect, it } from 'vitest';
import {
  buildLunarMonthCalendar,
  getMoonPhaseDetails,
  getPrincipalPhaseDate,
  SYNODIC_MONTH_DAYS,
} from './moonCalculations.js';

describe('moonCalculations (Meeus Ch. 48 & 49)', () => {
  it('computes accurate known principal New and Full Moon dates', () => {
    // Reference ephemeris: 2025-01-29 ~12:36 UTC New Moon (lunation k = 310)
    // and 2025-02-12 ~13:53 UTC Full Moon (k = 310, offset 0.5).
    const jan2025New = getPrincipalPhaseDate(310, 0);
    const feb2025Full = getPrincipalPhaseDate(310, 0.5);

    const diffNewMinutes = Math.abs(
      (jan2025New.getTime() - Date.parse('2025-01-29T12:36:00Z')) / 60000
    );
    const diffFullMinutes = Math.abs(
      (feb2025Full.getTime() - Date.parse('2025-02-12T13:53:00Z')) / 60000
    );

    expect(diffNewMinutes).toBeLessThan(5);
    expect(diffFullMinutes).toBeLessThan(5);
  });

  it('keeps illumination strictly within [0, 100]% and moon age within synodic cycle', () => {
    for (let day = 0; day < 35; day += 1) {
      const sample = new Date(Date.UTC(2026, 11, 1 + day, 6, 30, 0));
      const info = getMoonPhaseDetails(sample);

      expect(info.illuminationPercent).toBeGreaterThanOrEqual(0);
      expect(info.illuminationPercent).toBeLessThanOrEqual(100);
      expect(info.ageDays).toBeGreaterThanOrEqual(0);
      expect(info.ageDays).toBeLessThanOrEqual(SYNODIC_MONTH_DAYS + 0.1);
      expect(info.nextNewMoon.getTime()).toBeGreaterThan(sample.getTime());
      expect(info.nextFullMoon.getTime()).toBeGreaterThan(sample.getTime());
    }
  });

  it('identifies ~100% on Full Moon, ~50% on Quarters, and ~0% on New Moon', () => {
    const newMoon = getPrincipalPhaseDate(334, 0);
    const firstQuarter = getPrincipalPhaseDate(334, 0.25);
    const fullMoon = getPrincipalPhaseDate(334, 0.5);
    const lastQuarter = getPrincipalPhaseDate(334, 0.75);

    const atNew = getMoonPhaseDetails(newMoon);
    const atFirst = getMoonPhaseDetails(firstQuarter);
    const atFull = getMoonPhaseDetails(fullMoon);
    const atLast = getMoonPhaseDetails(lastQuarter);

    expect(atNew.illuminationPercent).toBeLessThan(1.5);
    expect(atNew.phaseId).toBe('new-moon');
    expect(atFirst.illuminationPercent).toBeGreaterThan(45);
    expect(atFirst.illuminationPercent).toBeLessThan(55);
    expect(atFirst.waxing).toBe(true);
    expect(atFull.illuminationPercent).toBeGreaterThan(98.5);
    expect(atFull.phaseId).toBe('full-moon');
    expect(atLast.illuminationPercent).toBeGreaterThan(45);
    expect(atLast.illuminationPercent).toBeLessThan(55);
    expect(atLast.waxing).toBe(false);
  });

  it('handles India timezone date transitions and builds a complete lunar month calendar', () => {
    const december2026 = buildLunarMonthCalendar(2026, 11);
    const activeDays = december2026.filter((cell) => !cell.empty);

    expect(activeDays).toHaveLength(31);
    expect(activeDays[0].dateKey).toBe('2026-12-01');
    expect(activeDays[30].dateKey).toBe('2026-12-31');

    const exactEvents = activeDays.filter((cell) => cell.exactEvent !== null);
    expect(exactEvents.length).toBeGreaterThanOrEqual(4);
  });
});
