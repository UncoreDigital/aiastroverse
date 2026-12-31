/**
 * Unified offline birth-location search service for The Cosmic Daily.
 *
 * Combines:
 * 1. Curated inline `WORLD_CITIES` (350 verified global cities, instant 0-fetch).
 * 2. Sharded static GeoNames India Gazetteer (CC-BY-4.0) + supplementary OpenStreetMap
 *    localities & Porbandar district villages (ODbL-1.0) under `/data/locations/in/`.
 *
 * Privacy & cost guarantees:
 * - Zero external API calls or geocoding requests.
 * - Zero birth details ever leave the browser.
 * - Preserves exact source-backed coordinates & distinguishes settlement points from
 *   approximate district/taluka centres or area centroids.
 */
import { WORLD_CITIES, formatCityLabel } from '../data/worldCities.js';

export const LOCATION_SOURCES = Object.freeze([
  {
    name: 'GeoNames India Gazetteer',
    license: 'CC-BY-4.0',
    url: 'https://www.geonames.org/',
  },
  {
    name: 'OpenStreetMap contributors',
    license: 'ODbL-1.0',
    url: 'https://www.openstreetmap.org/copyright',
  },
  {
    name: 'tz-lookup',
    license: 'CC0-1.0',
    url: 'https://github.com/darkskyapp/tz-lookup',
  },
]);

export const PLACE_TYPE_LABELS = Object.freeze({
  city: 'City',
  town: 'Town',
  village: 'Village',
  locality: 'Locality',
  taluka: 'Taluka',
  district: 'District',
});

export const COORD_QUALITY_LABELS = Object.freeze({
  settlement: 'Settlement coordinates',
  admin_center: 'Approx. admin centre',
  area_center: 'Approx. area centre',
});

// Display-friendly official names where GeoNames uses older Romanisation
const DISTRICT_DISPLAY_MAP = Object.freeze({
  Ahmadabad: 'Ahmedabad',
  Bangalore: 'Bengaluru',
  'Bangalore Urban': 'Bengaluru Urban',
  'Bangalore Rural': 'Bengaluru Rural',
  Belgaum: 'Belagavi',
  Bellary: 'Ballari',
  Bijapur: 'Vijayapura',
  Gulbarga: 'Kalaburagi',
  Mysore: 'Mysuru',
  Shimoga: 'Shivamogga',
  Tumkur: 'Tumakuru',
  Mangalore: 'Mangaluru',
  Calicut: 'Kozhikode',
  Cochin: 'Kochi',
  Trivandrum: 'Thiruvananthapuram',
  Trichur: 'Thrissur',
  Quilon: 'Kollam',
  Alleppey: 'Alappuzha',
  Palghat: 'Palakkad',
  Cannanore: 'Kannur',
  Bombay: 'Mumbai',
  Poona: 'Pune',
  Baroda: 'Vadodara',
  Broach: 'Bharuch',
  Cawnpore: 'Kanpur',
  Benares: 'Varanasi',
  Allahabad: 'Prayagraj',
  Gurgaon: 'Gurugram',
});

const STOP_WORDS = new Set(['district', 'dist', 'taluka', 'tehsil', 'tahsil', 'mandal', 'india']);

let cachedMeta = null;
let metaPromise = null;
const shardCache = new Map();
const shardPromises = new Map();
let customFetcher = null;

/**
 * Allows Node/Vitest tests to inject a local file loader instead of HTTP fetch.
 */
export function setLocationDataFetcher(fn) {
  customFetcher = typeof fn === 'function' ? fn : null;
  clearLocationCache();
}

export function clearLocationCache() {
  cachedMeta = null;
  metaPromise = null;
  shardCache.clear();
  shardPromises.clear();
}

