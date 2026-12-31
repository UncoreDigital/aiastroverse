/**
 * Structured Traditional Vedic (Parashari Jyotish) Interpretation Engine.
 *
 * Strictly separates:
 *   - `fact`: astronomically calculated sidereal chart placement / Dasha / Gochar
 *   - `meaning`: traditional Jyotish symbolism for personal reflection
 *
 * Zero Western tropical terminology, zero orb-based Western aspects, zero fear-based
 * or guaranteed predictions.
 */

import { BHAVA_THEMES, GRAHA_BY_ID } from '../calculations/vedicConstants.js';

const GRAHA_THEMES = Object.freeze({
  sun: 'vitality, clarity, dharma & leadership',
  moon: 'mind (Manas), emotional steadiness & nourishment',
  mars: 'initiative, courage, energy & disciplined action',
  mercury: 'intellect (Buddhi), speech, craft & adaptability',
  jupiter: 'wisdom, growth, teachers & protective grace',
  venus: 'harmony, relationships, beauty & comfort',
  saturn: 'patience, structure, duty & long-term mastery',
  rahu: 'ambition, curiosity toward the unfamiliar & worldly exploration',
  ketu: 'detachment, discernment, quiet insight & past familiarity',
});

export const VEDIC_DISCLAIMER =
  'Sidereal positions (Lahiri / Chitrapaksha ayanamsa), D1, D9, Vimshottari Dasha, and Gochar transits are calculated locally offline. Interpretations reflect traditional Parashari Jyotish for self-reflection and entertainment—not scientific predictions or medical, legal, or financial advice.';

/**
 * Generates structured traditional Jyotish interpretations strictly from calculated
 * D1, D9, Vimshottari Dasha, and Gochar objects.
 */
