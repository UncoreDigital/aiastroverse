import { describe, expect, it } from 'vitest';
import tzlookup from 'tz-lookup';
import {
  WORLD_CITIES,
  findCityEntry,
  findCityMatches,
  formatCityLabel,
  formatCoordinates,
  getCityKey,
  searchCities,
} from './worldCities.js';
import { localDateTimeToUtc } from '../utils/timezoneUtils.js';
import { calculateNatalChart } from '../utils/birthChart.js';
import { buildPersonalisedDailyReading } from '../engine/transits/personalDailyReading.js';

describe('worldCities — comprehensive integrity, coordinates, timezones & disambiguation', () => {
  it('contains broad verified Indian and international coverage with zero duplicate keys or coordinates', () => {
    const indiaCount = WORLD_CITIES.filter((c) => c.country === 'India').length;
    expect(WORLD_CITIES.length).toBeGreaterThanOrEqual(300);
    expect(indiaCount).toBeGreaterThanOrEqual(150);

    const keys = new Set();
    const coords = new Set();
    for (const c of WORLD_CITIES) {
      expect(c.city.trim().length).toBeGreaterThan(0);
      expect(c.country.trim().length).toBeGreaterThan(0);
      expect(c.state.trim().length).toBeGreaterThan(0);
      expect(c.lat).toBeGreaterThanOrEqual(-90);
      expect(c.lat).toBeLessThanOrEqual(90);
      expect(c.lon).toBeGreaterThanOrEqual(-180);
      expect(c.lon).toBeLessThanOrEqual(180);

      const key = getCityKey(c);
      expect(keys.has(key)).toBe(false);
      keys.add(key);

      const coordKey = `${c.lat.toFixed(4)},${c.lon.toFixed(4)}`;
      expect(coords.has(coordKey)).toBe(false);
      coords.add(coordKey);
    }
  });

  it('matches every city IANA timezone offline against tz-lookup', () => {
    for (const c of WORLD_CITIES) {
      expect(tzlookup(c.lat, c.lon)).toBe(c.tz);
    }
  });

  it('disambiguates duplicate city names across states and countries without guessing', () => {
    // Same country, different states -> findCityEntry returns null without state!
    expect(findCityMatches('Aurangabad', 'India')).toHaveLength(2);
    expect(findCityEntry('Aurangabad', 'India')).toBeNull();
    expect(findCityEntry('Aurangabad', 'India', 'Maharashtra')?.lat).toBeCloseTo(19.8762, 3);
    expect(findCityEntry('Aurangabad', 'India', 'Bihar')?.lat).toBeCloseTo(24.7536, 3);

    expect(findCityMatches('Bilaspur', 'India')).toHaveLength(2);
    expect(findCityEntry('Bilaspur', 'India')).toBeNull();
    expect(findCityEntry('Bilaspur', 'India', 'Chhattisgarh')?.state).toBe('Chhattisgarh');
    expect(findCityEntry('Bilaspur', 'India', 'Himachal Pradesh')?.state).toBe('Himachal Pradesh');

    expect(findCityMatches('Portland', 'United States')).toHaveLength(2);
    expect(findCityEntry('Portland', 'United States')).toBeNull();
    expect(findCityEntry('Portland', 'United States', 'Oregon')?.tz).toBe('America/Los_Angeles');
    expect(findCityEntry('Portland', 'United States', 'Maine')?.tz).toBe('America/New_York');

    // Different countries
    expect(findCityEntry('Hyderabad', 'India')?.tz).toBe('Asia/Kolkata');
    expect(findCityEntry('Hyderabad', 'Pakistan')?.tz).toBe('Asia/Karachi');
    expect(findCityEntry('London', 'United Kingdom')?.tz).toBe('Europe/London');
    expect(findCityEntry('London', 'Canada')?.tz).toBe('America/Toronto');
    expect(findCityEntry('Melbourne', 'Australia')?.tz).toBe('Australia/Melbourne');
    expect(findCityEntry('Melbourne', 'United States')?.tz).toBe('America/New_York');

    // Searches also match state names
    const keralaResults = searchCities({ country: 'India', query: 'Kerala' });
    expect(keralaResults.some((c) => c.city === 'Kochi')).toBe(true);
    expect(formatCityLabel(findCityEntry('Kochi', 'India'))).toBe('Kochi, Kerala');
  });

  it('formats hemisphere suffixes accurately (N/S and E/W)', () => {
    expect(formatCoordinates(19.076, 72.8777)).toBe('19.08°N, 72.88°E');
    expect(formatCoordinates(-33.8688, 151.2093)).toBe('33.87°S, 151.21°E');
    expect(formatCoordinates(40.7128, -74.006)).toBe('40.71°N, 74.01°W');
    expect(formatCoordinates(-34.6037, -58.3816)).toBe('34.60°S, 58.38°W');
  });
});

