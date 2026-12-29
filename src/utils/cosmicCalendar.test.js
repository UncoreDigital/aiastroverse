import { describe, expect, it } from 'vitest';
import {
  clearCosmicCalendarCache,
  findMajorAspectsInRange,
  findPersonalTransitsForDate,
  findRetrogradeStationsInRange,
  findSignIngressesInRange,
  getActiveRetrogrades,
  getCosmicCalendarMonth,
  getKolkataMonthUtcBounds,
} from './cosmicCalendar.js';
import { calculateNatalChart } from './birthChart.js';
import { NATAL_BODIES } from './birthChart.js';

describe('cosmicCalendar astronomical calculations', () => {
  it('computes exact Asia/Kolkata month UTC bounds across year boundary', () => {
    const dec2026 = getKolkataMonthUtcBounds(2026, 11);
    // 2026-12-01 00:00:00 IST === 2026-11-30 18:30:00 UTC
    expect(dec2026.startDate.toISOString()).toBe('2026-11-30T18:30:00.000Z');
    // 2026-12-31 23:59:59.999 IST === 2026-12-31 18:29:59.999 UTC
    expect(dec2026.endDate.toISOString()).toBe('2026-12-31T18:29:59.999Z');
  });

  it('detects Sun Vernal Equinox ingress into Aries accurately in March 2026', () => {
    const sunOnly = NATAL_BODIES.filter((b) => b.id === 'sun');
    const startMs = Date.UTC(2026, 2, 18);
    const endMs = Date.UTC(2026, 2, 23);
    const ingresses = findSignIngressesInRange(startMs, endMs, sunOnly);

    expect(ingresses).toHaveLength(1);
    expect(ingresses[0].title).toBe('Sun enters Aries');
    // Astronomical equinox 2026: ~2026-03-20T14:46Z
    const diffMinutes = Math.abs(
      (Date.parse(ingresses[0].dateUtcIso) - Date.parse('2026-03-20T14:46:00Z')) / 60000
    );
    expect(diffMinutes).toBeLessThan(10);
    expect(ingresses[0].dateKey).toBe('2026-03-20');
  });

  it('detects Mercury retrograde stations accurately in 2026', () => {
    // 2026 spans multiple Mercury retrograde stations; search full year
    const stations = findRetrogradeStationsInRange(
      Date.UTC(2026, 0, 1),
      Date.UTC(2026, 11, 31)
    );
    const mercuryStations = stations.filter((ev) => ev.planets.includes('mercury'));
    expect(mercuryStations.length).toBeGreaterThanOrEqual(4);
    expect(mercuryStations.some((e) => e.subtype === 'retrograde-start')).toBe(true);
    expect(mercuryStations.some((e) => e.subtype === 'retrograde-end')).toBe(true);

    const active = getActiveRetrogrades(new Date('2026-07-10T00:00:00Z'));
    expect(Array.isArray(active)).toBe(true);
  });

  it('detects exact major planetary aspects inside a month without invalid orbs', () => {
    const { startUtcMs, endUtcMs } = getKolkataMonthUtcBounds(2026, 11);
    const aspects = findMajorAspectsInRange(startUtcMs, endUtcMs);

    expect(aspects.length).toBeGreaterThan(0);
    for (const ev of aspects) {
      expect(['conjunction', 'sextile', 'square', 'trine', 'opposition']).toContain(
        ev.subtype
      );
      expect(ev.aspect.orb).toBe(0);
      expect(ev.astronomyFact).toContain('Exact');
      expect(ev.astrologyMeaning.length).toBeGreaterThan(15);
    }
  });

  it('caches computed months and keeps every event inside IST month bounds', () => {
    clearCosmicCalendarCache();
    const first = getCosmicCalendarMonth(2026, 11);
    const second = getCosmicCalendarMonth(2026, 11);

    expect(first).toBe(second);
    expect(first.events.length).toBeGreaterThan(10);

    for (const ev of first.events) {
      expect(ev.dateKey.startsWith('2026-12-')).toBe(true);
      expect(ev.timeIst).toBeTruthy();
      expect(ev.source).toBeTruthy();
    }
  });

  it('computes personalised transit highlights safely and handles missing birth profiles', () => {
    expect(findPersonalTransitsForDate(null, new Date('2026-12-28T10:00:00Z'))).toEqual([]);

    const chart = calculateNatalChart({
      name: 'Maya',
      dateOfBirth: '1996-08-14',
      timeUnknown: true,
      city: 'Mumbai',
      country: 'India',
      lat: 19.076,
      lon: 72.8777,
      timeZone: 'Asia/Kolkata',
    });

    const hits = findPersonalTransitsForDate(chart, new Date('2026-12-28T10:00:00Z'));
    for (const hit of hits) {
      expect(hit.orb).toBeLessThanOrEqual(2.5);
    }
  });
});