export function buildVedicInterpretation({ d1, d9, dasha, gochar }) {
  if (!d1?.grahas?.length) return null;

  const sections = [];
  const limitations = [];

  if (d1.meta?.timeUnknown) {
    limitations.push(
      'Birth time is unknown: Lagna, Bhavas, Lagna lord, D9 Lagna, and Gochar-from-Lagna are omitted.'
    );
  }
  if (d1.grahaMap?.moon?.rashiUncertain) {
    limitations.push(
      `Moon crossed between ${d1.grahaMap.moon.possibleRashis.join(' and ')} on the birth date; Janma Rashi and Gochar-from-Moon are omitted.`
    );
  } else if (d1.grahaMap?.moon?.approximate) {
    limitations.push(
      'Without birth time, Moon degree uses local noon (~±6.6°); Nakshatra, Dasha dates, and D9 Moon are approximate.'
    );
  }

  // 1. Lagna & Lagna Lord (only when birth time is reliable)
  if (d1.lagna && d1.lagnaLord) {
    const ll = d1.lagnaLord;
    sections.push({
      id: 'lagna',
      title: 'Lagna & Lagna Lord',
      fact: `Lagna in ${d1.lagna.rashiLabel} (${d1.lagna.formattedDegree}), ${d1.lagna.nakshatra.formatted}. Lagna lord ${ll.shortName} sits in ${ll.rashiLabel}, House ${ll.house}${ll.retrograde ? ' (Vakri)' : ''} · ${ll.dignity.label}.`,
      meaning: `Traditionally, ${d1.lagna.rashiSanskrit} Lagna frames your approach to life around ${d1.lagna.rashi.element.toLowerCase()} expression. With Lagna lord ${ll.shortName} placed in ${BHAVA_THEMES[ll.house].sanskrit} (${BHAVA_THEMES[ll.house].theme}), overall life momentum often centres on ${GRAHA_THEMES[ll.id]}.`,
    });
  }

  // 2. Janma Rashi & Nakshatra (Moon)
  const moon = d1.grahaMap.moon;
  if (moon && !moon.rashiUncertain) {
    const nakNote = moon.nakshatraUncertain
      ? `Moon crossed between ${moon.possibleNakshatras.join(' and ')} on the birth date; exact Nakshatra requires birth time.`
      : `Janma Nakshatra ${moon.nakshatra.name} (Pada ${moon.nakshatra.pada}), ruled by ${GRAHA_BY_ID[moon.nakshatra.lord].shortName} (${moon.nakshatra.symbol}), traditionally highlights ${moon.nakshatra.quality}.`;

    sections.push({
      id: 'chandra',
      title: 'Janma Rashi & Nakshatra',
      fact: `Chandra (Moon) in ${moon.rashiLabel} (${moon.formattedDegree})${moon.house ? `, House ${moon.house}` : ''}${moon.approximate ? ' · noon approx.' : ''}.`,
      meaning: `In Jyotish, the Moon represents the mind (Manas) and everyday emotional rhythm. ${moon.rashiSanskrit} shapes how you process experience, while ${nakNote}`,
    });
  }

  // 3. Notable Graha Dignities & Vargottama
  const strong = d1.grahas.filter(
    (g) =>
      g.dignity &&
      (g.dignity.status === 'exalted' ||
        g.dignity.status === 'own_sign' ||
        g.dignity.status === 'debilitated')
  );
  if (strong.length > 0 || d9?.vargottamaGrahas?.length > 0) {
    const factParts = strong.map(
      (g) => `${g.shortName} in ${g.rashiSanskrit} (${g.dignity.label})`
    );
    if (d9?.vargottamaGrahas?.length > 0) {
      factParts.push(`Vargottama (same sign in D1 & D9): ${d9.vargottamaGrahas.join(', ')}`);
    }
    sections.push({
      id: 'dignity',
      title: 'Planetary Dignity & Navamsa Highlights',
      fact: factParts.join(' · '),
      meaning:
        'Exalted (Uccha), own-sign (Swakshetra), and Vargottama Grahas traditionally act with steadier clarity in their respective themes, while debilitated (Neecha) placements invite patience, conscious craft, and supportive routines.',
    });
  }

  // 4. Current Vimshottari Dasha & Antardasha
  if (dasha?.available && dasha.currentMahadasha) {
    const md = dasha.currentMahadasha;
    const ad = dasha.currentAntardasha;
    sections.push({
      id: 'dasha',
      title: 'Active Vimshottari Dasha',
      fact: `${md.lordName} Mahadasha (${md.startIso} → ${md.endIso})${
        ad ? ` · ${ad.lordName} Antardasha (${ad.startIso} → ${ad.endIso})` : ''
      }${dasha.approximate ? ' (approx., no birth time)' : ''}.`,
      meaning: `Current planetary chapter highlights ${GRAHA_THEMES[md.lordId]}${
        ad ? `, coloured day-to-day by ${ad.lordName} themes (${GRAHA_THEMES[ad.lordId]})` : ''
      }.`,
    });
  } else if (dasha && !dasha.available) {
    limitations.push(dasha.reason);
  }

  // 5. Today's Vedic Gochar (Sidereal Transits)
  if (gochar) {
    const { saturn, jupiter, rahu, ketu, moon: trMoon } = gochar.majorTransits;
    const factParts = [
      saturn && `Shani in ${saturn.rashiSanskrit}${saturn.houseFromMoon ? ` (H${saturn.houseFromMoon} from Moon)` : ''}`,
      jupiter && `Guru in ${jupiter.rashiSanskrit}${jupiter.houseFromMoon ? ` (H${jupiter.houseFromMoon} from Moon)` : ''}`,
      rahu && `Rahu in ${rahu.rashiSanskrit} / Ketu in ${ketu.rashiSanskrit}`,
      trMoon && `Chandra in ${trMoon.rashiSanskrit}${trMoon.houseFromMoon ? ` (H${trMoon.houseFromMoon} from Moon)` : ''}`,
    ].filter(Boolean);

    const meaningParts = [];
    if (gochar.sadeSati?.active === true) {
      meaningParts.push(
        `Sade Sati is active (${gochar.sadeSati.phase})—traditionally framed as a period for patience, disciplined routines, and long-term grounding rather than fear.`
      );
    } else if (gochar.sadeSati?.active === null) {
      meaningParts.push(
        'Sade Sati status cannot be determined without a reliable Janma Rashi (Moon sign).'
      );
    }
    if (gochar.moonTone && trMoon?.houseFromMoon) {
      meaningParts.push(
        `Today's Moon transiting House ${trMoon.houseFromMoon} from your Janma Rashi supports ${gochar.moonTone.note}.`
      );
    }
    if (jupiter?.houseFromMoon) {
      meaningParts.push(
        `Guru transiting House ${jupiter.houseFromMoon} from your Moon brings perspective to ${BHAVA_THEMES[jupiter.houseFromMoon].theme}.`
      );
    }
    if (meaningParts.length === 0) {
      meaningParts.push(
        'Slow-moving sidereal transits (Shani, Guru, Rahu/Ketu) set the broader backdrop; confirm birth time to unlock Gochar-from-Lagna.'
      );
    }

    sections.push({
      id: 'gochar',
      title: "Today's Gochar (Sidereal Transits)",
      fact: `${factParts.join(' · ')} (${gochar.dateKey}, Lahiri ${gochar.ayanamsaFormatted}).`,
      meaning: meaningParts.join(' '),
    });
  }

  return {
    system: 'Vedic (Parashari Jyotish)',
    sections,
    limitations,
    disclaimer: VEDIC_DISCLAIMER,
  };
}
