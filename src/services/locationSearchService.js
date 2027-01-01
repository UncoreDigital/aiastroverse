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
import { WORLD_CITIES, findCityEntry, formatCityLabel } from '../data/worldCities.js';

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

const STOP_WORDS = new Set([
  'district',
  'dist',
  'dt',
  'taluka',
  'tehsil',
  'tahsil',
  'mandal',
  'india',
  'city',
  'town',
  'village',
  'state',
]);

// Common Indian state/UT postal abbreviations expanded only when paired with a place name
const STATE_ABBR_MAP = Object.freeze({
  an: 'andaman',
  ap: 'andhra pradesh',
  ar: 'arunachal pradesh',
  as: 'assam',
  br: 'bihar',
  cg: 'chhattisgarh',
  ct: 'chhattisgarh',
  ch: 'chandigarh',
  dl: 'delhi',
  ga: 'goa',
  gj: 'gujarat',
  hr: 'haryana',
  hp: 'himachal pradesh',
  jk: 'jammu and kashmir',
  jh: 'jharkhand',
  ka: 'karnataka',
  kl: 'kerala',
  la: 'ladakh',
  ld: 'lakshadweep',
  mp: 'madhya pradesh',
  mh: 'maharashtra',
  mn: 'manipur',
  ml: 'meghalaya',
  mz: 'mizoram',
  nl: 'nagaland',
  od: 'odisha',
  or: 'odisha',
  py: 'puducherry',
  pb: 'punjab',
  rj: 'rajasthan',
  sk: 'sikkim',
  tn: 'tamil nadu',
  ts: 'telangana',
  tg: 'telangana',
  tr: 'tripura',
  up: 'uttar pradesh',
  uk: 'uttarakhand',
  ua: 'uttarakhand',
  wb: 'west bengal',
});

// Standard former/common alternate names for existing WORLD_CITIES entries
const CURATED_ALT_NAMES = Object.freeze({
  'Mumbai|Maharashtra|India': ['Bombay', 'Bambai'],
  'Kolkata|West Bengal|India': ['Calcutta'],
  'Chennai|Tamil Nadu|India': ['Madras'],
  'Bengaluru|Karnataka|India': ['Bangalore'],
  'Pune|Maharashtra|India': ['Poona'],
  'Vadodara|Gujarat|India': ['Baroda'],
  'Bharuch|Gujarat|India': ['Broach'],
  'Kochi|Kerala|India': ['Cochin'],
  'Thiruvananthapuram|Kerala|India': ['Trivandrum'],
  'Kozhikode|Kerala|India': ['Calicut'],
  'Thrissur|Kerala|India': ['Trichur'],
  'Kollam|Kerala|India': ['Quilon'],
  'Alappuzha|Kerala|India': ['Alleppey'],
  'Palakkad|Kerala|India': ['Palghat'],
  'Kannur|Kerala|India': ['Cannanore'],
  'Varanasi|Uttar Pradesh|India': ['Banaras', 'Benares', 'Kashi'],
  'Prayagraj|Uttar Pradesh|India': ['Allahabad'],
  'Kanpur|Uttar Pradesh|India': ['Cawnpore'],
  'Gurugram|Haryana|India': ['Gurgaon'],
  'Mysuru|Karnataka|India': ['Mysore'],
  'Mangaluru|Karnataka|India': ['Mangalore'],
  'Belagavi|Karnataka|India': ['Belgaum'],
  'Ballari|Karnataka|India': ['Bellary'],
  'Vijayapura|Karnataka|India': ['Bijapur'],
  'Kalaburagi|Karnataka|India': ['Gulbarga'],
  'Shivamogga|Karnataka|India': ['Shimoga'],
  'Tumakuru|Karnataka|India': ['Tumkur'],
  'Visakhapatnam|Andhra Pradesh|India': ['Vizag', 'Waltair'],
  'Delhi|Delhi|India': ['New Delhi', 'Dilli'],
  'New Delhi|Delhi|India': ['Delhi', 'Dilli'],
  'Ahmedabad|Gujarat|India': ['Ahmadabad', 'Amdavad'],
  'Darjeeling|West Bengal|India': ['Darjiling'],
  'Chhatrapati Sambhajinagar|Maharashtra|India': ['Aurangabad'],
  'Aurangabad|Maharashtra|India': ['Chhatrapati Sambhajinagar'],
  'New York|New York|United States': ['NYC', 'New York City'],
});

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
  const base = filtered.length > 0 ? filtered : raw;

  // Expand Indian state abbreviations (e.g. "Porbandar GJ") only when paired with another token
  if (base.length >= 2) {
    const expanded = [];
    for (const tok of base) {
      if (STATE_ABBR_MAP[tok] && base.some((other) => other !== tok)) {
        for (const part of STATE_ABBR_MAP[tok].split(' ')) {
          expanded.push(part);
        }
      } else {
        expanded.push(tok);
      }
    }
    return expanded;
  }
  return base;
}

