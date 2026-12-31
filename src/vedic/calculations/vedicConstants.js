/**
 * Authoritative constants for traditional Parashari Vedic Astrology (Jyotish).
 * Completely independent of Western astrology sign/dignity/aspect definitions.
 */

export const RASHIS = Object.freeze([
  { index: 0, id: 'mesha', sanskrit: 'Mesha', english: 'Aries', short: 'Ar', lord: 'mars', element: 'Agni (Fire)', modality: 'Chara (Movable)' },
  { index: 1, id: 'vrishabha', sanskrit: 'Vrishabha', english: 'Taurus', short: 'Ta', lord: 'venus', element: 'Prithvi (Earth)', modality: 'Sthira (Fixed)' },
  { index: 2, id: 'mithuna', sanskrit: 'Mithuna', english: 'Gemini', short: 'Ge', lord: 'mercury', element: 'Vayu (Air)', modality: 'Dwiswabhava (Dual)' },
  { index: 3, id: 'karka', sanskrit: 'Karka', english: 'Cancer', short: 'Cn', lord: 'moon', element: 'Jala (Water)', modality: 'Chara (Movable)' },
  { index: 4, id: 'simha', sanskrit: 'Simha', english: 'Leo', short: 'Le', lord: 'sun', element: 'Agni (Fire)', modality: 'Sthira (Fixed)' },
  { index: 5, id: 'kanya', sanskrit: 'Kanya', english: 'Virgo', short: 'Vi', lord: 'mercury', element: 'Prithvi (Earth)', modality: 'Dwiswabhava (Dual)' },
  { index: 6, id: 'tula', sanskrit: 'Tula', english: 'Libra', short: 'Li', lord: 'venus', element: 'Vayu (Air)', modality: 'Chara (Movable)' },
  { index: 7, id: 'vrishchika', sanskrit: 'Vrishchika', english: 'Scorpio', short: 'Sc', lord: 'mars', element: 'Jala (Water)', modality: 'Sthira (Fixed)' },
  { index: 8, id: 'dhanu', sanskrit: 'Dhanu', english: 'Sagittarius', short: 'Sg', lord: 'jupiter', element: 'Agni (Fire)', modality: 'Dwiswabhava (Dual)' },
  { index: 9, id: 'makara', sanskrit: 'Makara', english: 'Capricorn', short: 'Cp', lord: 'saturn', element: 'Prithvi (Earth)', modality: 'Chara (Movable)' },
  { index: 10, id: 'kumbha', sanskrit: 'Kumbha', english: 'Aquarius', short: 'Aq', lord: 'saturn', element: 'Vayu (Air)', modality: 'Sthira (Fixed)' },
  { index: 11, id: 'meena', sanskrit: 'Meena', english: 'Pisces', short: 'Pi', lord: 'jupiter', element: 'Jala (Water)', modality: 'Dwiswabhava (Dual)' },
]);

export const GRAHAS = Object.freeze([
  { id: 'sun', name: 'Surya (Sun)', shortName: 'Sun', abbr: 'Su', symbol: '☉', beneficNature: 'natural_malefic' },
  { id: 'moon', name: 'Chandra (Moon)', shortName: 'Moon', abbr: 'Mo', symbol: '☽', beneficNature: 'natural_benefic' },
  { id: 'mars', name: 'Mangal (Mars)', shortName: 'Mars', abbr: 'Ma', symbol: '♂', beneficNature: 'natural_malefic' },
  { id: 'mercury', name: 'Budha (Mercury)', shortName: 'Mercury', abbr: 'Me', symbol: '☿', beneficNature: 'conditional' },
  { id: 'jupiter', name: 'Guru (Jupiter)', shortName: 'Jupiter', abbr: 'Ju', symbol: '♃', beneficNature: 'natural_benefic' },
  { id: 'venus', name: 'Shukra (Venus)', shortName: 'Venus', abbr: 'Ve', symbol: '♀', beneficNature: 'natural_benefic' },
  { id: 'saturn', name: 'Shani (Saturn)', shortName: 'Saturn', abbr: 'Sa', symbol: '♄', beneficNature: 'natural_malefic' },
  { id: 'rahu', name: 'Rahu (North Node)', shortName: 'Rahu', abbr: 'Ra', symbol: '☊', beneficNature: 'natural_malefic' },
  { id: 'ketu', name: 'Ketu (South Node)', shortName: 'Ketu', abbr: 'Ke', symbol: '☋', beneficNature: 'natural_malefic' },
]);

