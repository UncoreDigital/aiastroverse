/**
 * Second-Stage Plain-Language Deep Natal Chart Synthesis Engine.
 *
 * Synthesizes multi-factor combinations (Sun × Moon element tension, Rising
 * contrast, Chart Ruler life focus, specific planet-pair aspect habits,
 * Mercury/Venus/Mars retrogrades, Saturn/Jupiter balance, Mean Nodes) into
 * sharp, natural, non-repetitive observations about a real person.
 *
 * Technical coordinates, degrees, orbs, houses, and applying/separating states
 * remain strictly inside `observation` and `supportingFactors`.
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
import { createMotifTracker, dedupeSentences, withArticle } from './copyHelpers.js';

export { withArticle };

function formatAspectTag(asp) {
  const status = asp.applyingStatus ? `, ${asp.applyingStatus}` : '';
  const approx = asp.approximate ? ', approximate orb' : '';
  return `${asp.bodyA} ${asp.aspectName} ${asp.bodyB} (${asp.orb}° orb${status}${approx})`;
}

/**
 * Multi-factor Sun-element × Moon-element opening portraits so two people
 * sharing the same Sun sign (e.g. Aries Sun + Pisces Moon vs. Aries Sun +
 * Aquarius Moon) immediately read like distinct individuals.
 */
const SUN_MOON_OPENERS = Object.freeze({
  'Fire-Fire': 'You react quickly in the moment and rarely hold a grudge once things are said out loud.',
  'Fire-Earth': 'You push for fast movement, yet refuse to settle for flimsy results—creating a steady tug-of-war between impatience and high standards.',
  'Fire-Air': 'You think best out loud and bounce forward quickly; slowing down long enough to sit quietly with a feeling takes real effort.',
  'Fire-Water': 'You come across bold when deciding, then replay conversations privately later wondering how your tone actually landed.',
  'Earth-Fire': 'People see you as composed and practical, yet underneath you carry a sharp streak of impatience when things drag on.',
  'Earth-Earth': 'You trust what you can test and finish, preferring steady proof over loud enthusiasm or sudden pivots.',
  'Earth-Air': 'You weigh practical reality alongside a steady stream of "what if" questions, rarely jumping before checking both sides.',
  'Earth-Water': 'You keep your outward tone calm and dependable, even when you are quietly remembering every small slight or kindness.',
  'Air-Fire': 'Curiosity moves you quickly, and boredom turns into blunt restlessness faster than people expect.',
  'Air-Earth': 'You enjoy bouncing new ideas around, yet silently discard anything that cannot survive a practical reality check.',
  'Air-Air': 'You dissect situations easily from ten angles, though naming what you actually *feel* takes more effort than explaining it.',
  'Air-Water': 'Part of you wants to stay cool and objective, while another part catches every tiny shift in tone before you admit it.',
  'Water-Fire': 'You stay gentle on the surface, yet feel a sudden sharp burst of protectiveness or frustration when a line gets crossed.',
  'Water-Earth': 'You process feelings quietly and steady yourself through familiar routines rather than long emotional speeches.',
  'Water-Air': 'You feel things deeply at first, then step back and analyse them from a safe distance so they stop feeling overwhelming.',
  'Water-Water': 'Subtle atmospheres register immediately with you—without quiet space alone, other people’s tension quickly blurs into your own.',
});

/**
 * Specific planet-pair behavioural translations replacing generic "tug-of-war"
 * or "reinforce each other" templates.
 */
