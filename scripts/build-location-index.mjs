/**
 * Offline build script for The Cosmic Daily's expanded Indian birth-location database.
 *
 * Sources (free, open-licensed, zero runtime API calls):
 * 1. GeoNames India Gazetteer (`IN.zip`, `admin1CodesASCII.txt`, `admin2Codes.txt`)
 *    License: Creative Commons Attribution 4.0 International (CC-BY-4.0)
 *    URL: https://download.geonames.org/export/dump/
 * 2. OpenStreetMap supplementary Gujarat localities & Porbandar district villages
 *    License: Open Database License 1.0 (ODbL-1.0)
 *    URL: https://www.openstreetmap.org/copyright
 *
 * Usage:
 *   node scripts/build-location-index.mjs --geonames <dir> [--osm-exact <file>] [--osm-guj <file>]
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const args = process.argv.slice(2);
function getArg(flag, fallback = '') {
  const idx = args.indexOf(flag);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
}

const geoDir = getArg('--geonames');
const osmExactPath = getArg('--osm-exact');
const osmGujPath = getArg('--osm-guj');
const outDir = path.resolve(getArg('--out', 'public/data/locations/in'));

if (!geoDir || !fs.existsSync(path.join(geoDir, 'IN.txt'))) {
  console.error('Missing --geonames <dir> containing IN.txt, admin1CodesASCII.txt, admin2Codes.txt');
  process.exit(1);
}

// Type codes
const TYPE = {
  city: 0,
  town: 1,
  village: 2,
  locality: 3,
  taluka: 4,
  district: 5,
};

// Source codes
const SOURCE = {
  geonames: 0,
  osm: 1,
};

// Coordinate quality codes
const QUALITY = {
  settlement: 0, // source-backed settlement / locality point
  admin_center: 1, // approximate district / taluka centre (never assigned to a village)
  area_center: 2, // OSM polygon centroid
};

const KEEP_P_CODES = new Set([
  'PPLC',
  'PPLA',
  'PPLA2',
  'PPLA3',
  'PPLA4',
  'PPLA5',
  'PPL',
  'PPLX',
  'PPLL',
  'PPLF',
  'PPLS',
  'PPLR',
]);

// Known OSM non-settlement POIs / apartment blocks to exclude from birth-location picker
const OSM_EXCLUDE_PATTERNS = [
  /\bashram\b/i,
  /\bkenal\b/i,
  /\bdada\b/i,
  /\bgate\b/i,
  /\bapartments?\b/i,
  /\bbungalows?\b/i,
  /\bvillas?\b/i,
  /\brefuzee\b/i,
  /\bhistoric city of\b/i,
  /\bd-cabin\b/i,
  /\bambavadi\s*\/\s*kubernagar\b/i,
  /\bmehmdabad\s*-\s*khokhra\b/i,
  /\bramol\s*-jantanagar\b/i,
  /\bjantanagar\s*-ramol\b/i,
];

// Reliable common transliteration aliases for major Indian districts
const DISTRICT_ALIASES = {
  Ahmadabad: ['Ahmedabad'],
  Bangalore: ['Bengaluru'],
  'Bangalore Urban': ['Bengaluru Urban', 'Bengaluru'],
  'Bangalore Rural': ['Bengaluru Rural'],
  Belgaum: ['Belagavi'],
  Bellary: ['Ballari'],
  Bijapur: ['Vijayapura'],
  Gulbarga: ['Kalaburagi'],
  Mysore: ['Mysuru'],
  Shimoga: ['Shivamogga'],
  Tumkur: ['Tumakuru'],
  Mangalore: ['Mangaluru'],
  Calicut: ['Kozhikode'],
  Cochin: ['Kochi'],
  Trivandrum: ['Thiruvananthapuram'],
  Trichur: ['Thrissur'],
  Quilon: ['Kollam'],
  Alleppey: ['Alappuzha'],
  Palghat: ['Palakkad'],
  Cannanore: ['Kannur'],
  Bombay: ['Mumbai'],
  Poona: ['Pune'],
  Baroda: ['Vadodara'],
  Broach: ['Bharuch'],
  Cawnpore: ['Kanpur'],
  Benares: ['Varanasi'],
  Allahabad: ['Prayagraj'],
  Gurgaon: ['Gurugram'],
  Pondicherry: ['Puducherry'],
  Orissa: ['Odisha'],
  Kutch: ['Kachchh'],
  BanasKantha: ['Banaskantha'],
  'Sabar Kantha': ['Sabarkantha'],
  'Panch Mahals': ['Panchmahal'],
  'The Dangs': ['Dang'],
};

function stripDiacritics(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function normKey(str) {
  return stripDiacritics(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function prefixKey(str, len = 2) {
  const clean = stripDiacritics(str)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  if (!clean) return '_';
  if (clean.length < len) return clean;
  return clean.slice(0, len);
}

function titleCaseIfLower(str) {
  const s = str.trim();
  if (!s) return s;
  if (s === s.toLowerCase()) {
    return s.replace(/\b[a-z]/g, (c) => c.toUpperCase());
  }
  return s;
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function cleanAltNames(primaryName, rawAltCsv, maxCount = 5) {
  const primaryNorm = normKey(primaryName);
  const seen = new Set([primaryNorm]);
  const out = [];
  const parts = String(rawAltCsv || '').split(',');
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed || trimmed.length > 28) continue;
    // Keep clean Latin/ASCII aliases for search & transliteration
    if (!/^[A-Za-z0-9\s.'()-]+$/.test(trimmed)) continue;
    const nk = normKey(trimmed);
    if (!nk || nk.length < 2 || seen.has(nk)) continue;
    // Skip airport-like 3-letter IATA codes or spaced pinyin transliterations
    if (/^[A-Z]{3}$/.test(trimmed)) continue;
    if (/^[a-z]{1,4}(\s+[a-z]{1,4}){3,}$/.test(trimmed)) continue;
    seen.add(nk);
    out.push(trimmed);
    if (out.length >= maxCount) break;
  }
  return out;
}

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function inferGeoNamesType(fcode, pop) {
  if (fcode === 'ADM2') return TYPE.district;
  if (fcode === 'ADM3') return TYPE.taluka;
  if (fcode === 'PPLX') return TYPE.locality;
  if (fcode === 'PPLC' || fcode === 'PPLA' || fcode === 'PPLA2') return TYPE.city;
  if (pop >= 100000) return TYPE.city;
  if (fcode === 'PPLA3' || fcode === 'PPLA4' || fcode === 'PPLA5' || pop >= 10000) {
    return TYPE.town;
  }
  if (fcode === 'PPLL') return TYPE.locality;
  return TYPE.village;
}

// ---------------------------------------------------------------------------
// 1. Load Admin 1 (States) & Admin 2 (Districts) lookup tables
// ---------------------------------------------------------------------------
const stateCodeToName = new Map();
for (const line of fs.readFileSync(path.join(geoDir, 'admin1CodesASCII.txt'), 'utf8').split('\n')) {
  if (!line) continue;
  const p = line.split('\t');
  if (p[0].startsWith('IN.')) {
    stateCodeToName.set(p[0].slice(3), (p[1] || '').trim());
  }
}

const distCodeToAscii = new Map();
for (const line of fs.readFileSync(path.join(geoDir, 'admin2Codes.txt'), 'utf8').split('\n')) {
  if (!line) continue;
  const p = line.split('\t');
  if (p[0].startsWith('IN.')) {
    const code = p[0].slice(3);
    const ascii = stripDiacritics((p[2] || p[1] || '').trim());
    distCodeToAscii.set(code, ascii);
  }
}

const states = [];
const stateIdxMap = new Map();
function getStateIdx(name) {
  const clean = (name || '').trim();
  if (!clean) return -1;
  if (!stateIdxMap.has(clean)) {
    stateIdxMap.set(clean, states.length);
    states.push(clean);
  }
  return stateIdxMap.get(clean);
}

// Pre-pass IN.txt to collect ADM2 & ADM3 metadata
const inLines = fs.readFileSync(path.join(geoDir, 'IN.txt'), 'utf8').split('\n');

const districts = []; // [name, stateIdx, lat, lon, geonameId, altJoined]
const distCodeToIdx = new Map();
const distNameStateToIdx = new Map();

const talukas = []; // [name, districtIdx, lat, lon, geonameId, altJoined]
const talukaCodeToIdx = new Map();

for (const line of inLines) {
  if (!line) continue;
  const p = line.split('\t');
  if (p[6] !== 'A' || p[7] !== 'ADM2') continue;
  const code1 = p[10];
  const code2 = p[11];
  const stName = stateCodeToName.get(code1) || '';
  const stIdx = getStateIdx(stName);
  const rawName = stripDiacritics((p[2] || p[1] || '').trim()).replace(/\s+district$/i, '');
  const lat = round4(Number(p[4]));
  const lon = round4(Number(p[5]));
  if (!rawName || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
  const extraAlt = DISTRICT_ALIASES[rawName] || [];
  const alts = cleanAltNames(rawName, [p[3], ...extraAlt].join(','), 5);
  const idx = districts.length;
  districts.push([rawName, stIdx, lat, lon, Number(p[0]), alts.join('|')]);
  const fullCode = `${code1}.${code2}`;
  distCodeToIdx.set(fullCode, idx);
  distNameStateToIdx.set(`${normKey(rawName)}|${stIdx}`, idx);
  for (const a of extraAlt) {
    distNameStateToIdx.set(`${normKey(a)}|${stIdx}`, idx);
  }
}

for (const line of inLines) {
  if (!line) continue;
  const p = line.split('\t');
  if (p[6] !== 'A' || p[7] !== 'ADM3') continue;
  const code1 = p[10];
  const code2 = p[11];
  const code3 = p[12];
  const dIdx = distCodeToIdx.has(`${code1}.${code2}`)
    ? distCodeToIdx.get(`${code1}.${code2}`)
    : -1;
  const rawName = stripDiacritics((p[2] || p[1] || '').trim()).replace(/\s+(taluka|tehsil|tahsil|mandal|sub-district)$/i, '');
  const lat = round4(Number(p[4]));
  const lon = round4(Number(p[5]));
  if (!rawName || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
  const alts = cleanAltNames(rawName, p[3], 4);
  const idx = talukas.length;
  talukas.push([rawName, dIdx, lat, lon, Number(p[0]), alts.join('|')]);
  talukaCodeToIdx.set(`${code1}.${code2}.${code3}`, idx);
}

// ---------------------------------------------------------------------------
// 2. Collect all GeoNames records
// ---------------------------------------------------------------------------
const records = [];
// Lookup map to deduplicate OSM additions against existing GeoNames records
const geoByDistrictName = new Map();

function indexForDedup(rec) {
  if (rec.districtIdx < 0) return;
  const key = `${rec.districtIdx}|${normKey(rec.name)}`;
  if (!geoByDistrictName.has(key)) geoByDistrictName.set(key, []);
  geoByDistrictName.get(key).push(rec);
  for (const a of rec.alts) {
    const ak = `${rec.districtIdx}|${normKey(a)}`;
    if (!geoByDistrictName.has(ak)) geoByDistrictName.set(ak, []);
    geoByDistrictName.get(ak).push(rec);
  }
}

const stats = {
  total: 0,
  byType: { city: 0, town: 0, village: 0, locality: 0, taluka: 0, district: 0 },
  bySource: { geonames: 0, osm: 0 },
  byQuality: { settlement: 0, admin_center: 0, area_center: 0 },
  nonKolkataTz: 0,
  osmAdded: 0,
  osmMergedAlias: 0,
  osmExcluded: 0,
};

const TYPE_KEYS = ['city', 'town', 'village', 'locality', 'taluka', 'district'];

for (const line of inLines) {
  if (!line) continue;
  const p = line.split('\t');
  const fc = p[6];
  const fcode = p[7];
  const isP = fc === 'P' && KEEP_P_CODES.has(fcode);
  const isA = fc === 'A' && (fcode === 'ADM2' || fcode === 'ADM3');
  if (!isP && !isA) continue;

  const geonameId = Number(p[0]);
  const rawName = stripDiacritics((p[2] || p[1] || '').trim());
  if (!rawName) continue;
  const cleanName = isA
    ? rawName.replace(/\s+(district|taluka|tehsil|tahsil|mandal|sub-district)$/i, '').trim()
    : rawName;
  if (!cleanName) continue;

  const lat = round4(Number(p[4]));
  const lon = round4(Number(p[5]));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < 5 || lat > 38 || lon < 67 || lon > 98) {
    continue;
  }

  const pop = Number(p[14]) || 0;
  const code1 = p[10];
  const code2 = p[11];
  const code3 = p[12];
  const stateIdx = getStateIdx(stateCodeToName.get(code1) || '');
  const districtIdx = distCodeToIdx.has(`${code1}.${code2}`)
    ? distCodeToIdx.get(`${code1}.${code2}`)
    : -1;
  const talukaIdx =
    fcode !== 'ADM2' && talukaCodeToIdx.has(`${code1}.${code2}.${code3}`)
      ? talukaCodeToIdx.get(`${code1}.${code2}.${code3}`)
      : -1;

  const typeCode = inferGeoNamesType(fcode, pop);
  const qualityCode = isA ? QUALITY.admin_center : QUALITY.settlement;
  const alts = cleanAltNames(cleanName, p[3], 5);
  const tz = (p[17] || 'Asia/Kolkata').trim();
  const tzOverride = tz && tz !== 'Asia/Kolkata' ? tz : '';

  const rec = {
    name: cleanName,
    typeCode,
    lat,
    lon,
    stateIdx,
    districtIdx,
    talukaIdx,
    sourceCode: SOURCE.geonames,
    qualityCode,
    sourceId: geonameId,
    alts,
    tzOverride,
  };

  records.push(rec);
  indexForDedup(rec);
}

// ---------------------------------------------------------------------------
// 3. Merge OSM supplementary Gujarat localities & exact Porbandar villages
// ---------------------------------------------------------------------------
function mergeOsmEntry({ name, alt = [], lat, lon, place, state, district, osmType, osmId }) {
  const cleanName = titleCaseIfLower(stripDiacritics(String(name || '').trim()));
  if (!cleanName || cleanName.length < 2) {
    stats.osmExcluded++;
    return;
  }
  if (OSM_EXCLUDE_PATTERNS.some((re) => re.test(cleanName))) {
    stats.osmExcluded++;
    return;
  }
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    stats.osmExcluded++;
    return;
  }

  const stIdx = getStateIdx(state);
  const dIdx = distNameStateToIdx.get(`${normKey(district)}|${stIdx}`) ?? -1;

  // Deduplicate against GeoNames within same district & 8 km
  const candidates = dIdx >= 0 ? geoByDistrictName.get(`${dIdx}|${normKey(cleanName)}`) || [] : [];
  let matched = null;
  for (const c of candidates) {
    if (haversineKm(c.lat, c.lon, lat, lon) <= 8) {
      matched = c;
      break;
    }
  }
  // Fuzzy proximity check for spelling variants in small districts (e.g. Khageshree/Khagasari, Bagavadar/Bagwadar)
  if (!matched && dIdx >= 0 && place === 'village') {
    const first3 = normKey(cleanName).slice(0, 3);
    for (const [k, list] of geoByDistrictName.entries()) {
      if (!k.startsWith(`${dIdx}|`)) continue;
      for (const c of list) {
        if (
          c.typeCode === TYPE.village &&
          normKey(c.name).slice(0, 3) === first3 &&
          haversineKm(c.lat, c.lon, lat, lon) <= 1.2
        ) {
          matched = c;
          break;
        }
      }
      if (matched) break;
    }
  }

  if (matched) {
    const existingNorms = new Set([normKey(matched.name), ...matched.alts.map(normKey)]);
    if (!existingNorms.has(normKey(cleanName)) && matched.alts.length < 6) {
      matched.alts.push(cleanName);
      stats.osmMergedAlias++;
    }
    for (const a of alt) {
      const ca = stripDiacritics(a).trim();
      if (ca && /^[A-Za-z0-9\s.'()-]+$/.test(ca) && !existingNorms.has(normKey(ca)) && matched.alts.length < 6) {
        matched.alts.push(ca);
        existingNorms.add(normKey(ca));
        stats.osmMergedAlias++;
      }
    }
    return;
  }

  let typeCode = TYPE.locality;
  if (place === 'city') typeCode = TYPE.city;
  else if (place === 'town') typeCode = TYPE.town;
  else if (place === 'village' || place === 'hamlet') typeCode = TYPE.village;

  const qualityCode = osmType === 'way' ? QUALITY.area_center : QUALITY.settlement;
  const alts = cleanAltNames(cleanName, alt.join(','), 4);

  const rec = {
    name: cleanName,
    typeCode,
    lat: round4(lat),
    lon: round4(lon),
    stateIdx: stIdx,
    districtIdx: dIdx,
    talukaIdx: -1, // Never fabricate missing taluka
    sourceCode: SOURCE.osm,
    qualityCode,
    sourceId: Number(osmId) || 0,
    alts,
    tzOverride: '',
  };

  records.push(rec);
  indexForDedup(rec);
  stats.osmAdded++;
}

if (osmExactPath && fs.existsSync(osmExactPath)) {
  const osmExact = JSON.parse(fs.readFileSync(osmExactPath, 'utf8'));
  for (const el of osmExact.porbandar || []) {
    const tags = el.tags || {};
    const name = tags['name:en'] || tags.name;
    const alt = [tags.name, tags.alt_name, tags.old_name]
      .filter((v) => v && v !== name && /^[ -~]+$/.test(v))
      .flatMap((v) => v.split(';').map((s) => s.trim()));
    mergeOsmEntry({
      name,
      alt,
      lat: el.lat,
      lon: el.lon,
      place: tags.place,
      state: 'Gujarat',
      district: 'Porbandar',
      osmType: el.type,
      osmId: el.id,
    });
  }
}

if (osmGujPath && fs.existsSync(osmGujPath)) {
  const osmGuj = JSON.parse(fs.readFileSync(osmGujPath, 'utf8'));
  // Skip porbandar_district bbox here — we already merged exact admin_level=5 boundary above!
  for (const [key, rows] of Object.entries(osmGuj)) {
    if (key === 'porbandar_district') continue;
    for (const r of rows) {
      mergeOsmEntry({
        name: r.name,
        alt: r.alt || [],
        lat: r.lat,
        lon: r.lon,
        place: r.place,
        state: r.state,
        district: r.district,
        osmType: r.osmType,
        osmId: r.osmId,
      });
    }
  }
}

// ---------------------------------------------------------------------------
// 4. Compute stats & bucket into compact prefix shards
// ---------------------------------------------------------------------------
const buckets1 = new Map();

function pushToBucket(map, key, tuple) {
  let list = map.get(key);
  if (!list) {
    list = [];
    map.set(key, list);
  }
  list.push(tuple);
}

for (const rec of records) {
  stats.total++;
  stats.byType[TYPE_KEYS[rec.typeCode]]++;
  stats.bySource[rec.sourceCode === SOURCE.geonames ? 'geonames' : 'osm']++;
  stats.byQuality[
    rec.qualityCode === QUALITY.settlement
      ? 'settlement'
      : rec.qualityCode === QUALITY.admin_center
      ? 'admin_center'
      : 'area_center'
  ]++;
  if (rec.tzOverride) stats.nonKolkataTz++;

  const altJoined = rec.alts.join('|');
  const tuple = [
    rec.name,
    rec.typeCode,
    rec.lat,
    rec.lon,
    rec.stateIdx,
    rec.districtIdx,
    rec.talukaIdx,
    rec.sourceCode,
    rec.qualityCode,
    rec.sourceId,
  ];
  if (altJoined || rec.tzOverride) tuple.push(altJoined);
  if (rec.tzOverride) tuple.push(rec.tzOverride);

  const p1 = prefixKey(rec.name, 1);
  const seenP1 = new Set([p1]);
  pushToBucket(buckets1, p1, tuple);

  // Also index aliases whose 2-char prefix differs from the primary name
  // (deduplicated per 1-char bucket so split shards never contain duplicate rows)
  const primaryP2 = prefixKey(rec.name, 2);
  const seenP2 = new Set([primaryP2]);
  for (const a of rec.alts) {
    const ap2 = prefixKey(a, 2);
    if (ap2.length >= 2 && !seenP2.has(ap2)) {
      seenP2.add(ap2);
      if (!seenP1.has(ap2[0])) {
        seenP1.add(ap2[0]);
        pushToBucket(buckets1, ap2[0], tuple);
      }
    }
  }
}

// Smart split: any 1-letter bucket > 9,000 rows splits by 2-letter prefix.
// Any 2-letter bucket > 18,000 rows splits by 3-letter prefix.
const finalShards = new Map();
const shardRules = {}; // prefix -> array of child shard names (or leaf)

function sortTuples(list) {
  list.sort((a, b) => {
    // Cities/towns/districts/talukas first, then localities, then villages; alphabetical within
    const rank = [0, 1, 5, 3, 2, 4];
    const ra = rank[a[1]] ?? 9;
    const rb = rank[b[1]] ?? 9;
    if (ra !== rb) return ra - rb;
    return a[0].localeCompare(b[0]);
  });
}

for (const [k1, list] of buckets1.entries()) {
  if (list.length <= 9000) {
    sortTuples(list);
    finalShards.set(k1, list);
    shardRules[k1] = 1; // leaf at depth 1
    continue;
  }

  // Split by 2-char prefix (matching name or any alt starting with k1), dedup by source+id
  const b2 = new Map();
  for (const tuple of list) {
    const nameP2 = prefixKey(tuple[0], 2);
    const placed = new Set();
    if (nameP2[0] === k1) {
      pushToBucket(b2, nameP2, tuple);
      placed.add(nameP2);
    }
    const alts = tuple[10] ? tuple[10].split('|') : [];
    for (const a of alts) {
      const ap2 = prefixKey(a, 2);
      if (ap2[0] === k1 && !placed.has(ap2)) {
        pushToBucket(b2, ap2, tuple);
        placed.add(ap2);
      }
    }
  }

  shardRules[k1] = 2; // split at depth 2
  for (const [k2, list2] of b2.entries()) {
    if (list2.length <= 18000) {
      sortTuples(list2);
      finalShards.set(k2, list2);
    } else {
      const b3 = new Map();
      for (const tuple of list2) {
        const nameP3 = prefixKey(tuple[0], 3);
        const placed = new Set();
        if (nameP3.slice(0, 2) === k2) {
          pushToBucket(b3, nameP3, tuple);
          placed.add(nameP3);
        }
        const alts = tuple[10] ? tuple[10].split('|') : [];
        for (const a of alts) {
          const ap3 = prefixKey(a, 3);
          if (ap3.slice(0, 2) === k2 && !placed.has(ap3)) {
            pushToBucket(b3, ap3, tuple);
            placed.add(ap3);
          }
        }
      }
      shardRules[k2] = 3; // split at depth 3
      for (const [k3, list3] of b3.entries()) {
        sortTuples(list3);
        finalShards.set(k3, list3);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 5. Write output directory
// ---------------------------------------------------------------------------
const shardDir = path.join(outDir, 'p');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(shardDir, { recursive: true });

let totalRawBytes = 0;
let totalGzipBytes = 0;
let maxShardRaw = 0;
let maxShardName = '';

const shardList = {};
for (const [key, list] of Array.from(finalShards.entries()).sort()) {
  const json = JSON.stringify(list);
  const filePath = path.join(shardDir, `${key}.json`);
  fs.writeFileSync(filePath, json);
  const raw = Buffer.byteLength(json, 'utf8');
  const gz = zlib.gzipSync(json).length;
  totalRawBytes += raw;
  totalGzipBytes += gz;
  if (raw > maxShardRaw) {
    maxShardRaw = raw;
    maxShardName = `${key}.json`;
  }
  shardList[key] = list.length;
}

const meta = {
  version: 1,
  country: 'India',
  generatedAt: new Date().toISOString().slice(0, 10),
  sources: [
    {
      name: 'GeoNames India Gazetteer (IN.zip, admin1CodesASCII, admin2Codes)',
      license: 'CC-BY-4.0',
      url: 'https://www.geonames.org/',
    },
    {
      name: 'OpenStreetMap (Gujarat urban localities & Porbandar district villages)',
      license: 'ODbL-1.0',
      url: 'https://www.openstreetmap.org/copyright',
    },
    {
      name: 'tz-lookup',
      license: 'CC0-1.0',
      url: 'https://github.com/darkskyapp/tz-lookup',
    },
  ],
  typeLabels: ['city', 'town', 'village', 'locality', 'taluka', 'district'],
  sourceLabels: ['geonames', 'osm'],
  qualityLabels: ['settlement', 'admin_center', 'area_center'],
  defaultTz: 'Asia/Kolkata',
  stats,
  states,
  districts,
  talukas,
  shardRules,
  shards: shardList,
};

const metaJson = JSON.stringify(meta);
fs.writeFileSync(path.join(outDir, 'meta.json'), metaJson);
const metaRaw = Buffer.byteLength(metaJson, 'utf8');
const metaGz = zlib.gzipSync(metaJson).length;

console.log('=== Location Index Built ===');
console.log('Output:', outDir);
console.log('Stats:', JSON.stringify(stats, null, 2));
console.log(`States: ${states.length}, Districts: ${districts.length}, Talukas: ${talukas.length}`);
console.log(`Shards written: ${finalShards.size}`);
console.log(`meta.json: ${(metaRaw / 1024).toFixed(1)} KB raw | ${(metaGz / 1024).toFixed(1)} KB gzip`);
console.log(
  `Prefix shards total: ${(totalRawBytes / 1024 / 1024).toFixed(2)} MB raw | ${(totalGzipBytes / 1024 / 1024).toFixed(2)} MB gzip`
);
console.log(
  `Largest shard: ${maxShardName} (${(maxShardRaw / 1024).toFixed(1)} KB raw)`
);