export const GRAHA_BY_ID = Object.freeze(
  Object.fromEntries(GRAHAS.map((g) => [g.id, g]))
);

/**
 * Traditional Parashari Exaltation (Uccha), Debilitation (Neecha), and Own Signs (Swakshetra).
 * Rahu/Ketu follow common North Indian Parashari convention (clearly noted as traditional variant).
 */
export const VEDIC_DIGNITY_TABLE = Object.freeze({
  sun: { own: [4], exaltation: 0, exaltationDeg: 10, debilitation: 6, moolatrikona: 4 },
  moon: { own: [3], exaltation: 1, exaltationDeg: 3, debilitation: 7, moolatrikona: 1 },
  mars: { own: [0, 7], exaltation: 9, exaltationDeg: 28, debilitation: 3, moolatrikona: 0 },
  mercury: { own: [2, 5], exaltation: 5, exaltationDeg: 15, debilitation: 11, moolatrikona: 5 },
  jupiter: { own: [8, 11], exaltation: 3, exaltationDeg: 5, debilitation: 9, moolatrikona: 8 },
  venus: { own: [1, 6], exaltation: 11, exaltationDeg: 27, debilitation: 5, moolatrikona: 6 },
  saturn: { own: [9, 10], exaltation: 6, exaltationDeg: 20, debilitation: 0, moolatrikona: 10 },
  rahu: { own: [10], exaltation: 1, exaltationDeg: 20, debilitation: 7, moolatrikona: null },
  ketu: { own: [7], exaltation: 7, exaltationDeg: 20, debilitation: 1, moolatrikona: null },
});

/**
 * Natural planetary friendships (Naisargika Maitri) — BPHS classical table.
 */
export const NATURAL_FRIENDS = Object.freeze({
  sun: { friends: ['moon', 'mars', 'jupiter'], enemies: ['venus', 'saturn'], neutral: ['mercury'] },
  moon: { friends: ['sun', 'mercury'], enemies: [], neutral: ['mars', 'jupiter', 'venus', 'saturn'] },
  mars: { friends: ['sun', 'moon', 'jupiter'], enemies: ['mercury'], neutral: ['venus', 'saturn'] },
  mercury: { friends: ['sun', 'venus'], enemies: ['moon'], neutral: ['mars', 'jupiter', 'saturn'] },
  jupiter: { friends: ['sun', 'moon', 'mars'], enemies: ['mercury', 'venus'], neutral: ['saturn'] },
  venus: { friends: ['mercury', 'saturn'], enemies: ['sun', 'moon'], neutral: ['mars', 'jupiter'] },
  saturn: { friends: ['mercury', 'venus'], enemies: ['sun', 'moon', 'mars'], neutral: ['jupiter'] },
  rahu: { friends: ['venus', 'saturn', 'mercury'], enemies: ['sun', 'moon', 'mars'], neutral: ['jupiter'] },
  ketu: { friends: ['mars', 'venus', 'saturn'], enemies: ['sun', 'moon'], neutral: ['mercury', 'jupiter'] },
});

/**
 * Parashari Graha Drishti (house-offset aspects, 1-indexed inclusive).
 * Every planet aspects the 7th house; Mars adds 4/8; Jupiter/Rahu/Ketu add 5/9; Saturn adds 3/10.
 */
export const VEDIC_DRISHTI_OFFSETS = Object.freeze({
  sun: [7],
  moon: [7],
  mercury: [7],
  venus: [7],
  mars: [4, 7, 8],
  jupiter: [5, 7, 9],
  saturn: [3, 7, 10],
  rahu: [5, 7, 9],
  ketu: [5, 7, 9],
});

