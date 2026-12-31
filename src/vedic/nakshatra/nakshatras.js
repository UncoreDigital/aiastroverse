/**
 * All 27 Vedic Nakshatras (13°20' = 800' each), 4 Padas (3°20' = 200' each),
 * Vimshottari rulers, deities, symbols, and fractional progress/remaining math.
 */

import { normalize360 } from '../../engine/math/angles.js';

export const NAKSHATRA_SPAN_DEG = 360 / 27; // 13.3333333333° (13°20')
export const PADA_SPAN_DEG = NAKSHATRA_SPAN_DEG / 4; // 3.3333333333° (3°20')

const VIMSHOTTARI_CYCLE_ORDER = [
  'ketu',
  'venus',
  'sun',
  'moon',
  'mars',
  'rahu',
  'jupiter',
  'saturn',
  'mercury',
];

export const NAKSHATRAS = Object.freeze([
  { index: 0, name: 'Ashwini', lord: 'ketu', deity: 'Ashwini Kumaras', symbol: 'Horse head', quality: 'swift healing & initiative' },
  { index: 1, name: 'Bharani', lord: 'venus', deity: 'Yama', symbol: 'Vessel / Yoni', quality: 'endurance, restraint & creation' },
  { index: 2, name: 'Krittika', lord: 'sun', deity: 'Agni', symbol: 'Flame / Razor', quality: 'purification & incisive clarity' },
  { index: 3, name: 'Rohini', lord: 'moon', deity: 'Brahma', symbol: 'Chariot', quality: 'growth, nourishment & beauty' },
  { index: 4, name: 'Mrigashira', lord: 'mars', deity: 'Soma', symbol: 'Deer head', quality: 'curiosity & gentle seeking' },
  { index: 5, name: 'Ardra', lord: 'rahu', deity: 'Rudra', symbol: 'Teardrop', quality: 'stormy insight & renewal' },
  { index: 6, name: 'Punarvasu', lord: 'jupiter', deity: 'Aditi', symbol: 'Quiver of arrows', quality: 'return, resilience & optimism' },
  { index: 7, name: 'Pushya', lord: 'saturn', deity: 'Brihaspati', symbol: 'Lotus / Flower', quality: 'steady care & dharma' },
  { index: 8, name: 'Ashlesha', lord: 'mercury', deity: 'Nagas', symbol: 'Coiled serpent', quality: 'perception & deep focus' },
  { index: 9, name: 'Magha', lord: 'ketu', deity: 'Pitris', symbol: 'Royal throne', quality: 'lineage, dignity & stewardship' },
  { index: 10, name: 'Purva Phalguni', lord: 'venus', deity: 'Bhaga', symbol: 'Hammock / Couch', quality: 'warmth, artistry & rest' },
  { index: 11, name: 'Uttara Phalguni', lord: 'sun', deity: 'Aryaman', symbol: 'Bed frame', quality: 'commitment, grace & service' },
  { index: 12, name: 'Hasta', lord: 'moon', deity: 'Savitar', symbol: 'Open hand', quality: 'skill, craft & practical wit' },
  { index: 13, name: 'Chitra', lord: 'mars', deity: 'Vishwakarma', symbol: 'Bright jewel', quality: 'design, precision & radiance' },
  { index: 14, name: 'Swati', lord: 'rahu', deity: 'Vayu', symbol: 'Young sprout', quality: 'independence & adaptability' },
  { index: 15, name: 'Vishakha', lord: 'jupiter', deity: 'Indra-Agni', symbol: 'Triumphal arch', quality: 'determination & shared purpose' },
  { index: 16, name: 'Anuradha', lord: 'saturn', deity: 'Mitra', symbol: 'Lotus', quality: 'devotion, friendship & perseverance' },
  { index: 17, name: 'Jyeshtha', lord: 'mercury', deity: 'Indra', symbol: 'Amulet / Umbrella', quality: 'protection & discernment' },
  { index: 18, name: 'Mula', lord: 'ketu', deity: 'Nirriti', symbol: 'Bound roots', quality: 'inquiry into root truth' },
  { index: 19, name: 'Purva Ashadha', lord: 'venus', deity: 'Apas', symbol: 'Winnowing fan', quality: 'conviction & creative flow' },
  { index: 20, name: 'Uttara Ashadha', lord: 'sun', deity: 'Vishvedevas', symbol: 'Elephant tusk', quality: 'integrity & lasting effort' },
  { index: 21, name: 'Shravana', lord: 'moon', deity: 'Vishnu', symbol: 'Ear', quality: 'listening, learning & counsel' },
  { index: 22, name: 'Dhanishta', lord: 'mars', deity: 'Eight Vasus', symbol: 'Drum (Mridanga)', quality: 'rhythm, resourcefulness & timing' },
  { index: 23, name: 'Shatabhisha', lord: 'rahu', deity: 'Varuna', symbol: 'Empty circle', quality: 'reflection, healing & objectivity' },
  { index: 24, name: 'Purva Bhadrapada', lord: 'jupiter', deity: 'Aja Ekapada', symbol: 'Two-faced figure', quality: 'idealism & transformative vision' },
  { index: 25, name: 'Uttara Bhadrapada', lord: 'saturn', deity: 'Ahirbudhnya', symbol: 'Twins / Water', quality: 'calm depth & patience' },
  { index: 26, name: 'Revati', lord: 'mercury', deity: 'Pushan', symbol: 'Fish / Drum', quality: 'compassion, closure & safe passage' },
]);

/**
 * Computes exact Nakshatra (0..26), Pada (1..4), lord, and elapsed/remaining fractions
 * from a sidereal (Lahiri) longitude in [0, 360).
 */
export function getNakshatraInfo(siderealLongitude) {
  const norm = normalize360(siderealLongitude);
  const exactIndex = norm / NAKSHATRA_SPAN_DEG;
  const index = Math.min(26, Math.floor(exactIndex));
  const offsetDeg = norm - index * NAKSHATRA_SPAN_DEG;
  const pada = Math.min(4, Math.floor(offsetDeg / PADA_SPAN_DEG) + 1);
  const fractionElapsed = Math.max(0, Math.min(1, offsetDeg / NAKSHATRA_SPAN_DEG));
  const fractionRemaining = Math.max(0, Math.min(1, 1 - fractionElapsed));

  const meta = NAKSHATRAS[index];
  const cycleLordCheck = VIMSHOTTARI_CYCLE_ORDER[index % 9];

  return {
    ...meta,
    lord: meta.lord || cycleLordCheck,
    pada,
    offsetDeg,
    fractionElapsed,
    fractionRemaining,
    formatted: `${meta.name} (Pada ${pada})`,
  };
}