const ASPECT_BEHAVIOUR = Object.freeze({
  'moon|saturn': {
    hard: 'When upset, you often tighten up and act more composed than you feel, leaving people unaware you needed support.',
    soft: 'Steady routines give your mood a surprisingly durable anchor during messy weeks.',
  },
  'moon|mars': {
    hard: 'Small irritations flare fast before fading—taking a short pause before answering saves unnecessary fallout.',
    soft: 'When something feels off, you act to fix it quickly instead of sitting passively in frustration.',
  },
  'moon|mercury': {
    hard: 'Your head and your mood do not always agree; over-explaining a feeling can stall simply naming it.',
    soft: 'Writing or talking things through clears emotional fog faster than keeping it bottled up.',
  },
  'moon|venus': {
    hard: 'You can agree quickly to keep things warm, then realise later you sidelined what actually comforted you.',
    soft: 'Ease and sincerity matter deeply—creating a calm space resets your energy almost immediately.',
  },
  'moon|jupiter': {
    hard: 'In a good mood you promise more than your energy can comfortably carry later.',
    soft: 'Perspective returns faster for you than for most people after a rough afternoon.',
  },
  'moon|sun': {
    hard: 'What you want to prove outwardly and what actually calms you privately pull in opposite directions at times.',
    soft: 'Your instincts and your deliberate choices usually point roughly the same way.',
  },
  'moon|pluto': {
    hard: 'You rarely let go of an unresolved slight easily; trust rebuilds slowly once questioned.',
    soft: 'Hard conversations clear the air for you better than polite surface reassurance.',
  },
  'moon|uranus': {
    hard: 'Feeling boxed in emotionally makes you pull away suddenly just to catch your breath.',
    soft: 'A small change of scene resets your mood faster than forcing stillness.',
  },
  'moon|neptune': {
    hard: 'It is easy to give someone the benefit of the doubt longer than the facts support.',
    soft: 'Music, quiet nights, or stepping outside restores clarity surprisingly fast.',
  },
  'mars|venus': {
    hard: 'What draws you in and how you chase it do not always run at the same speed, creating sharp hot-and-cold moments.',
    soft: 'Warmth and directness sit side by side—you rarely leave people guessing whether you care.',
  },
  'saturn|venus': {
    hard: 'You show care through reliability more than easy warmth, and can hold back affection while testing whether trust lasts.',
    soft: 'Once you care about someone, your loyalty stays unusually steady over long stretches.',
  },
  'mars|saturn': {
    hard: 'Part of you wants to push ahead immediately while another hits the brakes hard—watch for frustration piling up in silence.',
    soft: 'When you commit to a demanding task, you outlast bursts of frantic effort easily.',
  },
  'mercury|saturn': {
    hard: 'You edit your own ideas harshly before speaking, sometimes talking yourself out of sharing good instincts.',
    soft: 'You turn complicated topics into clear, practical plans without unnecessary filler.',
  },
  'mercury|mars': {
    hard: 'Blunt replies slip out faster when tired—slowing down by five seconds keeps debates constructive.',
    soft: 'You cut through vague discussions and push plans toward a real decision quickly.',
  },
  'saturn|sun': {
    hard: 'You hold yourself to stricter standards than you would ever apply to a friend, rarely feeling fully "done" proving yourself.',
    soft: 'Quiet discipline builds credibility for you over time without needing loud self-promotion.',
  },
  'jupiter|sun': {
    hard: 'Saying yes to exciting scope comes easily—leaving less room for finishing the slower middle stretch.',
    soft: 'Optimism helps you bounce back quickly and spot larger options when others get stuck in minutiae.',
  },
});

function getSpecificAspectNote(asp) {
  if (!asp) return null;
  const key = [asp.bodyAId, asp.bodyBId].sort().join('|');
  const entry = ASPECT_BEHAVIOUR[key];
  if (!entry) return null;
  if (asp.aspectId === 'square' || asp.aspectId === 'opposition') return entry.hard;
  if (asp.aspectId === 'trine' || asp.aspectId === 'sextile') return entry.soft;
  return entry.hard; // conjunction blends intensity similarly
}

