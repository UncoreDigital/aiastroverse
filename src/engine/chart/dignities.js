/**
 * Traditional essential dignities (Ptolemy, Tetrabiblos / William Lilly,
 * Christian Astrology, 1647) for the 7 classical planets across the 12 signs.
 *
 * Modern outer planets (Uranus, Neptune, Pluto) do not have universally agreed
 * classical essential dignities and are explicitly reported as `'modern_outer'`.
 */

export const SIGN_TRADITIONAL_RULER = Object.freeze({
  aries: 'mars',
  taurus: 'venus',
  gemini: 'mercury',
  cancer: 'moon',
  leo: 'sun',
  virgo: 'mercury',
  libra: 'venus',
  scorpio: 'mars',
  sagittarius: 'jupiter',
  capricorn: 'saturn',
  aquarius: 'saturn',
  pisces: 'jupiter',
});

export const DOMICILE_SIGNS = Object.freeze({
  sun: Object.freeze(['leo']),
  moon: Object.freeze(['cancer']),
  mercury: Object.freeze(['gemini', 'virgo']),
  venus: Object.freeze(['taurus', 'libra']),
  mars: Object.freeze(['aries', 'scorpio']),
  jupiter: Object.freeze(['sagittarius', 'pisces']),
  saturn: Object.freeze(['capricorn', 'aquarius']),
});

export const EXALTATION_SIGNS = Object.freeze({
  sun: 'aries',
  moon: 'taurus',
  mercury: 'virgo',
  venus: 'pisces',
  mars: 'capricorn',
  jupiter: 'cancer',
  saturn: 'libra',
});

export const DETRIMENT_SIGNS = Object.freeze({
  sun: Object.freeze(['aquarius']),
  moon: Object.freeze(['capricorn']),
  mercury: Object.freeze(['sagittarius', 'pisces']),
  venus: Object.freeze(['scorpio', 'aries']),
  mars: Object.freeze(['libra', 'taurus']),
  jupiter: Object.freeze(['gemini', 'virgo']),
  saturn: Object.freeze(['cancer', 'leo']),
});

export const FALL_SIGNS = Object.freeze({
  sun: 'libra',
  moon: 'scorpio',
  mercury: 'pisces',
  venus: 'virgo',
  mars: 'cancer',
  jupiter: 'capricorn',
  saturn: 'aries',
});

/**
 * Evaluates a planet's traditional essential dignity in a given zodiac sign ID.
 */
export function getEssentialDignity(bodyId, signId) {
  const id = String(bodyId || '').toLowerCase();
  const sign = String(signId || '').toLowerCase();
  const rulerOfSign = SIGN_TRADITIONAL_RULER[sign] || null;

  if (!DOMICILE_SIGNS[id]) {
    return {
      status: 'modern_outer',
      label: 'Modern outer planet',
      score: 0,
      rulerOfSign,
      note: 'Outer planets (Uranus, Neptune, Pluto) are not assigned classical Ptolemaic/Lilly essential dignities.',
    };
  }

  if (DOMICILE_SIGNS[id].includes(sign)) {
    return {
      status: 'domicile',
      label: 'Domicile (Rulership)',
      score: 5,
      rulerOfSign,
      note: 'Traditionally comfortable and self-directed in its own sign.',
    };
  }
  if (EXALTATION_SIGNS[id] === sign) {
    return {
      status: 'exaltation',
      label: 'Exaltation',
      score: 4,
      rulerOfSign,
      note: 'Traditionally elevated and strongly expressed in this sign.',
    };
  }
  if (DETRIMENT_SIGNS[id].includes(sign)) {
    return {
      status: 'detriment',
      label: 'Detriment',
      score: -5,
      rulerOfSign,
      note: 'Opposite its domicile; traditionally operates through contrast or deliberate adaptation.',
    };
  }
  if (FALL_SIGNS[id] === sign) {
    return {
      status: 'fall',
      label: 'Fall',
      score: -4,
      rulerOfSign,
      note: 'Opposite its exaltation; traditionally invites patience and alternative expression.',
    };
  }

  return {
    status: 'peregrine',
    label: 'Peregrine',
    score: 0,
    rulerOfSign,
    note: `No major Ptolemaic dignity here; traditionally relies on its sign ruler (${rulerOfSign}).`,
  };
}
