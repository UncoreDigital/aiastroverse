import {
  CAREER_THEMES,
  ELEMENT_GROWTH,
  ELEMENT_STRENGTHS,
  MERCURY_COMMUNICATION,
  MOON_EMOTIONAL_INTERPRETATIONS,
  RISING_INTERPRETATIONS,
  SUN_CORE_INTERPRETATIONS,
  VENUS_LOVE,
} from '../data/birthChartInterpretations.js';

/**
 * Composes a genuinely placement-driven personal interpretation report from a
 * calculated natal chart. Never fabricates Rising/house text when birth time
 * is unknown or Moon sign text if the Moon changed signs during the birth day.
 */
export function buildPersonalizedReport(chart) {
  const { sun, moon, ascendant } = chart.bigThree;
  const mercury = chart.placementMap.mercury;
  const venus = chart.placementMap.venus;
  const mars = chart.placementMap.mars;
  const saturn = chart.placementMap.saturn;
  const mc = chart.angles?.midheaven ?? null;

  const { elements, modalities } = chart.balance;
  const sortedElements = Object.entries(elements).sort((a, b) => b[1] - a[1]);
  const dominantElement = sortedElements[0][0];
  const lightestElement = sortedElements[sortedElements.length - 1][0];

  const sortedModalities = Object.entries(modalities).sort((a, b) => b[1] - a[1]);
  const dominantModality = sortedModalities[0][0];

  const corePersonality = [
    SUN_CORE_INTERPRETATIONS[sun.signId],
    ascendant
      ? `With ${ascendant.signName} rising (${ascendant.formattedDegree}), ${RISING_INTERPRETATIONS[ascendant.signId]}`
      : 'Your Ascendant (Rising sign) is omitted because your birth time is unknown; adding your exact birth time unlocks how your outward style shapes first impressions.',
  ].join(' ');

  const emotionalTendencies = moon.signUncertain
    ? `Because birth time is unknown and the Moon moved between ${moon.possibleSigns.join(
        ' and '
      )} on your birth date, your exact Moon sign cannot be confirmed without a birth time. In brief, ${
        moon.possibleSigns[0]
      } Moon tends toward ${moon.possibleSigns[0]} themes while ${
        moon.possibleSigns[1]
      } Moon leans toward ${moon.possibleSigns[1]} emotional rhythms—adding your birth time pinpoints the exact sign.`
    : MOON_EMOTIONAL_INTERPRETATIONS[moon.signId];

  const communicationStyle = mercury.signUncertain
    ? `Mercury moved between ${mercury.possibleSigns.join(
        ' and '
      )} on your birth date, so exact communication nuance depends on birth time.`
    : `${MERCURY_COMMUNICATION[mercury.signId]}${
        mercury.retrograde
          ? ' Because Mercury was retrograde at birth, you may refine ideas internally before sharing them aloud.'
          : ''
      }`;

  const loveAndRelationships = venus.signUncertain
    ? `Venus shifted between ${venus.possibleSigns.join(
        ' and '
      )} on your birth date, so exact Venus sign themes depend on birth time.`
    : `${VENUS_LOVE[venus.signId]}${
        mars && !mars.signUncertain
          ? ` Paired with Mars in ${mars.signName}, your style of pursuing desire blends ${venus.sign.element.toLowerCase()} affection with ${mars.sign.element.toLowerCase()} drive.`
          : ''
      }`;

  const careerAndAmbition = mc
    ? `Your Midheaven (MC) in ${mc.signName} highlights ${CAREER_THEMES[mc.signId]} Saturn in ${saturn.signName} adds disciplined growth around ${saturn.sign.keyword}.`
    : `Your Midheaven and 10th house require an exact birth time. Based on your birth date alone, Sun in ${sun.signName} and Saturn in ${saturn.signName} point toward ${CAREER_THEMES[sun.signId]}`;

  const strengths = [
    `Dominant ${dominantElement} emphasis (${elements[dominantElement]} placements): ${ELEMENT_STRENGTHS[dominantElement]}`,
    `Dominant ${dominantModality} modality (${modalities[dominantModality]} placements) shapes how you initiate, sustain, or adapt plans.`,
    `Sun in ${sun.signName} supports natural gifts tied to ${sun.sign.keyword}.`,
  ];

  const tenseAspect = chart.aspects.find(
    (a) => a.aspectId === 'square' || a.aspectId === 'opposition'
  );

  const challenges = [
    lightestElement !== dominantElement
      ? `Lighter ${lightestElement} emphasis (${elements[lightestElement]} placements) can mean deliberately practising ${lightestElement.toLowerCase()}-element balance during busy seasons.`
      : 'Strongly balanced elements can occasionally pull attention in several competing directions at once.',
    tenseAspect
      ? `Your natal ${tenseAspect.bodyA} ${tenseAspect.aspectName.toLowerCase()} ${tenseAspect.bodyB} (orb ${tenseAspect.orb}°) highlights productive tension between two distinct drives—patience turns this friction into mastery.`
      : `Balancing ${sun.sign.element} confidence with quieter listening helps keep everyday decisions harmonious.`,
  ];

  const growthSuggestions = [
    ELEMENT_GROWTH[lightestElement],
    ascendant
      ? `Honour your ${ascendant.signName} Rising by letting first steps feel natural to your pace while checking in with your ${
          moon.signUncertain ? 'inner emotional rhythm' : `${moon.signName} Moon`
        }.`
      : `Return to simple check-ins that align your ${sun.signName} goals with daily rest and curiosity.`,
  ];

  const dailyInsights = [
    `Today's focus shaped by your natal Sun in ${sun.signName}: lean into ${sun.sign.keyword} on one meaningful priority.`,
    moon.signUncertain
      ? `Your Moon placement spans ${moon.possibleSigns.join(' / ')} on your birth date—favour calm reflection until you confirm your exact birth time.`
      : `Emotional check-in (natal Moon in ${moon.signName}): ${MOON_EMOTIONAL_INTERPRETATIONS[moon.signId].split('.')[0]}.`,
    mercury.signUncertain
      ? 'Keep conversations patient and clarify details twice when messages move quickly.'
      : `Communication tip (natal Mercury in ${mercury.signName}): ${MERCURY_COMMUNICATION[mercury.signId].split('—')[0]}.`,
  ];

  return {
    dominantElement,
    lightestElement,
    dominantModality,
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
      'Natal chart interpretations are presented as a traditional astrological framework for reflection and entertainment, not scientifically established personality analysis or prediction.',
  };
}