describe('Phase 3 location, timezone, DST & grammar audit verification', () => {
  it('handles multi-timezone states (Indiana Eastern vs Central) and Arizona no-DST accurately', () => {
    const indySummer = localDateTimeToUtc({
      year: 2026,
      month: 7,
      day: 1,
      hour: 12,
      minute: 0,
      timeZone: 'America/Indiana/Indianapolis',
    });
    const evansvilleSummer = localDateTimeToUtc({
      year: 2026,
      month: 7,
      day: 1,
      hour: 12,
      minute: 0,
      timeZone: 'America/Chicago',
    });
    const phoenixSummer = localDateTimeToUtc({
      year: 2026,
      month: 7,
      day: 1,
      hour: 12,
      minute: 0,
      timeZone: 'America/Phoenix',
    });
    const phoenixWinter = localDateTimeToUtc({
      year: 2026,
      month: 1,
      day: 15,
      hour: 12,
      minute: 0,
      timeZone: 'America/Phoenix',
    });

    expect(indySummer.offsetLabel).toBe('UTC-04:00');
    expect(evansvilleSummer.offsetLabel).toBe('UTC-05:00');
    expect(phoenixSummer.offsetLabel).toBe('UTC-07:00');
    expect(phoenixWinter.offsetLabel).toBe('UTC-07:00');
  });

  it('detects ambiguous fall-back DST times and exposes pre-1970 historical warnings', () => {
    const fold = localDateTimeToUtc({
      year: 2026,
      month: 11,
      day: 1,
      hour: 1,
      minute: 30,
      timeZone: 'America/New_York',
    });
    expect(fold.dstAmbiguous).toBe(true);
    expect(fold.dstOccurrences).toHaveLength(2);

    const pre1970 = localDateTimeToUtc({
      year: 1965,
      month: 5,
      day: 10,
      hour: 9,
      minute: 0,
      timeZone: 'Asia/Kolkata',
    });
    expect(pre1970.historicalTimeZoneWarning).toBe(true);
  });

  it('produces grammatically clean aspect articles ("an opposition", never "a opposition")', () => {
    const chart = calculateNatalChart({
      name: 'Meera',
      dateOfBirth: '1986-04-04',
      timeOfBirth: '14:15',
      timeUnknown: false,
      city: 'Mumbai',
      country: 'India',
      lat: 19.076,
      lon: 72.8777,
      timeZone: 'Asia/Kolkata',
    });
    const daily = buildPersonalisedDailyReading({
      natalChart: chart,
      dateKey: '2026-12-29',
    });

    const allRationales = daily.rankedTransits.map((f) => f.rationale).join(' ');
    expect(allRationales).not.toMatch(/\ba opposition\b/i);
    expect(allRationales).toMatch(/\ban opposition\b/i);
  });

  it('keeps Western tropical calculations strictly separate from Vedic sidereal labels', () => {
    const chart = calculateNatalChart({
      name: 'Asha',
      dateOfBirth: '1995-03-28',
      timeOfBirth: '07:30',
      timeUnknown: false,
      city: 'Jaipur',
      country: 'India',
      lat: 26.9124,
      lon: 75.7873,
      timeZone: 'Asia/Kolkata',
    });
    expect(chart.meta.zodiacSystem).toBe('Tropical (Western)');
    expect(chart.meta.houseSystem).toBe('Whole Sign Houses');
  });

  it('produces different Ascendants between easternmost and westernmost Indian cities at identical IST time', () => {
    const bhuj = findCityEntry('Bhuj', 'India');
    const dibrugarh = findCityEntry('Dibrugarh', 'India');

    const west = calculateNatalChart({
      dateOfBirth: '1995-03-28',
      timeOfBirth: '08:00',
      timeUnknown: false,
      city: bhuj.city,
      country: bhuj.country,
      lat: bhuj.lat,
      lon: bhuj.lon,
      timeZone: bhuj.tz,
    });
    const east = calculateNatalChart({
      dateOfBirth: '1995-03-28',
      timeOfBirth: '08:00',
      timeUnknown: false,
      city: dibrugarh.city,
      country: dibrugarh.country,
      lat: dibrugarh.lat,
      lon: dibrugarh.lon,
      timeZone: dibrugarh.tz,
    });

    expect(west.meta.utcIso).toBe(east.meta.utcIso);
    expect(Math.abs(west.angles.ascendant.longitude - east.angles.ascendant.longitude)).toBeGreaterThan(15);
  });

  it('includes Rajsamand and all required Indian/international verification cities with invariant geocentric longitudes', () => {
    const requiredIndia = [
      'Ahmedabad', 'Rajsamand', 'Mumbai', 'Delhi', 'Bhuj',
      'Dibrugarh', 'Bengaluru', 'Chennai', 'Kolkata', 'Leh', 'Port Blair',
    ];
    for (const city of requiredIndia) {
      expect(findCityEntry(city, 'India')).not.toBeNull();
    }

    const rajsamand = findCityEntry('Rajsamand', 'India');
    expect(rajsamand.state).toBe('Rajasthan');
    expect(rajsamand.lat).toBeCloseTo(25.0715, 3);
    expect(rajsamand.lon).toBeCloseTo(73.8831, 3);
    expect(rajsamand.tz).toBe('Asia/Kolkata');

    // Identical UTC instant (1995-03-28T06:30:00Z) across global cities must keep Sun/Moon longitudes identical
    const globalSamples = [
      ['Mumbai', 'India', '1995-03-28', '12:00'],
      ['London', 'United Kingdom', '1995-03-28', '07:30'],
      ['New York', 'United States', '1995-03-28', '01:30'],
      ['Los Angeles', 'United States', '1995-03-27', '22:30'],
      ['Tokyo', 'Japan', '1995-03-28', '15:30'],
      ['Sydney', 'Australia', '1995-03-28', '16:30'],
      ['Dubai', 'United Arab Emirates', '1995-03-28', '10:30'],
      ['Toronto', 'Canada', '1995-03-28', '01:30'],
    ];

    const charts = globalSamples.map(([city, country, dateOfBirth, timeOfBirth]) => {
      const entry = findCityEntry(city, country);
      return calculateNatalChart({
        dateOfBirth,
        timeOfBirth,
        timeUnknown: false,
        city: entry.city,
        country: entry.country,
        lat: entry.lat,
        lon: entry.lon,
        timeZone: entry.tz,
      });
    });

    const refSun = charts[0].bigThree.sun.longitude;
    const refMoon = charts[0].bigThree.moon.longitude;
    for (const ch of charts) {
      expect(ch.meta.utcIso).toBe('1995-03-28T06:30:00.000Z');
      expect(ch.bigThree.sun.longitude).toBeCloseTo(refSun, 6);
      expect(ch.bigThree.moon.longitude).toBeCloseTo(refMoon, 6);
    }
    // Ascendants must differ by location
    const uniqueAscs = new Set(charts.map((ch) => Math.round(ch.angles.ascendant.longitude)));
    expect(uniqueAscs.size).toBe(charts.length);
  });
});
