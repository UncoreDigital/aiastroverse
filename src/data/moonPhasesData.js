/**
 * Reference guide for the 8 traditional lunar phases.
 * Clearly separates astronomical descriptions from optional astrological reflections.
 */
export const MOON_PHASE_GUIDE = Object.freeze([
  {
    id: 'new-moon',
    name: 'New Moon',
    elongationRange: '0° (Sun–Moon conjunction)',
    astronomy:
      'The Moon sits roughly between the Earth and the Sun, leaving its Earth-facing hemisphere unlit and largely invisible in the night sky.',
    astrologyNote:
      'Traditionally viewed as a quiet threshold for setting fresh intentions and beginning new cycles.',
    previewFraction: 0,
    waxing: true,
  },
  {
    id: 'waxing-crescent',
    name: 'Waxing Crescent',
    elongationRange: '1° – 89°',
    astronomy:
      'A slender crescent appears low in the western sky shortly after sunset, growing slightly wider each evening as illumination increases.',
    astrologyNote:
      'Often associated with gentle curiosity, sketching early plans, and nurturing emerging ideas.',
    previewFraction: 0.14,
    waxing: true,
  },
  {
    id: 'first-quarter',
    name: 'First Quarter',
    elongationRange: '90° (eastern quadrature)',
    astronomy:
      'Half of the Moon’s visible disc is illuminated from Earth’s perspective (the right half in the Northern Hemisphere), rising near midday and setting near midnight.',
    astrologyNote:
      'Symbolic of taking decisive steps, refining direction, and meeting early challenges with poise.',
    previewFraction: 0.5,
    waxing: true,
  },
  {
    id: 'waxing-gibbous',
    name: 'Waxing Gibbous',
    elongationRange: '91° – 179°',
    astronomy:
      'More than half of the lunar disc glows brightly as it approaches full opposition, dominating the evening sky.',
    astrologyNote:
      'A reflective stretch for adjusting details, sustaining momentum, and preparing patiently.',
    previewFraction: 0.82,
    waxing: true,
  },
  {
    id: 'full-moon',
    name: 'Full Moon',
    elongationRange: '180° (opposition)',
    astronomy:
      'Earth sits nearly between the Sun and the Moon, illuminating virtually 100% of the lunar nearside. The Moon rises near sunset and shines all night.',
    astrologyNote:
      'Traditionally regarded as a moment of illumination, emotional clarity, and celebrating milestones.',
    previewFraction: 1,
    waxing: false,
  },
  {
    id: 'waning-gibbous',
    name: 'Waning Gibbous',
    elongationRange: '181° – 269°',
    astronomy:
      'Illumination gradually recedes after full moon as the Moon rises later each evening past dusk.',
    astrologyNote:
      'Often associated with gratitude, sharing insights, and gently unwinding busy intensity.',
    previewFraction: 0.8,
    waxing: false,
  },
  {
    id: 'last-quarter',
    name: 'Last Quarter',
    elongationRange: '270° (western quadrature)',
    astronomy:
      'Half of the visible disc is illuminated again (the left half in the Northern Hemisphere), rising near midnight and visible into the morning sky.',
    astrologyNote:
      'Symbolic of rebalancing commitments, forgiving loose ends, and clearing space thoughtfully.',
    previewFraction: 0.5,
    waxing: false,
  },
  {
    id: 'waning-crescent',
    name: 'Waning Crescent',
    elongationRange: '271° – 359°',
    astronomy:
      'A delicate crescent hangs in the eastern sky before sunrise, thinning each dawn until the next New Moon.',
    astrologyNote:
      'A restorative window for quiet rest, reflection, and preparing softly for what comes next.',
    previewFraction: 0.14,
    waxing: false,
  },
]);

export const MOON_PHASE_BY_ID = new Map(
  MOON_PHASE_GUIDE.map((phase) => [phase.id, phase])
);