function stripDiacritics(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function normalizeSearchText(str) {
  return stripDiacritics(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function tokenize(query) {
  const norm = normalizeSearchText(query);
  if (!norm) return [];
  const raw = norm.split(/\s+/).filter(Boolean);
  const filtered = raw.filter((t) => !STOP_WORDS.has(t));
  return filtered.length > 0 ? filtered : raw;
}

function displayDistrict(name) {
  if (!name) return '';
  return DISTRICT_DISPLAY_MAP[name] || name;
}

function prefixClean(str) {
  return stripDiacritics(str)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

async function fetchJson(relativeUrl) {
  if (customFetcher) {
    return customFetcher(relativeUrl);
  }
  if (typeof fetch !== 'function') {
    return null;
  }
  const res = await fetch(relativeUrl);
  if (!res.ok) return null;
  return res.json();
}

export async function loadIndiaLocationMeta() {
  if (cachedMeta) return cachedMeta;
  if (!metaPromise) {
    metaPromise = fetchJson('/data/locations/in/meta.json')
      .then((data) => {
        if (data && Array.isArray(data.states) && data.shardRules) {
          cachedMeta = data;
          return data;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        metaPromise = null;
      });
  }
  return metaPromise;
}

function resolveShardKey(meta, token) {
  const clean = prefixClean(token);
  if (!clean) return { key: null, needsMoreChars: 0 };
  const p1 = clean[0];
  const rule1 = meta.shardRules[p1];
  if (!rule1) return { key: null, needsMoreChars: 0 };
  if (rule1 === 1) return { key: p1, needsMoreChars: 0 };
  if (clean.length < 2) return { key: null, needsMoreChars: 2 - clean.length };
  const p2 = clean.slice(0, 2);
  if (meta.shardRules[p2] === 3) {
    if (clean.length < 3) return { key: null, needsMoreChars: 3 - clean.length };
    const p3 = clean.slice(0, 3);
    return meta.shards[p3] ? { key: p3, needsMoreChars: 0 } : { key: null, needsMoreChars: 0 };
  }
  return meta.shards[p2] ? { key: p2, needsMoreChars: 0 } : { key: null, needsMoreChars: 0 };
}

async function loadIndiaShard(meta, shardKey) {
  if (!shardKey) return [];
  if (shardCache.has(shardKey)) return shardCache.get(shardKey);
  if (!shardPromises.has(shardKey)) {
    const p = fetchJson(`/data/locations/in/p/${shardKey}.json`)
      .then((rows) => {
        const list = Array.isArray(rows) ? rows : [];
        shardCache.set(shardKey, list);
        return list;
      })
      .catch(() => [])
      .finally(() => {
        shardPromises.delete(shardKey);
      });
    shardPromises.set(shardKey, p);
  }
  return shardPromises.get(shardKey);
}

/**
 * Expands a compact tuple from `/data/locations/in/p/<key>.json` into a full location entry.
 */
function hydrateTuple(meta, tuple) {
  const [
    name,
    typeCode,
    lat,
    lon,
    stateIdx,
    districtIdx,
    talukaIdx,
    sourceCode,
    qualityCode,
    sourceId,
    altJoined = '',
    tzOverride = '',
  ] = tuple;
  const rawDistrict = districtIdx >= 0 ? meta.districts[districtIdx]?.[0] || '' : '';
  const rawDistrictAlt = districtIdx >= 0 ? meta.districts[districtIdx]?.[5] || '' : '';
  const district = displayDistrict(rawDistrict);
  const state = stateIdx >= 0 ? meta.states[stateIdx] || '' : '';
  const taluka = talukaIdx >= 0 ? meta.talukas[talukaIdx]?.[0] || '' : '';
  const placeType = meta.typeLabels[typeCode] || 'village';
  const source = meta.sourceLabels[sourceCode] || 'geonames';
  const coordQuality = meta.qualityLabels[qualityCode] || 'settlement';
  const tz = tzOverride || meta.defaultTz || 'Asia/Kolkata';

  const alts = altJoined ? altJoined.split('|').filter(Boolean) : [];
  const districtAlts = rawDistrictAlt ? rawDistrictAlt.split('|').filter(Boolean) : [];

  return {
    city: name,
    name,
    placeType,
    state,
    district,
    rawDistrict,
    taluka,
    country: 'India',
    lat,
    lon,
    tz,
    source,
    sourceId,
    coordQuality,
    alts,
    searchText: normalizeSearchText(
      [name, ...alts, taluka, district, rawDistrict, ...districtAlts, state, 'India'].join(' ')
    ),
  };
}

function hydrateCurated(entry) {
  return {
    ...entry,
    name: entry.city,
    placeType: entry.placeType || 'city',
    district: entry.district || '',
    taluka: entry.taluka || '',
    source: entry.source || 'curated',
    coordQuality: entry.coordQuality || 'settlement',
    alts: entry.alts || [],
    searchText: normalizeSearchText(
      [entry.city, entry.state, entry.district, entry.taluka, entry.country].join(' ')
    ),
  };
}

/**
 * Formats a hierarchical display label showing district/taluka/state disambiguation.
 * Examples:
 * - "Ranavav, Porbandar district, Gujarat"
 * - "Adityana, Ranavav taluka, Porbandar district, Gujarat"
 * - "Maninagar, Ahmedabad district, Gujarat"
 * - "Porbandar district, Gujarat"
 * - "Kochi, Kerala"
 */
export function formatLocationLabel(entry, { includeCountry = false } = {}) {
  if (!entry) return '';
  if (!entry.placeType && !entry.district && !entry.taluka) {
    const base = formatCityLabel(entry);
    return includeCountry && entry.country ? `${base}, ${entry.country}` : base;
  }

  const parts = [];
  const placeName = entry.city || entry.name || '';
  const type = entry.placeType || 'city';

  if (type === 'district') {
    parts.push(`${placeName} district`);
  } else if (type === 'taluka') {
    parts.push(`${placeName} taluka`);
    if (entry.district && normalizeSearchText(entry.district) !== normalizeSearchText(placeName)) {
      parts.push(`${entry.district} district`);
    }
  } else {
    parts.push(placeName);
    if (
      entry.taluka &&
      normalizeSearchText(entry.taluka) !== normalizeSearchText(placeName) &&
      normalizeSearchText(entry.taluka) !== normalizeSearchText(entry.district)
    ) {
      parts.push(`${entry.taluka} taluka`);
    }
    if (entry.district && normalizeSearchText(entry.district) !== normalizeSearchText(placeName)) {
      parts.push(`${entry.district} district`);
    } else if (entry.district && type === 'city') {
      parts.push(`${entry.district} district`);
    }
  }

  if (entry.state) {
    parts.push(entry.state);
  }
  if (includeCountry && entry.country) {
    parts.push(entry.country);
  }
  return parts.join(', ');
}

/**
 * Stable unique key for React lists and selection identity (safe across duplicate names).
 */
export function getLocationKey(entry) {
  if (!entry) return '';
  if (entry.source && entry.sourceId) {
    return `${entry.source}:${entry.sourceId}:${entry.placeType || 'place'}`;
  }
  return [
    entry.city || entry.name || '',
    entry.placeType || 'city',
    entry.taluka || '',
    entry.district || '',
    entry.state || '',
    entry.country || '',
    typeof entry.lat === 'number' ? entry.lat.toFixed(4) : '',
    typeof entry.lon === 'number' ? entry.lon.toFixed(4) : '',
  ].join('|');
}

function rankMatch(entry, queryNorm, tokens) {
  const nameNorm = normalizeSearchText(entry.city || entry.name);
  const altsNorm = (entry.alts || []).map(normalizeSearchText);
  const distNorm = normalizeSearchText(entry.district);
  const talNorm = normalizeSearchText(entry.taluka);

  let score = 0;

  if (nameNorm === queryNorm) score += 1000;
  else if (altsNorm.includes(queryNorm)) score += 920;
  else if (nameNorm.startsWith(queryNorm)) score += 700;
  else if (tokens.length > 0 && nameNorm === tokens[0]) score += 650;
  else if (tokens.length > 0 && nameNorm.startsWith(tokens[0])) score += 500;
  else if (altsNorm.some((a) => a.startsWith(tokens[0] || queryNorm))) score += 450;
  else if (nameNorm.includes(tokens[0] || queryNorm)) score += 300;
  else if (distNorm === queryNorm || talNorm === queryNorm) score += 260;

  // Prefer settlements over admin centres; prefer cities/towns/localities slightly on ties
  const typeBoost = {
    city: 80,
    town: 60,
    locality: 45,
    village: 35,
    district: 30,
    taluka: 25,
  };
  score += typeBoost[entry.placeType] || 0;

  if (entry.source === 'curated') score += 20;
  if (entry.coordQuality === 'settlement') score += 10;

  return score;
}

function dedupKey(entry) {
  const latBucket = typeof entry.lat === 'number' ? entry.lat.toFixed(2) : '';
  const lonBucket = typeof entry.lon === 'number' ? entry.lon.toFixed(2) : '';
  return `${normalizeSearchText(entry.city)}|${entry.placeType}|${normalizeSearchText(entry.state)}|${latBucket}|${lonBucket}`;
}

/**
 * Synchronous curated search (fast initial results before async shard load finishes).
 */
export function searchCuratedLocations({ country = '', query = '', limit = 20 } = {}) {
  const normCountry = country.trim().toLowerCase();
  const tokens = tokenize(query);
  const queryNorm = normalizeSearchText(query);

  const hits = [];
  for (const raw of WORLD_CITIES) {
    if (normCountry && raw.country.toLowerCase() !== normCountry) continue;
    const entry = hydrateCurated(raw);
    if (tokens.length > 0 && !tokens.every((t) => entry.searchText.includes(t))) continue;
    hits.push(entry);
  }
  hits.sort((a, b) => rankMatch(b, queryNorm, tokens) - rankMatch(a, queryNorm, tokens));
  return hits.slice(0, limit);
}

/**
 * Full async search across curated global cities + sharded offline GeoNames/OSM India index.
 */
export async function searchLocations({
  country = 'India',
  query = '',
  typeFilter = 'all',
  limit = 25,
} = {}) {
  const normCountry = String(country || '').trim().toLowerCase();
  const tokens = tokenize(query);
  const queryNorm = normalizeSearchText(query);

  const curatedHits = searchCuratedLocations({ country, query, limit: limit * 2 }).filter((e) =>
    typeFilter === 'all' ? true : e.placeType === typeFilter
  );

  // Only load the Indian extended index for India (or unfiltered global search)
  const shouldSearchIndia = !normCountry || normCountry === 'india';
  if (!shouldSearchIndia || tokens.length === 0) {
    return {
      results: curatedHits.slice(0, limit),
      sourceLoaded: false,
      needsMoreChars: 0,
      hasAdminMatch: false,
      totalMatches: curatedHits.length,
    };
  }

  const meta = await loadIndiaLocationMeta();
  if (!meta) {
    return {
      results: curatedHits.slice(0, limit),
      sourceLoaded: false,
      needsMoreChars: 0,
      hasAdminMatch: false,
      totalMatches: curatedHits.length,
    };
  }

  // Pick shards for tokens: prefer the most specific token (avoid loading huge shards for "gujarat"/"india")
  const shardKeys = new Set();
  let needsMoreChars = 0;

  const stateNamesNorm = new Set(meta.states.map(normalizeSearchText));
  const candidateTokens = tokens.filter((t) => !stateNamesNorm.has(t));
  const tokensForShards = candidateTokens.length > 0 ? candidateTokens : tokens;

  // Load up to 2 distinct token shards (handles e.g. "Ranavav Porbandar" or "Maninagar Ahmedabad")
  const sortedTokens = [...tokensForShards].sort((a, b) => b.length - a.length);
  for (const tok of sortedTokens.slice(0, 2)) {
    const resolved = resolveShardKey(meta, tok);
    if (resolved.key) {
      shardKeys.add(resolved.key);
    } else if (resolved.needsMoreChars > needsMoreChars) {
      needsMoreChars = resolved.needsMoreChars;
    }
  }

  const shardRows = (
    await Promise.all(Array.from(shardKeys).map((k) => loadIndiaShard(meta, k)))
  ).flat();

  // Deduplicate tuple references across multi-token shard loads & against curated cities
  const seenTuples = new Set();
  const seenOutput = new Set();
  const combined = [];

  for (const c of curatedHits) {
    seenOutput.add(dedupKey(c));
    combined.push({ entry: c, score: rankMatch(c, queryNorm, tokens) });
  }

  for (const tuple of shardRows) {
    const tid = `${tuple[7]}:${tuple[9]}:${tuple[1]}`;
    if (seenTuples.has(tid)) continue;
    seenTuples.add(tid);

    // Quick pre-filter before full hydration
    const placeType = meta.typeLabels[tuple[1]] || 'village';
    if (typeFilter !== 'all' && placeType !== typeFilter) continue;

    const entry = hydrateTuple(meta, tuple);
    if (!tokens.every((t) => entry.searchText.includes(t))) continue;

    const dk = dedupKey(entry);
    if (seenOutput.has(dk)) {
      // If curated city matched the exact same spot, enrich it with district/taluka/alts if missing
      const existing = combined.find((item) => dedupKey(item.entry) === dk);
      if (existing && existing.entry.source === 'curated') {
        if (!existing.entry.district && entry.district) existing.entry.district = entry.district;
        if (!existing.entry.taluka && entry.taluka) existing.entry.taluka = entry.taluka;
        if (!existing.entry.alts?.length && entry.alts?.length) existing.entry.alts = entry.alts;
        existing.entry.sourceId = existing.entry.sourceId || entry.sourceId;
      }
      continue;
    }

    seenOutput.add(dk);
    combined.push({ entry, score: rankMatch(entry, queryNorm, tokens) });
  }

  combined.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.entry.city.localeCompare(b.entry.city);
  });

  const sliced = combined.slice(0, limit).map((item) => item.entry);
  const hasAdminMatch = sliced.some(
    (e) => e.placeType === 'district' || e.placeType === 'taluka'
  );

  return {
    results: sliced,
    sourceLoaded: true,
    needsMoreChars,
    hasAdminMatch,
    totalMatches: combined.length,
  };
}
