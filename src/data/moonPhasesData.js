/**
 * Reference guide for the 8 lunar phases.
 * Clearly separates concise astronomical facts from everyday reflections.
 */
export const MOON_PHASE_GUIDE = Object.freeze([
  {
    id: 'new-moon',
    name: 'New Moon',
    elongationRange: '0° (Sun–Moon conjunction)',
    astronomy:
      'The Moon sits between Earth and the Sun, leaving its visible face dark.',
    astrologyNote:
      'A natural pause for simplifying plans and picking one clear starting point.',
    previewFraction: 0,
    waxing: true,
  },
  {
    id: 'waxing-crescent',
    name: 'Waxing Crescent',
    elongationRange: '1° – 89°',
    astronomy:
      'A thin crescent grows slightly wider low in the western sky each evening.',
    astrologyNote:
      'Good for testing small first steps before committing heavily.',
    previewFraction: 0.14,
    waxing: true,
  },
  {
    id: 'first-quarter',
    name: 'First Quarter',
    elongationRange: '90° (eastern quadrature)',
    astronomy:
      'Half of the visible Moon is lit (right half in the Northern Hemisphere).',
    astrologyNote:
      'Momentum meets minor friction—tweak your plan and keep going.',
    previewFraction: 0.5,
    waxing: true,
  },
  {
    id: 'waxing-gibbous',
    name: 'Waxing Gibbous',
    elongationRange: '91° – 179°',
    astronomy:
      'More than half the disc is lit as illumination climbs toward full moon.',
    astrologyNote:
      'Focus on tightening details in work already underway.',
    previewFraction: 0.82,
    waxing: true,
  },
  {
    id: 'full-moon',
    name: 'Full Moon',
    elongationRange: '180° (opposition)',
    astronomy:
      'Earth sits nearly between Sun and Moon, lighting ~100% of the visible face.',
    astrologyNote:
      'Emotions and loose ends feel sharper—pause before rushing big calls.',
    previewFraction: 1,
    waxing: false,
  },
  {
    id: 'waning-gibbous',
    name: 'Waning Gibbous',
    elongationRange: '181° – 269°',
    astronomy:
      'Illumination gradually decreases after the full moon each night.',
    astrologyNote:
      'Step back, share what worked, and ease off intense schedules.',
    previewFraction: 0.8,
    waxing: false,
  },
  {
    id: 'last-quarter',
    name: 'Last Quarter',
    elongationRange: '270° (western quadrature)',
    astronomy:
      'Half of the visible Moon is lit again (left half in the Northern Hemisphere).',
    astrologyNote:
      'Trim extra commitments and close out lingering unfinished tasks.',
    previewFraction: 0.5,
    waxing: false,
  },
  {
    id: 'waning-crescent',
    name: 'Waning Crescent',
    elongationRange: '271° – 359°',
    astronomy:
      'A slender crescent fades in the eastern pre-dawn sky before the next cycle.',
    astrologyNote:
      'Prioritise real rest and keep plans uncluttered before starting fresh.',
    previewFraction: 0.14,
    waxing: false,
  },
]);

export const MOON_PHASE_BY_ID = new Map(
  MOON_PHASE_GUIDE.map((phase) => [phase.id, phase])
);