/**
 * Bounded Damerau-Levenshtein distance for fast typo/spelling tolerance.
 * Returns `maxDist + 1` as soon as the minimum possible edit distance exceeds `maxDist`.
 */
function boundedDamerauDistance(a, b, maxDist) {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  let prev2 = null;
  let prev = new Array(n + 1);
  for (let j = 0; j <= n; j += 1) prev[j] = j;

  for (let i = 1; i <= m; i += 1) {
    const curr = new Array(n + 1);
    curr[0] = i;
    let rowMin = i;
    const ai = a.charCodeAt(i - 1);

    for (let j = 1; j <= n; j += 1) {
      const bj = b.charCodeAt(j - 1);
      const cost = ai === bj ? 0 : 1;
      let val = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
      if (
        prev2 &&
        i > 1 &&
        j > 1 &&
        ai === b.charCodeAt(j - 2) &&
        a.charCodeAt(i - 2) === bj
      ) {
        val = Math.min(val, prev2[j - 2] + 1);
      }
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }

    if (rowMin > maxDist) return maxDist + 1;
    prev2 = prev;
    prev = curr;
  }

  return prev[n];
}

function getFuzzyMaxDist(len) {
  if (len >= 6) return 2;
  if (len >= 4) return 1;
  return 0;
}

function getFuzzyNameDistance(targetToken, nameNorm, altsNorm) {
  const maxDist = getFuzzyMaxDist(targetToken.length);
  if (maxDist === 0) return null;

  let best = null;
  const check = (candidate) => {
    if (!candidate) return;
    // Compare against the full candidate or its first word for multi-word names
    const candidates = candidate.includes(' ')
      ? [candidate, candidate.split(' ')[0]]
      : [candidate];
    for (const c of candidates) {
      if (Math.abs(c.length - targetToken.length) > maxDist) continue;
      // Fast guard: skip wildly unrelated strings sharing neither first nor second char
      if (
        c[0] !== targetToken[0] &&
        c[1] !== targetToken[1] &&
        c[0] !== targetToken[1]
      ) {
        continue;
      }
      const d = boundedDamerauDistance(targetToken, c, maxDist);
      if (d <= maxDist && (best === null || d < best)) {
        best = d;
      }
    }
  };

  check(nameNorm);
  if (best !== 1) {
    for (const alt of altsNorm) {
      check(alt);
      if (best === 1) break;
    }
  }
  return best;
}

