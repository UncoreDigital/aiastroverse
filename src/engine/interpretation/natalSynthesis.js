/**
 * Phase 3 — Deep Natal Chart Synthesis Engine.
 *
 * Composes genuinely placement-driven findings using ALL calculated features:
 * - Sun, Moon, Ascendant, Mercury–Pluto
 * - Mean North & South Nodes
 * - Chart sect (diurnal / nocturnal) & Part of Fortune (when birth time is known)
 * - Essential dignities (Ptolemy / William Lilly)
 * - Whole Sign Houses (when birth time is known)
 * - Retrograde status & major natal aspects (with orb & applying/separating)
 * - Element & modality balance
 *
 * Strictly zero randomness, zero fabricated angles/houses when birth time is unknown.
 */

import {
  CAREER_THEMES,
  ELEMENT_GROWTH,
  ELEMENT_STRENGTHS,
  HOUSE_THEMES,
  MERCURY_COMMUNICATION,
  MOON_EMOTIONAL_INTERPRETATIONS,
  RISING_INTERPRETATIONS,
  SUN_CORE_INTERPRETATIONS,
  VENUS_LOVE,
} from '../../data/birthChartInterpretations.js';
import { SIGN_TRADITIONAL_RULER } from '../chart/dignities.js';
import { PLANET_SIGNIFICATIONS, SIGN_EXPRESSION_MODES } from './transitRules.js';

/** Simple grammar helper fixing "a analytical" -> "an analytical". */
export function withArticle(phrase) {
  const clean = String(phrase || '').trim();
  if (!clean) return '';
  return /^[aeiou]/i.test(clean) ? `an ${clean}` : `a ${clean}`;
}

function describeHouse(house) {
  if (!house || !HOUSE_THEMES[house]) return '';
  return `House ${house} (${HOUSE_THEMES[house]})`;
}

function describeDignity(p) {
  if (!p?.essentialDignity || p.essentialDignity.status === 'modern_outer') return null;
  if (p.essentialDignity.status === 'peregrine') return null;
  return `${p.essentialDignity.label}`;
}

function formatAspectTag(asp) {
  const status = asp.applyingStatus ? `, ${asp.applyingStatus}` : '';
  const approx = asp.approximate ? ', approximate orb' : '';
  return `${asp.bodyA} ${asp.aspectName} ${asp.bodyB} (${asp.orb}° orb${status}${approx})`;
}

/**
 * Generates a rich, fully traceable deep natal report from a Phase 1 `natalChart`.
 */
