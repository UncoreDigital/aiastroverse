import { TAROT_MAJOR_GU, TAROT_MAJOR_HI } from './tarotMajor.js';
import { TAROT_MINOR_GU } from './tarotMinorGu.js';
import { TAROT_MINOR_HI } from './tarotMinorHi.js';

const ALL_GU = Object.freeze({ ...TAROT_MAJOR_GU, ...TAROT_MINOR_GU });
const ALL_HI = Object.freeze({ ...TAROT_MAJOR_HI, ...TAROT_MINOR_HI });

export function localizeTarotCard(card, lang = 'en') {
  if (!card || lang === 'en') return card;
  const map = lang === 'gu' ? ALL_GU : lang === 'hi' ? ALL_HI : null;
  const tuple = map?.[card.id];
  if (!tuple) return card;
  return {
    ...card,
    name: tuple[0],
    uprightMeaning: tuple[1],
    reflection: tuple[2],
    affirmation: tuple[3],
  };
}