/**
 * Generates a sharp, non-repetitive, genuinely differentiated deep natal report.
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

  const motifs = createMotifTracker();
  const findings = [];

  // 1. Core Identity: lead with Sun × Moon combination (when reliable) + Sun sign nuance + Rising
  const sunMoonKey = !moon.signUncertain ? `${sun.sign.element}-${moon.sign.element}` : null;
  const opener = sunMoonKey ? SUN_MOON_OPENERS[sunMoonKey] : SUN_CORE_INTERPRETATIONS[sun.signId];
  const sunDetail = sunMoonKey
    ? SUN_CORE_INTERPRETATIONS[sun.signId].split('. ')[1]
      ? `${SUN_CORE_INTERPRETATIONS[sun.signId].split('. ')[1].replace(/\.$/, '')}.`
      : null
    : null;

  if (sun.house) motifs.claim(`house-${sun.house}`);
  const rulerFocus =
    chartRuler && !chartRuler.signUncertain && chartRuler.house && motifs.claim(`house-${chartRuler.house}`)
      ? `Over time, your energy keeps pulling back toward ${HOUSE_THEMES[chartRuler.house]}.`
      : null;

  const risingContrast =
    ascendant && ascendant.sign.element !== sun.sign.element
      ? `Others often catch ${withArticle(
          `${ascendant.sign.element.toLowerCase()}-style`
        )} first impression before they see what actually drives you.`
      : null;

  const corePersonality = dedupeSentences([
    opener,
    sunDetail,
    ascendant ? RISING_INTERPRETATIONS[ascendant.signId] : null,
    risingContrast,
    rulerFocus,
  ]);

  findings.push({
    id: 'core_identity',
    category: 'Core Identity',
    title: 'Core Personality',
    observation: `Sun in ${sun.signName} (${sun.formattedDegree}${sun.house ? `, H${sun.house}` : ''})${
      ascendant ? ` · ASC ${ascendant.signName} (${ascendant.formattedDegree})` : ' · ASC unavailable'
    }${sect ? ` · ${sect} sect` : ''}`,
    interpretation: corePersonality,
    supportingFactors: [
      `Sun ${sun.formattedDegree} ${sun.signName}${sun.house ? ` (H${sun.house})` : ''}`,
      !moon.signUncertain ? `Moon ${moon.formattedDegree} ${moon.signName}` : 'Moon uncertain',
      ascendant ? `ASC ${ascendant.formattedDegree} ${ascendant.signName}` : 'ASC omitted (unknown birth time)',
      chartRuler && !chartRuler.signUncertain
        ? `Chart ruler ${chartRuler.name} in ${chartRuler.signName}${chartRuler.house ? ` (H${chartRuler.house})` : ''}`
        : null,
    ].filter(Boolean),
    confidence: timeUnknown ? 'moderate' : 'high',
    limitations: timeUnknown
      ? 'Add your birth time to unlock how you come across to others and which life areas stand out most.'
      : chart.angles?.highLatitudeWarning
      ? chart.angles.highLatitudeNote
      : null,
  });

  // 2. Emotional Habits: Moon sign + specific Moon aspect behaviour (no generic template!)
  const moonAspects = chart.aspects
    .filter((a) => (a.bodyAId === 'moon' || a.bodyBId === 'moon') && a.orb <= 5)
    .sort((a, b) => a.orb - b.orb);
  const specificMoonAsp = moonAspects.map(getSpecificAspectNote).find(Boolean) || null;
  if (specificMoonAsp) motifs.claim(`asp-${moonAspects[0].id}`);

  const emotionalTendencies = moon.signUncertain
    ? 'Your birth time is needed to pin down your exact emotional style, because the pattern shifted during your birth date.'
    : dedupeSentences([
        MOON_EMOTIONAL_INTERPRETATIONS[moon.signId],
        specificMoonAsp,
        !specificMoonAsp && moon.house && motifs.claim(`house-${moon.house}`)
          ? `Emotional calm ties closely to ${HOUSE_THEMES[moon.house]}.`
          : null,
      ]);

  findings.push({
    id: 'emotional_world',
    category: 'Emotional Life',
    title: 'Emotional Habits',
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
      ? 'Add exact birth time to resolve.'
      : moon.approximate
      ? 'Without birth time, emotional nuance is approximate.'
      : null,
  });

  // 3. Mind & Communication
  const mercAspects = chart.aspects
    .filter((a) => (a.bodyAId === 'mercury' || a.bodyBId === 'mercury') && a.orb <= 5)
    .sort((a, b) => a.orb - b.orb);
  const specificMercAsp = mercAspects.map(getSpecificAspectNote).find(Boolean) || null;

  const communicationStyle = mercury.signUncertain
    ? 'Add your birth time to pinpoint your communication style accurately.'
    : dedupeSentences([
        MERCURY_COMMUNICATION[mercury.signId],
        mercury.retrograde
          ? 'You often test ideas privately in your own head before saying them out loud, editing as you go.'
          : null,
        specificMercAsp,
        !specificMercAsp && mercury.house && motifs.claim(`house-${mercury.house}`)
          ? `Your curiosity gravitates naturally toward ${HOUSE_THEMES[mercury.house]}.`
          : null,
      ]);

  findings.push({
    id: 'communication',
    category: 'Mind & Dialogue',
    title: 'How You Think & Speak',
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

  // 4. Love & Relationships (Venus + Mars + specific aspect note)
  const vmAspects = chart.aspects
    .filter(
      (a) =>
        (a.bodyAId === 'venus' ||
          a.bodyBId === 'venus' ||
          a.bodyAId === 'mars' ||
          a.bodyBId === 'mars') &&
        a.orb <= 5
    )
    .sort((a, b) => a.orb - b.orb);
  const specificVmAsp = vmAspects.map(getSpecificAspectNote).find(Boolean) || null;
  const vmContrast =
    !specificVmAsp &&
    venus &&
    mars &&
    !venus.signUncertain &&
    !mars.signUncertain &&
    venus.sign.element !== mars.sign.element
      ? `What draws you in and how you pursue it run on different speeds—mixing patience with sudden urgency.`
      : null;

  const loveAndRelationships = venus.signUncertain
    ? 'Add your birth time to confirm your relationship style accurately.'
    : dedupeSentences([
        VENUS_LOVE[venus.signId],
        venus.retrograde
          ? 'You take longer than most to decide who truly fits your values, preferring quiet certainty over rushing.'
          : null,
        specificVmAsp || vmContrast,
      ]);

  findings.push({
    id: 'love_and_drive',
    category: 'Relationships & Drive',
    title: 'Love & Relationships',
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

  // 5. Work & Direction (MC/Sun + Saturn + Jupiter)
  const sunSatAsp = chart.aspects.find(
    (a) =>
      ((a.bodyAId === 'sun' && a.bodyBId === 'saturn') ||
        (a.bodyAId === 'saturn' && a.bodyBId === 'sun')) &&
      a.orb <= 5
  );
  const careerAndAmbition = dedupeSentences([
    mc ? CAREER_THEMES[mc.signId] : CAREER_THEMES[sun.signId],
    sunSatAsp ? getSpecificAspectNote(sunSatAsp) : null,
    !sunSatAsp && !saturn.signUncertain && saturn.house && motifs.claim(`house-${saturn.house}`)
      ? `You may feel heavier pressure around ${HOUSE_THEMES[saturn.house]} than others seem to, taking results seriously.`
      : !saturn.signUncertain && saturn.retrograde
      ? 'You hold work to strict private standards before letting anyone else see it.'
      : null,
    !jupiter.signUncertain && jupiter.house && motifs.claim(`house-${jupiter.house}`)
      ? `Opportunities widen most when you lean into ${HOUSE_THEMES[jupiter.house]}.`
      : null,
  ]);

  findings.push({
    id: 'career_growth',
    category: 'Vocation & Structure',
    title: 'Work & Direction',
    observation: `${mc ? `MC ${mc.signName} (${mc.formattedDegree}) · ` : ''}Jupiter ${jupiter.signName} · Saturn ${saturn.signName}`,
    interpretation: careerAndAmbition,
    supportingFactors: [
      mc ? `MC ${mc.formattedDegree} ${mc.signName}` : 'MC omitted (unknown birth time)',
      `Jupiter ${jupiter.formattedDegree} ${jupiter.signName}${jupiter.house ? ` (H${jupiter.house})` : ''}`,
      `Saturn ${saturn.formattedDegree} ${saturn.signName}${saturn.house ? ` (H${saturn.house})` : ''}`,
    ],
    confidence: timeUnknown ? 'moderate' : 'high',
    limitations: timeUnknown ? 'Exact career direction needs your birth time.' : null,
  });

  // 6. Outer Generational Currents
  const outerParts = [
    uranus.house && motifs.claim(`outer-${uranus.house}`)
      ? `You push back against stale rules around ${HOUSE_THEMES[uranus.house]}.`
      : null,
    neptune.house && motifs.claim(`outer-${neptune.house}`)
      ? `Keep expectations grounded around ${HOUSE_THEMES[neptune.house]}.`
      : null,
    pluto.house && motifs.claim(`outer-${pluto.house}`)
      ? `Real turning points tend to reshape ${HOUSE_THEMES[pluto.house]}.`
      : null,
  ].filter(Boolean);

  findings.push({
    id: 'outer_planets',
    category: 'Long-Term Themes',
    title: 'Broader Life Currents',
    observation: `Uranus ${uranus.signName} · Neptune ${neptune.signName} · Pluto ${pluto.signName}`,
    interpretation:
      outerParts.length > 0
        ? outerParts.join(' ')
        : 'Broader generational patterns stay in the background; add your birth time to see where they land personally.',
    supportingFactors: [
      `Uranus ${uranus.formattedDegree} ${uranus.signName}${uranus.house ? ` (H${uranus.house})` : ''}`,
      `Neptune ${neptune.formattedDegree} ${neptune.signName}${neptune.house ? ` (H${neptune.house})` : ''}`,
      `Pluto ${pluto.formattedDegree} ${pluto.signName}${pluto.house ? ` (H${pluto.house})` : ''}`,
    ],
    confidence: timeUnknown ? 'moderate' : 'high',
    limitations: 'Generational signs add personal detail mainly when birth time is known.',
  });

  // 7. Growth Direction (Mean Lunar Nodes)
  let nodesSummary = null;
  if (nodes?.northNode && nodes?.southNode) {
    nodesSummary = `Growth stretches you out of familiar habits built around ${nodes.southNode.sign.keyword} toward newer ground rooted in ${nodes.northNode.sign.keyword}.`;
    findings.push({
      id: 'lunar_nodes',
      category: 'Growth Axis',
      title: 'Where You Are Stretching',
      observation: `North Node ${nodes.northNode.signName} (${nodes.northNode.formattedDegree}) · South Node ${nodes.southNode.signName} (${nodes.southNode.formattedDegree})`,
      interpretation: nodesSummary,
      supportingFactors: [
        `Mean North Node ${nodes.northNode.formattedDegree} ${nodes.northNode.signName}`,
        `Mean South Node ${nodes.southNode.formattedDegree} ${nodes.southNode.signName}`,
      ],
      confidence: 'high',
      limitations: null,
    });
  }

  // 8. Part of Fortune
  let fortuneSummary = null;
  if (partOfFortune) {
    fortuneSummary = `Day-to-day satisfaction clicks more easily when you make space for ${partOfFortune.sign.keyword}.`;
    findings.push({
      id: 'part_of_fortune',
      category: 'Everyday Ease',
      title: 'What Restores Momentum',
      observation: `Part of Fortune in ${partOfFortune.signName} (${partOfFortune.formattedDegree}) · ${partOfFortune.sect} chart`,
      interpretation: fortuneSummary,
      supportingFactors: [partOfFortune.formula],
      confidence: 'high',
      limitations: null,
    });
  }

  // Distinct Strengths / Challenges / Growth (avoid echoing earlier aspect notes verbatim!)
  const unusedSoftAsp = chart.aspects.find(
    (a) =>
      (a.aspectId === 'trine' || a.aspectId === 'sextile') &&
      !motifs.has(`asp-${a.id}`) &&
      getSpecificAspectNote(a)
  );
  const unusedHardAsp = chart.aspects.find(
    (a) =>
      (a.aspectId === 'square' || a.aspectId === 'opposition') &&
      !motifs.has(`asp-${a.id}`) &&
      getSpecificAspectNote(a)
  );

  const modalityStrength =
    dominantModality === 'Cardinal'
      ? 'You are comfortable starting things from scratch instead of waiting for clear blueprints.'
      : dominantModality === 'Fixed'
      ? 'Once committed, you outlast trends and hold steady when others lose focus.'
      : 'You adjust plans quickly when facts change instead of clinging to sunk costs.';

  const strengths = [
    ELEMENT_STRENGTHS[dominantElement],
    modalityStrength,
    unusedSoftAsp ? getSpecificAspectNote(unusedSoftAsp) : null,
  ].filter(Boolean);

  const challenges = [
    lightestElement !== dominantElement
      ? `When tired, you tend to under-use your ${lightestElement.toLowerCase()}-style balance.`
      : 'Evenly spread traits can pull you across too many priorities when direction stays vague.',
    unusedHardAsp ? getSpecificAspectNote(unusedHardAsp) : null,
  ].filter(Boolean);

  const growthSuggestions = [
    ELEMENT_GROWTH[lightestElement],
    ascendant && !moon.signUncertain && ascendant.sign.element !== moon.sign.element
      ? 'Notice the gap between how composed you appear outside and what actually helps you recharge.'
      : 'Pick one steady priority rather than scattering energy across too many half-starts.',
    nodes?.northNode
      ? `Lean deliberately toward ${nodes.northNode.sign.keyword} even when old habits feel safer.`
      : null,
  ].filter(Boolean);

  const dailyInsights = [
    `Anchor your day around one clear choice tied to ${sun.sign.keyword}.`,
    moon.signUncertain
      ? 'Keep plans gentle until your emotional rhythm feels settled.'
      : MOON_EMOTIONAL_INTERPRETATIONS[moon.signId].split('.')[0] + '.',
    mercury.signUncertain
      ? 'Double-check written details before hitting send.'
      : MERCURY_COMMUNICATION[mercury.signId].split(';')[0].split('.')[0] + '.',
  ];

  const sectSummary = sect
    ? `${sect === 'diurnal' ? 'Day' : 'Night'} chart`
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
    corePersonality,
    emotionalTendencies,
    communicationStyle,
    loveAndRelationships,
    careerAndAmbition,
    strengths,
    challenges,
    growthSuggestions,
    dailyInsights,
    disclaimer:
      'Calculated locally on your device using tropical astrology. Offered for personal reflection, not scientific personality testing or guaranteed prediction.',
  };
}
