export const SIGN_NAMES = Object.freeze({
  en: {
    aries: 'Aries', taurus: 'Taurus', gemini: 'Gemini', cancer: 'Cancer',
    leo: 'Leo', virgo: 'Virgo', libra: 'Libra', scorpio: 'Scorpio',
    sagittarius: 'Sagittarius', capricorn: 'Capricorn', aquarius: 'Aquarius', pisces: 'Pisces',
  },
  gu: {
    aries: 'મેષ', taurus: 'વૃષભ', gemini: 'મિથુન', cancer: 'કર્ક',
    leo: 'સિંહ', virgo: 'કન્યા', libra: 'તુલા', scorpio: 'વૃશ્ચિક',
    sagittarius: 'ધન', capricorn: 'મકર', aquarius: 'કુંભ', pisces: 'મીન',
  },
  hi: {
    aries: 'मेष', taurus: 'वृषभ', gemini: 'मिथुन', cancer: 'कर्क',
    leo: 'सिंह', virgo: 'कन्या', libra: 'तुला', scorpio: 'वृश्चिक',
    sagittarius: 'धनु', capricorn: 'मकर', aquarius: 'कुंभ', pisces: 'मीन',
  },
});

export const ELEMENT_NAMES = Object.freeze({
  en: { Fire: 'Fire', Earth: 'Earth', Air: 'Air', Water: 'Water' },
  gu: { Fire: 'અગ્નિ', Earth: 'પૃથ્વી', Air: 'વાયુ', Water: 'જળ' },
  hi: { Fire: 'अग्नि', Earth: 'पृथ्वी', Air: 'वायु', Water: 'जल' },
});

export const MODALITY_NAMES = Object.freeze({
  en: { Cardinal: 'Cardinal', Fixed: 'Fixed', Mutable: 'Mutable' },
  gu: { Cardinal: 'ચર', Fixed: 'સ્થિર', Mutable: 'દ્વિસ્વભાવ' },
  hi: { Cardinal: 'चर', Fixed: 'स्थिर', Mutable: 'द्विस्वभाव' },
});

export const PLANET_NAMES = Object.freeze({
  en: {
    sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars',
    jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto',
    north_node: 'North Node', south_node: 'South Node', part_of_fortune: 'Part of Fortune',
  },
  gu: {
    sun: 'સૂર્ય', moon: 'ચંદ્ર', mercury: 'બુધ', venus: 'શુક્ર', mars: 'મંગળ',
    jupiter: 'ગુરુ', saturn: 'શનિ', uranus: 'યુરેનસ', neptune: 'નેપ્ચ્યુન', pluto: 'પ્લુટો',
    north_node: 'રાહુ (North Node)', south_node: 'કેતુ (South Node)', part_of_fortune: 'ભાગ્ય બિંદુ',
  },
  hi: {
    sun: 'सूर्य', moon: 'चंद्र', mercury: 'बुध', venus: 'शुक्र', mars: 'मंगल',
    jupiter: 'गुरु', saturn: 'शनि', uranus: 'यूरेनस', neptune: 'नेपच्यून', pluto: 'प्लूटो',
    north_node: 'राहु (North Node)', south_node: 'केतु (South Node)', part_of_fortune: 'भाग्य बिंदु',
  },
});

export function getModalityLabel(mod, lang = 'en') {
  return MODALITY_NAMES[lang]?.[mod] || mod;
}

export function getPlanetLabel(planetId, fallback, lang = 'en') {
  if (lang === 'en') return fallback || PLANET_NAMES.en[planetId] || planetId;
  return PLANET_NAMES[lang]?.[planetId] || fallback || planetId;
}

export const RASHI_NAMES = Object.freeze({
  en: {
    mesha: 'Mesha', vrishabha: 'Vrishabha', mithuna: 'Mithuna', karka: 'Karka',
    simha: 'Simha', kanya: 'Kanya', tula: 'Tula', vrishchika: 'Vrishchika',
    dhanu: 'Dhanu', makara: 'Makara', kumbha: 'Kumbha', meena: 'Meena',
  },
  gu: {
    mesha: 'મેષ', vrishabha: 'વૃષભ', mithuna: 'મિથુન', karka: 'કર્ક',
    simha: 'સિંહ', kanya: 'કન્યા', tula: 'તુલા', vrishchika: 'વૃશ્ચિક',
    dhanu: 'ધન', makara: 'મકર', kumbha: 'કુંભ', meena: 'મીન',
  },
  hi: {
    mesha: 'मेष', vrishabha: 'वृषभ', mithuna: 'मिथुन', karka: 'कर्क',
    simha: 'सिंह', kanya: 'कन्या', tula: 'तुला', vrishchika: 'वृश्चिक',
    dhanu: 'धनु', makara: 'मकर', kumbha: 'कुंभ', meena: 'मीन',
  },
});

export const GRAHA_NAMES = Object.freeze({
  en: { sun: 'Sun', moon: 'Moon', mars: 'Mars', mercury: 'Mercury', jupiter: 'Jupiter', venus: 'Venus', saturn: 'Saturn', rahu: 'Rahu', ketu: 'Ketu' },
  gu: { sun: 'સૂર્ય', moon: 'ચંદ્ર', mars: 'મંગળ', mercury: 'બુધ', jupiter: 'ગુરુ', venus: 'શુક્ર', saturn: 'શનિ', rahu: 'રાહુ', ketu: 'કેતુ' },
  hi: { sun: 'सूर्य', moon: 'चंद्र', mars: 'मंगल', mercury: 'बुध', jupiter: 'गुरु', venus: 'शुक्र', saturn: 'शनि', rahu: 'राहु', ketu: 'केतु' },
});

export function getSignLabel(signId, lang = 'en') {
  return SIGN_NAMES[lang]?.[signId] || SIGN_NAMES.en[signId] || signId;
}

export function getElementLabel(el, lang = 'en') {
  return ELEMENT_NAMES[lang]?.[el] || el;
}

export function getRashiLabel(rashiId, lang = 'en') {
  return RASHI_NAMES[lang]?.[rashiId] || RASHI_NAMES.en[rashiId] || rashiId;
}

export function getGrahaLabel(grahaId, lang = 'en') {
  return GRAHA_NAMES[lang]?.[grahaId] || GRAHA_NAMES.en[grahaId] || grahaId;
}