function matchesTokenFuzzyOrExact(token, entry) {
  if (entry.searchText.includes(token)) return true;
  const maxDist = getFuzzyMaxDist(token.length);
  if (maxDist === 0) return false;
  const words = entry.searchText.split(' ');
  for (const w of words) {
    if (Math.abs(w.length - token.length) > maxDist) continue;
    if (w[0] !== token[0] && w[1] !== token[1]) continue;
    if (boundedDamerauDistance(token, w, maxDist) <= maxDist) return true;
  }
  return false;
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
  if (!res.ok) {
    throw new Error(`Failed to fetch ${relativeUrl} (${res.status})`);
  }
  const ct = res.headers?.get?.('content-type') || '';
  if (ct && !ct.includes('json') && !ct.includes('octet-stream')) {
    throw new Error(`Unexpected content-type for ${relativeUrl}: ${ct}`);
  }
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
  if (!shardKey) return { rows: [], failed: false };
  if (shardCache.has(shardKey)) return { rows: shardCache.get(shardKey), failed: false };
  if (!shardPromises.has(shardKey)) {
    const p = fetchJson(`/data/locations/in/p/${shardKey}.json`)
      .then((rows) => {
        const list = Array.isArray(rows) ? rows : [];
        shardCache.set(shardKey, list);
        return { rows: list, failed: false };
      })
      .catch(() => ({ rows: [], failed: true }))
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
  const extraAlts =
    CURATED_ALT_NAMES[`${entry.city}|${entry.state || ''}|${entry.country}`] || [];
  const mergedAlts = Array.from(new Set([...(entry.alts || []), ...extraAlts]));
  return {
    ...entry,
    name: entry.city,
    placeType: entry.placeType || 'city',
    district: entry.district || '',
    taluka: entry.taluka || '',
    source: entry.source || 'curated',
    coordQuality: entry.coordQuality || 'settlement',
    alts: mergedAlts,
    searchText: normalizeSearchText(
      [entry.city, ...mergedAlts, entry.state, entry.district, entry.taluka, entry.country].join(
        ' '
      )
    ),
  };
}

/**
 * Reconstructs a valid location object from a saved birth profile so non-curated
 * gazetteer places (cities, towns, villages) preserve coordinates and metadata
 * across page reloads and profile edits.
 */
export function savedProfileToLocation(profile) {
  if (!profile || profile.customCoords) return null;
  const lat = Number(profile.lat);
  const lon = Number(profile.lon);
  if (!profile.city || !profile.country || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    return null;
  }
  const curated = findCityEntry(profile.city, profile.country, profile.state);
  if (curated) {
    return {
      ...curated,
      state: profile.state || curated.state || '',
      district: profile.district || curated.district || '',
      taluka: profile.taluka || curated.taluka || '',
      coordQuality: profile.coordQuality || curated.coordQuality || 'settlement',
    };
  }
  return {
    city: profile.city,
    name: profile.city,
    placeType: profile.placeType || (profile.taluka ? 'village' : 'city'),
    state: profile.state || '',
    district: profile.district || '',
    taluka: profile.taluka || '',
    country: profile.country,
    lat,
    lon,
    tz: profile.timeZone || 'Asia/Kolkata',
    coordQuality: profile.coordQuality || '',
    source: 'saved',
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

function rankMatch(entry, queryNorm, tokens, fuzzyDist = null) {
  const nameNorm = normalizeSearchText(entry.city || entry.name);
  const altsNorm = (entry.alts || []).map(normalizeSearchText);
  const distNorm = normalizeSearchText(entry.district);
  const talNorm = normalizeSearchText(entry.taluka);
  const primaryTok = tokens[0] || queryNorm;

  let score = 0;

  if (fuzzyDist !== null) {
    score += fuzzyDist === 1 ? 265 : 140;
  } else if (nameNorm === queryNorm) {
    score += 1000;
  } else if (altsNorm.includes(queryNorm)) {
    // Official/former alias exact match (e.g. "Morbi" -> Morvi city, "Baroda" -> Vadodara)
    score += 970;
  } else if (nameNorm === primaryTok) {
    score += 930;
  } else if (altsNorm.includes(primaryTok)) {
    score += 900;
  } else if (nameNorm.startsWith(queryNorm)) {
    score += 720;
  } else if (altsNorm.some((a) => a.startsWith(queryNorm))) {
    score += 680;
  } else if (primaryTok && nameNorm.startsWith(primaryTok)) {
    score += 520;
  } else if (primaryTok && altsNorm.some((a) => a.startsWith(primaryTok))) {
    score += 470;
  } else if (primaryTok && nameNorm.includes(primaryTok)) {
    score += 320;
  } else if (distNorm === queryNorm || talNorm === queryNorm) {
    score += 260;
  }

  // Prefer settlements over admin centres; prioritise cities/towns over tiny villages with the same alias
  const typeBoost = {
    city: 140,
    town: 90,
    locality: 55,
    village: 35,
    district: 30,
    taluka: 25,
  };
  score += typeBoost[entry.placeType] || 0;

  if (entry.source === 'curated') score += 25;
  if (entry.coordQuality === 'settlement') score += 10;

  return score;
}

function dedupKey(entry) {
  const latBucket = typeof entry.lat === 'number' ? entry.lat.toFixed(2) : '';
  const lonBucket = typeof entry.lon === 'number' ? entry.lon.toFixed(2) : '';
  return `${normalizeSearchText(entry.city)}|${entry.placeType}|${normalizeSearchText(entry.state)}|${latBucket}|${lonBucket}`;
}

function getEffectiveQueryTokens(query) {
  const trimmed = String(query || '').trim();
  const queryNorm = normalizeSearchText(trimmed);
  const nonLatinQuery = trimmed.length > 0 && queryNorm.length === 0;
  const tokens = nonLatinQuery ? [] : tokenize(trimmed);
  return { trimmed, queryNorm, tokens, nonLatinQuery };
}

/**
 * Synchronous curated search (fast initial results before async shard load finishes).
 */
export function searchCuratedLocations({ country = '', query = '', limit = 20 } = {}) {
  const normCountry = String(country || '').trim().toLowerCase();
  const { queryNorm, tokens, nonLatinQuery } = getEffectiveQueryTokens(query);

  if (nonLatinQuery) return [];

  const exactHits = [];
  const candidates = [];
  for (const raw of WORLD_CITIES) {
    if (normCountry && raw.country.toLowerCase() !== normCountry) continue;
    const entry = hydrateCurated(raw);
    candidates.push(entry);
    if (tokens.length === 0 || tokens.every((t) => entry.searchText.includes(t))) {
      exactHits.push({ entry, score: rankMatch(entry, queryNorm, tokens) });
    }
  }

  let hits = exactHits;
  if (hits.length === 0 && tokens.length > 0) {
    const primaryTok = tokens[0];
    const fuzzyHits = [];
    for (const entry of candidates) {
      const nameNorm = normalizeSearchText(entry.city);
      const altsNorm = (entry.alts || []).map(normalizeSearchText);
      const dist = getFuzzyNameDistance(primaryTok, nameNorm, altsNorm);
      if (dist === null) continue;
      if (tokens.slice(1).every((t) => matchesTokenFuzzyOrExact(t, entry))) {
        fuzzyHits.push({ entry, score: rankMatch(entry, queryNorm, tokens, dist) });
      }
    }
    hits = fuzzyHits;
  }

  hits.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.entry.city.localeCompare(b.entry.city);
  });
  return hits.slice(0, limit).map((h) => h.entry);
}

/**
 * Full async search across curated global cities + sharded offline GeoNames/OSM India index.
 */
export async function searchLocations({
  country = 'India',
  query = '',
  typeFilter = 'all',
  limit = 25,
  offset = 0,
} = {}) {
  const normCountry = String(country || '').trim().toLowerCase();
  const { queryNorm, tokens, nonLatinQuery } = getEffectiveQueryTokens(query);
  const safeOffset = Math.max(0, Number(offset) || 0);
  const safeLimit = Math.max(1, Number(limit) || 25);

  if (nonLatinQuery) {
    return {
      results: [],
      sourceLoaded: false,
      needsMoreChars: 0,
      hasAdminMatch: false,
      totalMatches: 0,
      hasMore: false,
      loadError: false,
      nonLatinQuery: true,
    };
  }

  const curatedPool = searchCuratedLocations({
    country,
    query,
    limit: Math.max(100, (safeOffset + safeLimit) * 2),
  }).filter((e) => (typeFilter === 'all' ? true : e.placeType === typeFilter));

  // Only load the Indian extended index for India (or unfiltered global search)
  const shouldSearchIndia = !normCountry || normCountry === 'india';
  if (!shouldSearchIndia || tokens.length === 0) {
    const sliced = curatedPool.slice(safeOffset, safeOffset + safeLimit);
    return {
      results: sliced,
      sourceLoaded: false,
      needsMoreChars: 0,
      hasAdminMatch: false,
      totalMatches: curatedPool.length,
      hasMore: curatedPool.length > safeOffset + sliced.length,
      loadError: false,
      nonLatinQuery: false,
    };
  }

  const meta = await loadIndiaLocationMeta();
  if (!meta) {
    const sliced = curatedPool.slice(safeOffset, safeOffset + safeLimit);
    return {
      results: sliced,
      sourceLoaded: false,
      needsMoreChars: 0,
      hasAdminMatch: false,
      totalMatches: curatedPool.length,
      hasMore: curatedPool.length > safeOffset + sliced.length,
      loadError: true,
      nonLatinQuery: false,
    };
  }

  // Pick shards for tokens: prefer the most specific token (avoid loading huge shards for "gujarat"/"india")
  const shardKeys = new Set();
  let needsMoreChars = 0;

  const stateWordTokens = new Set();
  for (const st of meta.states) {
    for (const w of normalizeSearchText(st).split(' ')) {
      if (w) stateWordTokens.add(w);
    }
  }
  const candidateTokens = tokens.filter((t) => !stateWordTokens.has(t));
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

  const shardResults = await Promise.all(
    Array.from(shardKeys).map((k) => loadIndiaShard(meta, k))
  );
  const shardLoadFailed = shardResults.some((sr) => sr.failed);
  const shardRows = shardResults.flatMap((sr) => sr.rows);

  // O(1) deduplication map across curated + multi-token shard loads
  const seenTuples = new Set();
  const outputMap = new Map();
  const combined = [];

  for (const c of curatedPool) {
    const dk = dedupKey(c);
    const isExact = tokens.length === 0 || tokens.every((t) => c.searchText.includes(t));
    let itemScore;
    if (isExact) {
      itemScore = rankMatch(c, queryNorm, tokens);
    } else {
      const nameNorm = normalizeSearchText(c.city);
      const altsNorm = (c.alts || []).map(normalizeSearchText);
      const dist = getFuzzyNameDistance(tokens[0] || queryNorm, nameNorm, altsNorm);
      itemScore = rankMatch(c, queryNorm, tokens, dist ?? 2);
    }
    const item = { entry: c, score: itemScore };
    outputMap.set(dk, item);
    combined.push(item);
  }

  const addOrEnrich = (entry, score) => {
    const dk = dedupKey(entry);
    const existing = outputMap.get(dk);
    if (existing) {
      if (existing.entry.source === 'curated') {
        if (!existing.entry.district && entry.district) existing.entry.district = entry.district;
        if (!existing.entry.taluka && entry.taluka) existing.entry.taluka = entry.taluka;
        if (entry.alts?.length) {
          existing.entry.alts = Array.from(new Set([...(existing.entry.alts || []), ...entry.alts]));
        }
        existing.entry.sourceId = existing.entry.sourceId || entry.sourceId;
      }
      if (score > existing.score) {
        existing.score = score;
      }
      return;
    }
    const item = { entry, score };
    outputMap.set(dk, item);
    combined.push(item);
  };

  for (const tuple of shardRows) {
    const tid = `${tuple[7]}:${tuple[9]}:${tuple[1]}`;
    if (seenTuples.has(tid)) continue;
    seenTuples.add(tid);

    const placeType = meta.typeLabels[tuple[1]] || 'village';
    if (typeFilter !== 'all' && placeType !== typeFilter) continue;

    const entry = hydrateTuple(meta, tuple);
    if (!tokens.every((t) => entry.searchText.includes(t))) continue;

    addOrEnrich(entry, rankMatch(entry, queryNorm, tokens));
  }

  // Approximate/fuzzy pass over the already-loaded shard (zero extra network requests)
  // Runs when exact search returned no results OR no city/town/locality exact match was found
  const primaryTok = tokensForShards[0] || tokens[0];
  const hasStrongSettlementExact = combined.some(
    (item) =>
      (item.entry.placeType === 'city' || item.entry.placeType === 'town') &&
      item.score >= 950
  );
  if (
    primaryTok &&
    primaryTok.length >= 4 &&
    (combined.length === 0 || !hasStrongSettlementExact)
  ) {
    const secondaryTokens = tokens.filter((t) => t !== primaryTok);
    const seenFuzzy = new Set();
    for (const tuple of shardRows) {
      const tid = `${tuple[7]}:${tuple[9]}:${tuple[1]}`;
      if (seenFuzzy.has(tid)) continue;
      seenFuzzy.add(tid);

      const placeType = meta.typeLabels[tuple[1]] || 'village';
      if (typeFilter !== 'all' && placeType !== typeFilter) continue;

      const nameNorm = normalizeSearchText(tuple[0]);
      const altsNorm = tuple[10] ? tuple[10].split('|').map(normalizeSearchText) : [];
      const dist = getFuzzyNameDistance(primaryTok, nameNorm, altsNorm);
      if (dist === null) continue;

      const entry = hydrateTuple(meta, tuple);
      if (outputMap.has(dedupKey(entry))) continue;
      if (!secondaryTokens.every((t) => matchesTokenFuzzyOrExact(t, entry))) continue;

      addOrEnrich(entry, rankMatch(entry, queryNorm, tokens, dist));
    }
  }

  combined.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.entry.city.localeCompare(b.entry.city);
  });

  const sliced = combined.slice(safeOffset, safeOffset + safeLimit).map((item) => item.entry);
  const hasAdminMatch = sliced.some(
    (e) => e.placeType === 'district' || e.placeType === 'taluka'
  );

  return {
    results: sliced,
    sourceLoaded: !shardLoadFailed || shardRows.length > 0,
    needsMoreChars,
    hasAdminMatch,
    totalMatches: combined.length,
    hasMore: combined.length > safeOffset + sliced.length,
    loadError: shardLoadFailed && shardRows.length === 0,
    nonLatinQuery: false,
  };
}
