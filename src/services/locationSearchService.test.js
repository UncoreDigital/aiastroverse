import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  clearLocationCache,
  formatLocationLabel,
  getLocationKey,
  loadIndiaLocationMeta,
  searchLocations,
  setLocationDataFetcher,
} from './locationSearchService.js';
import { calculateNatalChart } from '../utils/birthChart.js';
import { calculateD1RashiChart } from '../vedic/index.js';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

beforeAll(() => {
  setLocationDataFetcher(async (relativeUrl) => {
    const cleanRel = relativeUrl.replace(/^\/+/, '');
    const fullPath = path.join(PUBLIC_DIR, cleanRel);
    if (!fs.existsSync(fullPath)) return null;
    return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  });
});

afterAll(() => {
  setLocationDataFetcher(null);
  clearLocationCache();
});

describe('Expanded offline Indian location database (GeoNames + OSM)', () => {
  it('loads index metadata with clear licensing, stats, states, districts, and talukas', async () => {
    const meta = await loadIndiaLocationMeta();
    expect(meta).not.toBeNull();
    expect(meta.stats.total).toBeGreaterThan(500000);
    expect(meta.stats.byType.village).toBeGreaterThan(500000);
    expect(meta.stats.byType.locality).toBeGreaterThan(2000);
    expect(meta.states.length).toBeGreaterThanOrEqual(35);
    expect(meta.districts.length).toBeGreaterThan(700);
    expect(meta.talukas.length).toBeGreaterThan(6000);
    expect(meta.sources.some((s) => s.license === 'CC-BY-4.0')).toBe(true);
    expect(meta.sources.some((s) => s.license === 'ODbL-1.0')).toBe(true);
  });

  it('finds Porbandar, Ranavav, alternate spelling Ranawao, without duplicates or pinyin noise', async () => {
    const pbd = await searchLocations({ country: 'India', query: 'Porbandar', limit: 20 });
    const gujPbd = pbd.results.filter((r) => r.state === 'Gujarat');
    const pbdCity = gujPbd.find((r) => r.placeType === 'city');
    expect(pbdCity).toBeTruthy();
    expect(pbdCity.lat).toBeCloseTo(21.6422, 3);
    expect(pbdCity.lon).toBeCloseTo(69.6093, 3);
    expect(pbdCity.coordQuality).toBe('settlement');
    expect(pbdCity.alts.some((a) => /bo er ben/i.test(a))).toBe(false);

    // No duplicate Porbandar city rows
    expect(gujPbd.filter((r) => r.placeType === 'city' && r.city === 'Porbandar')).toHaveLength(1);

    // Ranavav town + taluka + hierarchical label
    const ran = await searchLocations({ country: 'India', query: 'Ranavav', limit: 15 });
    const ranTown = ran.results.find((r) => r.city === 'Ranavav' && r.placeType === 'town');
    const ranTaluka = ran.results.find((r) => r.city === 'Ranavav' && r.placeType === 'taluka');
    expect(ranTown).toBeTruthy();
    expect(ranTown.district).toBe('Porbandar');
    expect(ranTown.taluka).toBe('Ranavav');
    expect(ranTown.coordQuality).toBe('settlement');
    expect(ranTown.lat).toBeCloseTo(21.6873, 3);
    expect(ranTown.lon).toBeCloseTo(69.7449, 3);
    expect(formatLocationLabel(ranTown, { includeCountry: true })).toBe(
      'Ranavav, Porbandar district, Gujarat, India'
    );
    expect(ranTaluka).toBeTruthy();
    expect(ranTaluka.coordQuality).toBe('admin_center');

    // Alternate spelling / transliteration
    const ranawao = await searchLocations({ country: 'India', query: 'Ranawao', limit: 10 });
    expect(ranawao.results.some((r) => r.city === 'Ranavav' && r.district === 'Porbandar')).toBe(
      true
    );
  });

  it('finds real Porbandar district villages with distinct coordinates (never city fallback)', async () => {
    const pbd = await searchLocations({ country: 'India', query: 'Porbandar', limit: 5 });
    const pbdCity = pbd.results.find((r) => r.city === 'Porbandar' && r.placeType === 'city');

    const expectedVillages = [
      'Adityana',
      'Mokal',
      'Navibandar',
      'Kandorna',
      'Khirasra',
      'Madhavpur',
      'Balej',
      'Nerana',
      'Mitrala',
      'Bharvada',
    ];

    const seenCoords = new Set([`${pbdCity.lat.toFixed(4)},${pbdCity.lon.toFixed(4)}`]);

    for (const vName of expectedVillages) {
      const res = await searchLocations({
        country: 'India',
        query: `${vName} Porbandar`,
        limit: 10,
      });
      const hit = res.results.find(
        (r) => r.city.toLowerCase() === vName.toLowerCase() && r.district === 'Porbandar'
      );
      expect(hit, `Expected village ${vName} in Porbandar district`).toBeTruthy();
      expect(hit.coordQuality).toBe('settlement');
      expect(hit.tz).toBe('Asia/Kolkata');

      const coordKey = `${hit.lat.toFixed(4)},${hit.lon.toFixed(4)}`;
      expect(seenCoords.has(coordKey), `${vName} must have unique real coordinates`).toBe(false);
      seenCoords.add(coordKey);
    }
  });

  it('finds urban neighbourhoods/localities in Ahmedabad and Rajkot with proper disambiguation', async () => {
    for (const hood of ['Maninagar', 'Vastrapur', 'Paldi', 'Bodakdev', 'Shahibaug']) {
      const res = await searchLocations({
        country: 'India',
        query: `${hood} Ahmedabad`,
        limit: 10,
      });
      const hit = res.results.find(
        (r) => r.city.toLowerCase() === hood.toLowerCase() && r.district === 'Ahmedabad'
      );
      expect(hit, `Expected locality ${hood} in Ahmedabad`).toBeTruthy();
      expect(hit.placeType).toBe('locality');
      expect(formatLocationLabel(hit)).toContain('Ahmedabad district, Gujarat');
    }

    for (const hood of ['Munjka', 'Navagam', 'Gokuldham']) {
      const res = await searchLocations({
        country: 'India',
        query: `${hood} Rajkot`,
        limit: 10,
      });
      const hit = res.results.find(
        (r) => r.city.toLowerCase() === hood.toLowerCase() && r.district === 'Rajkot'
      );
      expect(hit, `Expected locality ${hood} in Rajkot`).toBeTruthy();
      expect(hit.placeType).toBe('locality');
    }
  });

  it('disambiguates duplicate Indian names using state/district context and stable keys', async () => {
    const aurBihar = await searchLocations({
      country: 'India',
      query: 'Aurangabad Bihar',
      limit: 10,
    });
    expect(aurBihar.results[0]?.state).toBe('Bihar');

    const nav = await searchLocations({ country: 'India', query: 'Navagam Gujarat', limit: 20 });
    expect(nav.results.length).toBeGreaterThanOrEqual(4);
    const keys = new Set(nav.results.map(getLocationKey));
    expect(keys.size).toBe(nav.results.length);
  });

  it('passes real village coordinates cleanly into both Western and Vedic engines unchanged', async () => {
    const pbd = await searchLocations({ country: 'India', query: 'Porbandar', limit: 5 });
    const pbdCity = pbd.results.find((r) => r.city === 'Porbandar' && r.placeType === 'city');
    const ran = await searchLocations({ country: 'India', query: 'Ranavav Porbandar', limit: 5 });
    const ranTown = ran.results.find((r) => r.city === 'Ranavav' && r.placeType === 'town');

    const base = {
      name: 'Test',
      dateOfBirth: '1995-03-28',
      timeOfBirth: '07:30',
      timeUnknown: false,
      country: 'India',
    };

    const wPbd = calculateNatalChart({ ...base, city: pbdCity.city, state: pbdCity.state, lat: pbdCity.lat, lon: pbdCity.lon, timeZone: pbdCity.tz });
    const wRan = calculateNatalChart({ ...base, city: ranTown.city, state: ranTown.state, lat: ranTown.lat, lon: ranTown.lon, timeZone: ranTown.tz });
    expect(wPbd.angles.ascendant.longitude).not.toBe(wRan.angles.ascendant.longitude);

    const vPbd = calculateD1RashiChart({ ...base, city: pbdCity.city, state: pbdCity.state, lat: pbdCity.lat, lon: pbdCity.lon, timeZone: pbdCity.tz });
    const vRan = calculateD1RashiChart({ ...base, city: ranTown.city, state: ranTown.state, lat: ranTown.lat, lon: ranTown.lon, timeZone: ranTown.tz });
    expect(vPbd.lagna.longitude).not.toBe(vRan.lagna.longitude);
  });

  it('keeps non-Indian searches fast on curated cities without loading India shards', async () => {
    const uk = await searchLocations({ country: 'United Kingdom', query: 'London', limit: 10 });
    expect(uk.sourceLoaded).toBe(false);
    expect(uk.results[0]?.city).toBe('London');
    expect(uk.results[0]?.tz).toBe('Europe/London');
  });
});