/**
 * Traditional Vedic Bhava (House) significations (independent of Western descriptions).
 */
export const BHAVA_THEMES = Object.freeze({
  1: { sanskrit: 'Tanu Bhava', name: '1st House (Lagna)', theme: 'self, constitution, vitality & life direction' },
  2: { sanskrit: 'Dhana Bhava', name: '2nd House', theme: 'wealth, speech, family & values' },
  3: { sanskrit: 'Sahaja Bhava', name: '3rd House', theme: 'courage, siblings, effort & communication' },
  4: { sanskrit: 'Sukha Bhava', name: '4th House', theme: 'home, mother, inner peace & foundations' },
  5: { sanskrit: 'Putra Bhava', name: '5th House', theme: 'intelligence, creativity, learning & children' },
  6: { sanskrit: 'Ripu Bhava', name: '6th House', theme: 'service, routines, obstacles & resilience' },
  7: { sanskrit: 'Kalatra Bhava', name: '7th House', theme: 'partnerships, marriage & public dealings' },
  8: { sanskrit: 'Randhra Bhava', name: '8th House', theme: 'transformation, longevity themes, research & hidden depth' },
  9: { sanskrit: 'Dharma Bhava', name: '9th House', theme: 'dharma, fortune, teachers & higher wisdom' },
  10: { sanskrit: 'Karma Bhava', name: '10th House', theme: 'career, vocation, responsibility & reputation' },
  11: { sanskrit: 'Labha Bhava', name: '11th House', theme: 'gains, aspirations, networks & elder siblings' },
  12: { sanskrit: 'Vyaya Bhava', name: '12th House', theme: 'rest, expenditure, solitude & spiritual release' },
});

/**
 * Determines traditional Parashari dignity for a Graha placed in `rashiIndex` (0..11).
 */
export function getVedicDignity(grahaId, rashiIndex) {
  const table = VEDIC_DIGNITY_TABLE[grahaId];
  const rashi = RASHIS[rashiIndex];
  if (!table || !rashi) return { status: 'neutral', label: 'Neutral (Sama)' };

  if (table.exaltation === rashiIndex) {
    return { status: 'exalted', label: 'Exalted (Uccha)' };
  }
  if (table.debilitation === rashiIndex) {
    return { status: 'debilitated', label: 'Debilitated (Neecha)' };
  }
  if (table.own.includes(rashiIndex)) {
    return { status: 'own_sign', label: 'Own Sign (Swakshetra)' };
  }

  const lord = rashi.lord;
  const rel = NATURAL_FRIENDS[grahaId];
  if (rel?.friends.includes(lord)) {
    return { status: 'friendly', label: 'Friendly Sign (Mitra)' };
  }
  if (rel?.enemies.includes(lord)) {
    return { status: 'enemy', label: 'Enemy Sign (Shatru)' };
  }
  return { status: 'neutral', label: 'Neutral Sign (Sama)' };
}

/**
 * Converts a sidereal longitude [0, 360) into Rashi details with rollover safety.
 */
export function siderealLongitudeToRashi(longitude) {
  const norm = ((longitude % 360) + 360) % 360;
  let rashiIndex = Math.floor(norm / 30);
  const rawDeg = norm - rashiIndex * 30;
  let wholeDeg = Math.floor(rawDeg);
  let minutes = Math.round((rawDeg - wholeDeg) * 60);

  if (minutes === 60) {
    minutes = 0;
    wholeDeg += 1;
  }
  if (wholeDeg === 30) {
    wholeDeg = 0;
    rashiIndex = (rashiIndex + 1) % 12;
  }

  const rashi = RASHIS[rashiIndex];
  return {
    rashi,
    rashiIndex,
    rashiId: rashi.id,
    rashiSanskrit: rashi.sanskrit,
    rashiEnglish: rashi.english,
    rashiLabel: `${rashi.sanskrit} (${rashi.english})`,
    signLord: rashi.lord,
    degreeInRashi: rawDeg,
    formattedDegree: `${wholeDeg}°${String(minutes).padStart(2, '0')}'`,
  };
}