export function buildDeepNatalReport(chart) {
  if (!chart?.placements?.length || !chart?.bigThree?.sun) {
    return null;
  }

  const timeUnknown = Boolean(chart.meta?.timeUnknown);
  const { sun, moon, ascendant } = chart.bigThree;
  const mercury = chart.placementMap.mercury;
  const venus = chart.placementMap.venus;
  const mars = chart.placementMap.mars;
  const jupiter = chart.placementMap.jupiter;
  const saturn = chart.placementMap.saturn;
  const uranus = chart.placementMap.uranus;
  const neptune = chart.placementMap.neptune;
  const pluto = chart.placementMap.pluto;
  const mc = chart.angles?.midheaven ?? null;
  const nodes = chart.nodes ?? null;
  const partOfFortune = chart.partOfFortune ?? null;
  const sect = chart.sect ?? null;

  const { elements, modalities } = chart.balance;
  const sortedElements = Object.entries(elements).sort((a, b) => b[1] - a[1]);
  const dominantElement = sortedElements[0][0];
  const lightestElement = sortedElements[sortedElements.length - 1][0];
  const sortedModalities = Object.entries(modalities).sort((a, b) => b[1] - a[1]);
  const dominantModality = sortedModalities[0][0];

  const chartRulerId = ascendant ? SIGN_TRADITIONAL_RULER[ascendant.signId] : null;
  const chartRuler = chartRulerId ? chart.placementMap[chartRulerId] : null;

  const findings = [];

  // 1. Core Identity (Sun + ASC + Sect + Chart Ruler)
  const sunDignity = describeDignity(sun);
  const coreParts = [
    SUN_CORE_INTERPRETATIONS[sun.signId],
    sun.house
      ? `Placed in ${describeHouse(sun.house)}, your vitality channels strongly into ${HOUSE_THEMES[sun.house].toLowerCase()}.`
      : null,
    sunDignity ? `Traditionally dignified in ${sunDignity}, this solar expression feels distinctive.` : null,
    ascendant
      ? `With ${ascendant.signName} rising (${ascendant.formattedDegree}), ${RISING_INTERPRETATIONS[ascendant.signId]}`
      : 'Ascendant (Rising sign) and Whole Sign houses are omitted because your birth time is unknown.',
    chartRuler && !chartRuler.signUncertain
      ? `Your traditional chart ruler ${chartRuler.name} sits in ${chartRuler.signName} (${chartRuler.formattedDegree})${
          chartRuler.house ? `, House ${chartRuler.house}` : ''
        }${chartRuler.retrograde ? ' retrograde' : ''}, focusing your overall direction around ${
          chartRuler.house ? HOUSE_THEMES[chartRuler.house].toLowerCase() : PLANET_SIGNIFICATIONS[chartRuler.id].domain
        }.`
      : null,
    sect
      ? `This is a ${sect === 'diurnal' ? 'day (diurnal)' : 'night (nocturnal)'} chart, which classical Hellenistic astrology links with ${
          sect === 'diurnal' ? 'solar clarity and outward momentum' : 'lunar intuition and inner reflection'
        }.`
      : null,
  ].filter(Boolean);

  findings.push({
    id: 'core_identity',
    category: 'Core Identity',
    title: 'Sun, Rising & Chart Ruler',
    observation: `Sun in ${sun.signName} (${sun.formattedDegree}${sun.house ? `, H${sun.house}` : ''})${
      ascendant ? ` · ASC ${ascendant.signName} (${ascendant.formattedDegree})` : ' · ASC unavailable'
    }${sect ? ` · ${sect} sect` : ''}`,
    interpretation: coreParts.join(' '),
    supportingFactors: [
      `Sun ${sun.formattedDegree} ${sun.signName}${sun.house ? ` (H${sun.house})` : ''}`,
      ascendant ? `ASC ${ascendant.formattedDegree} ${ascendant.signName}` : 'ASC omitted (unknown birth time)',
      chartRuler && !chartRuler.signUncertain
        ? `Chart ruler ${chartRuler.name} in ${chartRuler.signName}${chartRuler.house ? ` (H${chartRuler.house})` : ''}`
        : null,
    ].filter(Boolean),
    confidence: timeUnknown ? 'moderate' : 'high',
    limitations: timeUnknown
      ? 'Birth time unknown: Ascendant, chart ruler, houses, and sect cannot be calculated.'
      : chart.angles?.highLatitudeWarning
      ? chart.angles.highLatitudeNote
      : null,
  });

  // 2. Emotional World (Moon + house + dignity + aspect)
  const moonAspects = chart.aspects.filter(
    (a) => a.bodyAId === 'moon' || a.bodyBId === 'moon'
  );
  const emotionalTendencies = moon.signUncertain
    ? `Because birth time is unknown and the Moon crossed between ${moon.possibleSigns.join(
        ' and '
      )} on your birth date, your exact Moon sign cannot be confirmed without a birth time.`
    : [
        MOON_EMOTIONAL_INTERPRETATIONS[moon.signId],
        moon.house ? `In ${describeHouse(moon.house)}, emotional safety ties closely to ${HOUSE_THEMES[moon.house].toLowerCase()}.` : null,
        describeDignity(moon) ? `Traditional dignity: ${describeDignity(moon)}.` : null,
        moon.approximate
          ? 'Note: Calculated for local noon because birth time is unknown (Moon may shift ~±6.6° across the birth day).'
          : null,
        moonAspects[0]
          ? `Key lunar dialogue: ${formatAspectTag(moonAspects[0])}.`
          : null,
      ]
        .filter(Boolean)
        .join(' ');

  findings.push({
    id: 'emotional_world',
    category: 'Emotional Life',
    title: 'Lunar Rhythm & Inner Needs',
    observation: moon.signUncertain
      ? `Moon uncertain (${moon.possibleSigns.join(' / ')})`
      : `Moon in ${moon.signName} (${moon.formattedDegree}${moon.house ? `, H${moon.house}` : ''})${
          moon.approximate ? ' · noon approx.' : ''
        }`,
    interpretation: emotionalTendencies,
    supportingFactors: moon.signUncertain
      ? [`Moon spans ${moon.possibleSigns.join(' / ')} on birth date`]
      : [
          `Moon ${moon.formattedDegree} ${moon.signName}`,
          ...moonAspects.slice(0, 2).map(formatAspectTag),
        ],
    confidence: moon.signUncertain ? 'unavailable' : moon.approximate ? 'approximate' : 'high',
    limitations: moon.signUncertain
      ? 'Sign changed on birth day; add exact birth time to resolve.'
      : moon.approximate
      ? 'Without birth time, Moon degree is approximate (±~6.6°) and orbs should be treated cautiously.'
      : null,
  });

  // 3. Mind & Communication (Mercury)
  const mercAspects = chart.aspects.filter(
    (a) => a.bodyAId === 'mercury' || a.bodyBId === 'mercury'
  );
  const communicationStyle = mercury.signUncertain
    ? `Mercury moved between ${mercury.possibleSigns.join(
        ' and '
      )} on your birth date, so exact communication placement requires your birth time.`
    : [
        MERCURY_COMMUNICATION[mercury.signId],
        mercury.house ? `In ${describeHouse(mercury.house)}, your curiosity naturally gravitates toward ${HOUSE_THEMES[mercury.house].toLowerCase()}.` : null,
        mercury.retrograde
          ? 'Mercury was retrograde at birth, traditionally linked with reflective editing and processing ideas internally before speaking.'
          : null,
        describeDignity(mercury) ? `Traditional dignity: ${describeDignity(mercury)}.` : null,
        mercAspects[0] ? `Notable Mercury aspect: ${formatAspectTag(mercAspects[0])}.` : null,
      ]
        .filter(Boolean)
        .join(' ');

  findings.push({
    id: 'communication',
    category: 'Mind & Dialogue',
    title: 'Mercury & Communication Style',
    observation: mercury.signUncertain
      ? `Mercury uncertain (${mercury.possibleSigns.join(' / ')})`
      : `Mercury in ${mercury.signName} (${mercury.formattedDegree}${mercury.house ? `, H${mercury.house}` : ''}${
          mercury.retrograde ? ' ℞' : ''
        })`,
    interpretation: communicationStyle,
    supportingFactors: [
      mercury.signUncertain
        ? `Mercury spans ${mercury.possibleSigns.join(' / ')}`
        : `Mercury ${mercury.formattedDegree} ${mercury.signName}`,
      ...mercAspects.slice(0, 2).map(formatAspectTag),
    ],
    confidence: mercury.signUncertain ? 'unavailable' : 'high',
    limitations: null,
  });

  // 4. Love, Values & Drive (Venus + Mars)
  const vmAspects = chart.aspects.filter(
    (a) =>
      a.bodyAId === 'venus' ||
      a.bodyBId === 'venus' ||
      a.bodyAId === 'mars' ||
      a.bodyBId === 'mars'
  );
  const loveAndRelationships = venus.signUncertain
    ? `Venus shifted between ${venus.possibleSigns.join(
        ' and '
      )} on your birth date, so exact relational themes depend on birth time.`
    : [
        VENUS_LOVE[venus.signId],
        venus.house ? `Placed in ${describeHouse(venus.house)}, affection expresses through ${HOUSE_THEMES[venus.house].toLowerCase()}.` : null,
        venus.retrograde ? 'Retrograde Venus at birth traditionally deepens private evaluation of values and boundaries.' : null,
        mars && !mars.signUncertain
          ? `Paired with Mars in ${mars.signName}${mars.house ? ` (H${mars.house})` : ''}${
              mars.retrograde ? ' retrograde' : ''
            }, desire combines ${venus.sign.element.toLowerCase()} affection with ${withArticle(
              SIGN_EXPRESSION_MODES[mars.signId].style
            )} drive.`
          : null,
        vmAspects[0] ? `Primary relational aspect: ${formatAspectTag(vmAspects[0])}.` : null,
      ]
        .filter(Boolean)
        .join(' ');

  findings.push({
    id: 'love_and_drive',
    category: 'Relationships & Drive',
    title: 'Venus & Mars Dynamics',
    observation: `Venus in ${venus.signUncertain ? venus.possibleSigns.join('/') : `${venus.signName} ${venus.formattedDegree}`}${
      mars && !mars.signUncertain ? ` · Mars in ${mars.signName} ${mars.formattedDegree}` : ''
    }`,
    interpretation: loveAndRelationships,
    supportingFactors: [
      !venus.signUncertain ? `Venus ${venus.formattedDegree} ${venus.signName}` : null,
      mars && !mars.signUncertain ? `Mars ${mars.formattedDegree} ${mars.signName}` : null,
      ...vmAspects.slice(0, 2).map(formatAspectTag),
    ].filter(Boolean),
    confidence: venus.signUncertain ? 'unavailable' : 'high',
    limitations: null,
  });

  // 5. Career, Social Planets & Structure (MC, Saturn, Jupiter)
  const careerAndAmbition = [
    mc
      ? `Your Midheaven (MC) in ${mc.signName} (${mc.formattedDegree}) highlights ${CAREER_THEMES[mc.signId]}`
      : `Midheaven and 10th house require an exact birth time. Using birth-date placements, Sun in ${sun.signName} points toward ${CAREER_THEMES[sun.signId]}`,
    !saturn.signUncertain
      ? `Saturn in ${saturn.signName}${saturn.house ? ` (H${saturn.house})` : ''}${
          saturn.retrograde ? ' retrograde' : ''
        } builds discipline through ${saturn.sign.keyword}${
          describeDignity(saturn) ? ` (${describeDignity(saturn)})` : ''
        }.`
      : null,
    !jupiter.signUncertain
      ? `Jupiter in ${jupiter.signName}${jupiter.house ? ` (H${jupiter.house})` : ''}${
          jupiter.retrograde ? ' retrograde' : ''
        } widens opportunity around ${jupiter.sign.keyword}.`
      : null,
  ]
    .filter(Boolean)
    .join(' ');

  findings.push({
    id: 'career_growth',
    category: 'Vocation & Structure',
    title: 'Midheaven, Jupiter & Saturn',
    observation: `${mc ? `MC ${mc.signName} (${mc.formattedDegree}) · ` : ''}Jupiter ${jupiter.signName} · Saturn ${saturn.signName}`,
    interpretation: careerAndAmbition,
    supportingFactors: [
      mc ? `MC ${mc.formattedDegree} ${mc.signName}` : 'MC omitted (unknown birth time)',
      `Jupiter ${jupiter.formattedDegree} ${jupiter.signName}${jupiter.house ? ` (H${jupiter.house})` : ''}`,
      `Saturn ${saturn.formattedDegree} ${saturn.signName}${saturn.house ? ` (H${saturn.house})` : ''}`,
    ],
    confidence: timeUnknown ? 'moderate' : 'high',
    limitations: timeUnknown ? 'Midheaven and 10th house are unavailable without birth time.' : null,
  });

  // 6. Outer Generational Placements (Uranus, Neptune, Pluto)
  const outerParts = [
    `Uranus in ${uranus.signName}${uranus.house ? ` (H${uranus.house})` : ''}${
      uranus.retrograde ? ' ℞' : ''
    } channels originality toward ${uranus.house ? HOUSE_THEMES[uranus.house].toLowerCase() : uranus.sign.keyword}.`,
    `Neptune in ${neptune.signName}${neptune.house ? ` (H${neptune.house})` : ''}${
      neptune.retrograde ? ' ℞' : ''
    } weaves imagination into ${neptune.house ? HOUSE_THEMES[neptune.house].toLowerCase() : neptune.sign.keyword}.`,
    `Pluto in ${pluto.signName}${pluto.house ? ` (H${pluto.house})` : ''}${
      pluto.retrograde ? ' ℞' : ''
    } brings deep renewal around ${pluto.house ? HOUSE_THEMES[pluto.house].toLowerCase() : pluto.sign.keyword}.`,
  ];

  findings.push({
    id: 'outer_planets',
    category: 'Generational Currents',
    title: 'Uranus, Neptune & Pluto',
    observation: `Uranus ${uranus.signName} · Neptune ${neptune.signName} · Pluto ${pluto.signName}`,
    interpretation: outerParts.join(' '),
    supportingFactors: [
      `Uranus ${uranus.formattedDegree} ${uranus.signName}${uranus.house ? ` (H${uranus.house})` : ''}`,
      `Neptune ${neptune.formattedDegree} ${neptune.signName}${neptune.house ? ` (H${neptune.house})` : ''}`,
      `Pluto ${pluto.formattedDegree} ${pluto.signName}${pluto.house ? ` (H${pluto.house})` : ''}`,
    ],
    confidence: timeUnknown ? 'moderate' : 'high',
    limitations: 'Outer planets share signs across generations; house placement adds personal nuance only when birth time is known.',
  });

  // 7. Mean Lunar Nodes & Part of Fortune
  let nodesSummary = null;
  if (nodes?.northNode && nodes?.southNode) {
    nodesSummary = `Mean North Node (Rahu) in ${nodes.northNode.signName} (${nodes.northNode.formattedDegree}) points toward cultivating ${nodes.northNode.sign.keyword}, while Mean South Node (Ketu) in ${nodes.southNode.signName} (${nodes.southNode.formattedDegree}) reflects familiar instincts around ${nodes.southNode.sign.keyword}.`;
    findings.push({
      id: 'lunar_nodes',
      category: 'Karmic & Growth Axis',
      title: 'Mean North & South Nodes',
      observation: `North Node ${nodes.northNode.signName} (${nodes.northNode.formattedDegree}) · South Node ${nodes.southNode.signName} (${nodes.southNode.formattedDegree})`,
      interpretation: nodesSummary,
      supportingFactors: [
        `Mean North Node ${nodes.northNode.formattedDegree} ${nodes.northNode.signName}`,
        `Mean South Node ${nodes.southNode.formattedDegree} ${nodes.southNode.signName}`,
      ],
      confidence: 'high',
      limitations: 'Uses Mean Node (Meeus Ch. 47); True Node can oscillate up to ~1.5° away.',
    });
  }

  let fortuneSummary = null;
  if (partOfFortune) {
    fortuneSummary = `Calculated using the ${partOfFortune.isDayChart ? 'diurnal (day)' : 'nocturnal (night)'} sect formula (${partOfFortune.formula}), Part of Fortune falls in ${partOfFortune.signName} (${partOfFortune.formattedDegree}), highlighting fulfillment through ${partOfFortune.sign.keyword}.`;
    findings.push({
      id: 'part_of_fortune',
      category: 'Classical Lot',
      title: 'Part of Fortune',
      observation: `Part of Fortune in ${partOfFortune.signName} (${partOfFortune.formattedDegree}) · ${partOfFortune.sect} chart`,
      interpretation: fortuneSummary,
      supportingFactors: [partOfFortune.formula],
      confidence: 'high',
      limitations: 'Requires an accurate birth time because it depends on Ascendant longitude.',
    });
  }

  // Synthesize harmonious & dynamic aspect sets (NOT just the first square!)
  const harmoniousAspects = chart.aspects
    .filter((a) => a.aspectId === 'trine' || a.aspectId === 'sextile' || a.aspectId === 'conjunction')
    .slice(0, 3);
  const dynamicAspects = chart.aspects
    .filter((a) => a.aspectId === 'square' || a.aspectId === 'opposition')
    .slice(0, 3);

  const strengths = [
    `Dominant ${dominantElement} emphasis (${elements[dominantElement]} placements): ${ELEMENT_STRENGTHS[dominantElement]}`,
    `Dominant ${dominantModality} modality (${modalities[dominantModality]} placements) shapes how you initiate, sustain, or adapt plans.`,
    ...harmoniousAspects.map((a) => `Supportive natal aspect: ${formatAspectTag(a)}.`),
  ];

  const challenges = [
    lightestElement !== dominantElement
      ? `Lighter ${lightestElement} emphasis (${elements[lightestElement]} placements) invites deliberate ${lightestElement.toLowerCase()}-element balance.`
      : 'Evenly balanced elements can pull focus across several priorities at once.',
    ...dynamicAspects.map(
      (a) => `Growth tension: ${formatAspectTag(a)} asks for conscious balance between two distinct drives.`
    ),
  ];

  const growthSuggestions = [
    ELEMENT_GROWTH[lightestElement],
    ascendant
      ? `Honour your ${ascendant.signName} Rising by letting steps unfold at your natural pace while checking in with your ${
          moon.signUncertain ? 'inner emotional rhythm' : `${moon.signName} Moon`
        }.`
      : `Align your ${sun.signName} priorities with steady rest and open curiosity.`,
    nodes?.northNode
      ? `Lean gradually toward ${nodes.northNode.signName} themes (${nodes.northNode.sign.keyword}) highlighted by your Mean North Node.`
      : null,
  ].filter(Boolean);

  const dailyInsights = [
    `Natal Sun anchor (${sun.signName}${sun.house ? `, House ${sun.house}` : ''}): apply ${sun.sign.keyword} to one meaningful priority.`,
    moon.signUncertain
      ? `Moon spans ${moon.possibleSigns.join(' / ')} on your birth date—favour calm reflection until birth time is confirmed.`
      : `Natal Moon check-in (${moon.signName}${moon.house ? `, House ${moon.house}` : ''}): ${MOON_EMOTIONAL_INTERPRETATIONS[moon.signId].split('.')[0]}.`,
    mercury.signUncertain
      ? 'Keep conversations patient and double-check written details.'
      : `Natal Mercury cue (${mercury.signName}${mercury.retrograde ? ' ℞' : ''}): ${MERCURY_COMMUNICATION[mercury.signId].split('—')[0]}.`,
  ];

  const sectSummary = sect
    ? `${sect === 'diurnal' ? 'Day (diurnal)' : 'Night (nocturnal)'} chart`
    : 'Unavailable (birth time unknown)';

  const dignityHighlights = chart.placements
    .filter(
      (p) =>
        p.essentialDignity &&
        p.essentialDignity.status !== 'peregrine' &&
        p.essentialDignity.status !== 'modern_outer'
    )
    .map((p) => `${p.name} in ${p.signName} (${p.essentialDignity.label})`);

  return {
    dominantElement,
    lightestElement,
    dominantModality,
    sectSummary,
    nodesSummary,
    fortuneSummary,
    dignityHighlights,
    findings,
    corePersonality: coreParts.join(' '),
    emotionalTendencies,
    communicationStyle,
    loveAndRelationships,
    careerAndAmbition,
    strengths,
    challenges,
    growthSuggestions,
    dailyInsights,
    disclaimer:
      'Natal chart placements, dignities, nodes, aspects, and applying/separating states are calculated astronomically offline. Interpretations represent traditional Western astrology for reflection and entertainment—not scientific personality assessment or guaranteed prediction.',
  };
}
