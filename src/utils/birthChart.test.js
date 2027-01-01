import { describe, expect, it, vi } from 'vitest';
import {
  calculateAngles,
  calculateCurrentTransits,
  calculateNatalChart,
  validateBirthInput,
} from './birthChart.js';
import {
  localDateTimeToUtc,
  lookupTimezoneFromCoords,
} from './timezoneUtils.js';
import { buildPersonalizedReport } from './natalChartReport.js';
import {
  deleteSavedProfile,
  loadSavedProfile,
  PROFILE_STORAGE_KEY,
  saveProfileLocally,
} from '../services/profileStorage.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
}

describe('timezoneUtils and location handling', () => {
  it('resolves exact IANA timezones offline from coordinates via tz-lookup', () => {
    expect(lookupTimezoneFromCoords(19.076, 72.8777)).toBe('Asia/Kolkata');
    expect(lookupTimezoneFromCoords(40.7128, -74.006)).toBe('America/New_York');
    expect(lookupTimezoneFromCoords(51.5072, -0.1276)).toBe('Europe/London');
    expect(() => lookupTimezoneFromCoords(99, 0)).toThrow();
  });

  it('applies historical daylight-saving rules accurately', () => {
    const nySummer = localDateTimeToUtc({
      year: 1995,
      month: 7,
      day: 15,
      hour: 12,
      minute: 0,
      timeZone: 'America/New_York',
    });
    const nyWinter = localDateTimeToUtc({
      year: 1995,
      month: 1,
      day: 15,
      hour: 12,
      minute: 0,
      timeZone: 'America/New_York',
    });
    const india = localDateTimeToUtc({
      year: 1998,
      month: 5,
      day: 10,
      hour: 14,
      minute: 30,
      timeZone: 'Asia/Kolkata',
    });

    expect(nySummer.offsetLabel).toBe('UTC-04:00');
    expect(nyWinter.offsetLabel).toBe('UTC-05:00');
    expect(india.offsetLabel).toBe('UTC+05:30');
    expect(india.utcDate.toISOString()).toBe('1998-05-10T09:00:00.000Z');
  });
});

describe('birthChart calculations and validation', () => {
  it('validates invalid dates, missing birth time, and missing coordinates', () => {
    const bad = validateBirthInput({
      dateOfBirth: '1995-02-30',
      timeOfBirth: '',
      timeUnknown: false,
      city: '',
      country: '',
      lat: NaN,
      lon: 200,
      timeZone: '',
    });

    expect(bad.dateOfBirth).toBeTruthy();
    expect(bad.timeOfBirth).toBeTruthy();
    expect(bad.city).toBeTruthy();
    expect(bad.country).toBeTruthy();
    expect(bad.location).toBeTruthy();

    const okWithoutTime = validateBirthInput({
      dateOfBirth: '1995-02-28',
      timeOfBirth: '',
      timeUnknown: true,
      city: 'Mumbai',
      country: 'India',
      lat: 19.076,
      lon: 72.8777,
      timeZone: 'Asia/Kolkata',
    });
    expect(Object.keys(okWithoutTime)).toHaveLength(0);
  });

  it('computes accurate equinox Sun, Ascendant, and MC quadrant alignment', () => {
    const sunrise = new Date('2026-03-20T06:05:00Z');
    const noon = new Date('2026-03-20T12:07:00Z');
    const sunset = new Date('2026-03-20T18:10:00Z');

    const aRise = calculateAngles(sunrise, 51.5072, -0.1276);
    const aNoon = calculateAngles(noon, 51.5072, -0.1276);
    const aSet = calculateAngles(sunset, 51.5072, -0.1276);

    // At equinox sunrise ASC ~ 0° Aries/late Pisces, noon MC ~ 0°, sunset ASC ~ 180° Libra
    expect(Math.abs(((aRise.ascendant.longitude + 180) % 360) - 180)).toBeLessThan(6);
    expect(Math.abs(((aNoon.midheaven.longitude + 180) % 360) - 180)).toBeLessThan(5);
    expect(Math.abs(aSet.ascendant.longitude - 180)).toBeLessThan(5);
  });

  it('calculates 10 planets, Ascendant, MC, 12 Whole Sign Houses, aspects, and report', () => {
    const chart = calculateNatalChart({
      name: 'Maya',
      dateOfBirth: '1996-08-14',
      timeOfBirth: '09:30',
      timeUnknown: false,
      city: 'Mumbai',
      country: 'India',
      lat: 19.076,
      lon: 72.8777,
      timeZone: 'Asia/Kolkata',
    });

    expect(chart.placements).toHaveLength(10);
    expect(chart.bigThree.sun.signName).toBe('Leo');
    expect(chart.bigThree.ascendant).toBeTruthy();
    expect(chart.angles.midheaven).toBeTruthy();
    expect(chart.houses).toHaveLength(12);
    expect(chart.houses[0].signId).toBe(chart.bigThree.ascendant.signId);
    expect(chart.aspects.length).toBeGreaterThan(0);

    const report = buildPersonalizedReport(chart);
    expect(report.corePersonality).toMatch(/first impression|first meeting/i);
    expect(report.findings[0].supportingFactors.some((f) => f.startsWith('ASC '))).toBe(true);
    expect(report.dailyInsights.length).toBe(3);

    const transits = calculateCurrentTransits(chart, new Date('2026-12-28T10:00:00Z'));
    expect(Array.isArray(transits)).toBe(true);
  });

  it('omits Ascendant, MC, and houses when birth time is unknown and never logs birth data', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    // Pick a date when Moon crosses a sign boundary mid-day
    const chart = calculateNatalChart({
      name: 'Secret Name',
      dateOfBirth: '2026-03-20',
      timeUnknown: true,
      city: 'London',
      country: 'United Kingdom',
      lat: 51.5072,
      lon: -0.1276,
      timeZone: 'Europe/London',
    });

    expect(chart.angles).toBeNull();
    expect(chart.houses).toBeNull();
    expect(chart.bigThree.ascendant).toBeNull();
    expect(chart.bigThree.sun.house).toBeNull();

    const report = buildPersonalizedReport(chart);
    expect(report.corePersonality).not.toMatch(/outward manner|first meeting/i);
    expect(report.findings[0].limitations).toMatch(/birth time/i);
    expect(logSpy).not.toHaveBeenCalled();

    logSpy.mockRestore();
  });

  it('saves, loads, and deletes local profile only when explicitly requested', () => {
    const storage = createMemoryStorage();
    expect(loadSavedProfile(storage)).toBeNull();

    const saved = saveProfileLocally(
      {
        name: 'Aarav',
        dateOfBirth: '1999-11-05',
        timeOfBirth: '18:15',
        timeUnknown: false,
        city: 'Pune',
        country: 'India',
        lat: 18.5204,
        lon: 73.8567,
        timeZone: 'Asia/Kolkata',
        customCoords: false,
      },
      storage
    );

    expect(saved.savedAt).toBeTruthy();
    expect(storage.getItem(PROFILE_STORAGE_KEY)).toBeTruthy();

    const loaded = loadSavedProfile(storage);
    expect(loaded.city).toBe('Pune');
    expect(loaded.dateOfBirth).toBe('1999-11-05');

    expect(deleteSavedProfile(storage)).toBe(true);
    expect(loadSavedProfile(storage)).toBeNull();
  });
});
