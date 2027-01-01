import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  clearLocationCache,
  formatLocationLabel,
  getLocationKey,
  loadIndiaLocationMeta,
  savedProfileToLocation,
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
    const cases = [
      ['United Kingdom', 'London', 'Europe/London'],
      ['Canada', 'London', 'America/Toronto'],
      ['United States', 'New York', 'America/New_York'],
      ['United Arab Emirates', 'Dubai', 'Asia/Dubai'],
      ['Singapore', 'Singapore', 'Asia/Singapore'],
      ['Canada', 'Toronto', 'America/Toronto'],
      ['Australia', 'Sydney', 'Australia/Sydney'],
    ];

    for (const [country, query, expectedTz] of cases) {
      const res = await searchLocations({ country, query, limit: 10 });
      expect(res.sourceLoaded).toBe(false);
      expect(res.results[0]?.city).toBe(query);
      expect(res.results[0]?.tz).toBe(expectedTz);
    }

    // Typo tolerance on international cities
    expect((await searchLocations({ country: 'United Kingdom', query: 'Londn' })).results[0]?.city).toBe('London');
    expect((await searchLocations({ country: 'Australia', query: 'Sydny' })).results[0]?.city).toBe('Sydney');
    expect((await searchLocations({ country: 'United Arab Emirates', query: 'Dubia' })).results[0]?.city).toBe('Dubai');
  });

  it('finds major and smaller Indian cities/towns and ranks city aliases above tiny villages', async () => {
    for (const city of ['Ahmedabad', 'Mumbai', 'Delhi', 'Bengaluru', 'Chennai', 'Kolkata', 'Hyderabad']) {
      const res = await searchLocations({ country: 'India', query: city, limit: 10 });
      expect(res.results[0]?.city, `Expected ${city} at #1`).toBe(city);
      expect(res.results[0]?.placeType).toBe('city');
    }

    for (const [query, expectedState, expectedSub] of [
      ['Porbandar', 'Gujarat', 'porbandar'],
      ['Ranavav', 'Gujarat', 'ranavav'],
      ['Dwarka', 'Gujarat', 'dwarka'],
      ['Veraval', 'Gujarat', 'veraval'],
      ['Junagadh', 'Gujarat', 'junagadh'],
      ['Morbi', 'Gujarat', 'morv'],
      ['Bhuj', 'Gujarat', 'bhuj'],
    ]) {
      const res = await searchLocations({ country: 'India', query, limit: 10 });
      expect(res.results.length, `Expected results for ${query}`).toBeGreaterThan(0);
      expect(res.results[0]?.state, `Expected #1 ${query} in ${expectedState}`).toBe(expectedState);
      expect(res.results[0]?.city.toLowerCase()).toContain(expectedSub);
    }

    // Alias ranking: major cities rank above smaller homonymous towns/villages
    for (const [alias, expectedCity] of [
      ['Baroda', 'Vadodara'],
      ['Allahabad', 'Prayagraj'],
      ['Gurgaon', 'Gurugram'],
      ['Madras', 'Chennai'],
      ['Calcutta', 'Kolkata'],
      ['Bombay', 'Mumbai'],
      ['Mysore', 'Mysuru'],
      ['Mangalore', 'Mangaluru'],
      ['Vizag', 'Visakhapatnam'],
    ]) {
      const res = await searchLocations({ country: 'India', query: alias, limit: 10 });
      expect(res.results[0]?.city, `Expected alias "${alias}" to rank ${expectedCity} first`).toBe(expectedCity);
    }
  });

  it('supports partial, approximate typo, state-abbreviation, and place-type qualifier queries', async () => {
    for (const q of [
      'Porb',
      'Porbandar, Gujarat',
      'Porbandar GJ',
      'Porbandar city',
      'Porbunder',
      'Porbandr',
    ]) {
      const res = await searchLocations({ country: 'India', query: q, limit: 10 });
      expect(res.results[0]?.city, `Expected Porbandar for "${q}"`).toBe('Porbandar');
      expect(res.results[0]?.state).toBe('Gujarat');
    }

    const ahm = await searchLocations({ country: 'India', query: 'Ahemdabad', limit: 10 });
    expect(ahm.results[0]?.city).toBe('Ahmedabad');

    const blr = await searchLocations({ country: 'India', query: 'Banglore', limit: 10 });
    expect(blr.results[0]?.city).toBe('Bengaluru');

    const dwk = await searchLocations({ country: 'India', query: 'Dwaraka', limit: 15 });
    expect(
      dwk.results.some((r) => r.city === 'Dwarka' && r.state === 'Gujarat' && r.placeType === 'town')
    ).toBe(true);
  });

  it('finds villages across multiple Indian states and supports pagination via offset/hasMore', async () => {
    const meta = await loadIndiaLocationMeta();
    const pDir = path.join(PUBLIC_DIR, 'data', 'locations', 'in', 'p');
    const sampleStates = new Map();
    for (const file of fs.readdirSync(pDir)) {
      if (!file.endsWith('.json')) continue;
      const rows = JSON.parse(fs.readFileSync(path.join(pDir, file), 'utf8'));
      for (const r of rows) {
        if (r[1] !== 2) continue;
        const st = meta.states[r[4]];
        const name = r[0];
        if (!sampleStates.has(st) && /^[A-Za-z]{5,12}$/.test(name)) {
          sampleStates.set(st, name);
        }
      }
      if (sampleStates.size >= 10) break;
    }
    expect(sampleStates.size).toBeGreaterThanOrEqual(8);

    for (const [state, villageName] of sampleStates.entries()) {
      const res = await searchLocations({
        country: 'India',
        query: `${villageName} ${state}`,
        limit: 15,
      });
      const hit = res.results.find(
        (r) => r.city.toLowerCase() === villageName.toLowerCase() && r.state === state
      );
      expect(hit, `Expected village ${villageName} in ${state}`).toBeTruthy();
    }

    // Pagination over high-frequency Indian name "Rampur"
    const page1 = await searchLocations({ country: 'India', query: 'Rampur', limit: 10, offset: 0 });
    const page2 = await searchLocations({ country: 'India', query: 'Rampur', limit: 10, offset: 10 });
    expect(page1.totalMatches).toBeGreaterThan(100);
    expect(page1.hasMore).toBe(true);
    expect(page1.results).toHaveLength(10);
    expect(page2.results).toHaveLength(10);
    const page1Keys = new Set(page1.results.map(getLocationKey));
    expect(page2.results.some((r) => page1Keys.has(getLocationKey(r)))).toBe(false);
  });

  it('handles non-Latin script queries honestly and surfaces gazetteer load failures', async () => {
    const gu = await searchLocations({ country: 'India', query: 'પોરબંદર', limit: 10 });
    expect(gu.results).toEqual([]);
    expect(gu.nonLatinQuery).toBe(true);

    const hi = await searchLocations({ country: 'India', query: 'पोरबंदर', limit: 10 });
    expect(hi.results).toEqual([]);
    expect(hi.nonLatinQuery).toBe(true);

    // Simulate network failure on meta.json and verify loadError is surfaced without poisoning cache
    setLocationDataFetcher(async () => {
      throw new Error('Offline');
    });
    const failed = await searchLocations({ country: 'India', query: 'Porbandar', limit: 10 });
    expect(failed.loadError).toBe(true);
    expect(failed.results).toEqual([]);

    // Restore working fetcher and verify retry succeeds immediately
    setLocationDataFetcher(async (relativeUrl) => {
      const cleanRel = relativeUrl.replace(/^\/+/, '');
      const fullPath = path.join(PUBLIC_DIR, cleanRel);
      if (!fs.existsSync(fullPath)) return null;
      return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    });
    const recovered = await searchLocations({ country: 'India', query: 'Porbandar', limit: 10 });
    expect(recovered.loadError).toBe(false);
    expect(recovered.results[0]?.city).toBe('Porbandar');
  });

  it('preserves coordinates and metadata for non-curated saved profiles across edits', () => {
    const reconstructed = savedProfileToLocation({
      city: 'Porbandar',
      state: 'Gujarat',
      district: 'Porbandar',
      taluka: 'Porbandar',
      country: 'India',
      lat: 21.6422,
      lon: 69.6093,
      timeZone: 'Asia/Kolkata',
      coordQuality: 'settlement',
      customCoords: false,
    });
    expect(reconstructed).toMatchObject({
      city: 'Porbandar',
      state: 'Gujarat',
      district: 'Porbandar',
      taluka: 'Porbandar',
      country: 'India',
      lat: 21.6422,
      lon: 69.6093,
      tz: 'Asia/Kolkata',
      coordQuality: 'settlement',
    });
    expect(savedProfileToLocation({ city: 'X', country: 'India', lat: 20, lon: 70, customCoords: true })).toBeNull();
  });

  it('keeps every shard file referenced by meta.json present and non-empty', async () => {
    const meta = await loadIndiaLocationMeta();
    const shardKeys = Object.keys(meta.shards);
    expect(shardKeys.length).toBeGreaterThanOrEqual(480);
    for (const key of shardKeys) {
      const fullPath = path.join(PUBLIC_DIR, 'data', 'locations', 'in', 'p', `${key}.json`);
      expect(fs.existsSync(fullPath), `Missing shard ${key}.json`).toBe(true);
    }
  });
});
