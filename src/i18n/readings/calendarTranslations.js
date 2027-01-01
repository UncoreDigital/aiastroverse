const MOON_PHASES = {
  gu: {
    'new-moon': { name: 'અમાસ (New Moon)', astronomy: 'ચંદ્ર સૂર્ય અને પૃથ્વીની વચ્ચે હોવાથી તેની સપાટી અંધારી રહે છે.', astrologyNote: 'નવી શરૂઆત માટે એક નાનો અને સાદો સંકલ્પ રાખવાનો સમય.' },
    'waxing-crescent': { name: 'વધતો ચંદ્ર (Crescent)', astronomy: 'સાંજે પશ્ચિમ આકાશમાં પાતળી ચાંદની ધીમે ધીમે વધતી દેખાય છે.', astrologyNote: 'નાના પ્રથમ પગલાં અજમાવવા માટે સારો સમય.' },
    'first-quarter': { name: 'સુદ આઠમ (First Quarter)', astronomy: 'ચંદ્રનો જમણો અડધો ભાગ પ્રકાશિત દેખાય છે.', astrologyNote: 'નાની અડચણો આવે તો પ્લાન થોડો સુધારીને આગળ વધો.' },
    'waxing-gibbous': { name: 'વધતો પૂર્ણિમા તરફનો ચંદ્ર', astronomy: 'પૂનમ પહેલા અડધાથી વધુ ચંદ્ર પ્રકાશિત હોય છે.', astrologyNote: 'ચાલુ કામની નાની વિગતો સુધારીને પૂરું કરો.' },
    'full-moon': { name: 'પૂનમ (Full Moon)', astronomy: 'પૃથ્વી સૂર્ય અને ચંદ્રની વચ્ચે હોવાથી ચંદ્ર પૂરો પ્રકાશિત દેખાય છે.', astrologyNote: 'લાગણીઓ અને બાકી રહેલી વાતો સ્પષ્ટ દેખાય — ઉતાવળા નિર્ણય ટાળો.' },
    'waning-gibbous': { name: 'ઘટતો ચંદ્ર (Waning)', astronomy: 'પૂનમ પછી દર રાત્રે ચંદ્રનો પ્રકાશ ધીમે ધીમે ઓછો થાય છે.', astrologyNote: 'જે શીખ્યા તે સમજો અને દિવસને થોડો હળવો રાખો.' },
    'last-quarter': { name: 'વદ આઠમ (Last Quarter)', astronomy: 'ચંદ્રનો ડાબો અડધો ભાગ પ્રકાશિત દેખાય છે.', astrologyNote: 'નવા કામ કરતા બાકી રહેલા કામ પૂરા કરવા સારા.' },
    'waning-crescent': { name: 'અમાસ પહેલાનો ચંદ્ર', astronomy: 'સવાર પહેલા પૂર્વ આકાશમાં પાતળો ચંદ્ર દેખાય છે.', astrologyNote: 'પૂરતો આરામ લો અને મનને શાંત કરો.' },
  },
  hi: {
    'new-moon': { name: 'अमावस्या (New Moon)', astronomy: 'चाँद सूर्य और पृथ्वी के बीच होता है, इसलिए उसका चेहरा अँधेरा दिखता है।', astrologyNote: 'नई शुरुआत के लिए एक छोटा और साफ़ कदम चुनने का समय।' },
    'waxing-crescent': { name: 'बढ़ता चाँद (Crescent)', astronomy: 'शाम को पश्चिम आकाश में पतला चाँद धीरे-धीरे बड़ा होता है।', astrologyNote: 'छोटे पहले प्रयोग करने के लिए अच्छा समय।' },
    'first-quarter': { name: 'शुक्ल अष्टमी (First Quarter)', astronomy: 'चाँद का दायाँ आधा हिस्सा रोशन दिखता है।', astrologyNote: 'छोटी रुकावट आए तो प्लान थोड़ा सुधारकर आगे बढ़ें।' },
    'waxing-gibbous': { name: 'पूर्णिमा की ओर बढ़ता चाँद', astronomy: 'पूर्णिमा से पहले आधे से ज़्यादा चाँद चमकता है।', astrologyNote: 'चल रहे काम की छोटी कमियाँ ठीक करने का समय।' },
    'full-moon': { name: 'पूर्णिमा (Full Moon)', astronomy: 'पृथ्वी सूर्य और चाँद के बीच होती है, इसलिए पूरा चाँद रोशन दिखता है।', astrologyNote: 'भावनाएँ और अधूरी बातें साफ़ दिखती हैं — जल्दबाज़ फैसले टालें।' },
    'waning-gibbous': { name: 'घटता चाँद (Waning)', astronomy: 'पूर्णिमा के बाद हर रात चाँद की रोशनी कम होती जाती है।', astrologyNote: 'सीखे हुए सबक समेटें और रफ़्तार थोड़ी हल्की रखें।' },
    'last-quarter': { name: 'कृष्ण अष्टमी (Last Quarter)', astronomy: 'चाँद का बायाँ आधा हिस्सा चमकता है।', astrologyNote: 'नए काम शुरू करने से ज़्यादा पुराने काम निपटाना बेहतर है।' },
    'waning-crescent': { name: 'अमावस्या से पहले का चाँद', astronomy: 'सुबह से पहले पूर्व आकाश में पतला चाँद दिखता है।', astrologyNote: 'अच्छा आराम लें और दिमाग़ को खाली रखें।' },
  },
};

const EVENT_COPY = {
  gu: {
    lunar: 'ચંદ્રની મહત્વની તિથિ — દિવસની ગતિ શાંત અને સંતુલિત રાખો.',
    ingress: 'ગ્રહ નવી રાશિમાં જાય છે — આગામી દિવસોમાં પ્રાથમિકતાઓ થોડી બદલાઈ શકે.',
    retrograde: 'આ સમય ધીમે ચાલીને જૂના કામ અને વિગતો ફરીથી તપાસવાનો છે.',
    aspect: 'બે અલગ જરૂરિયાતો વચ્ચે સંતુલન સાધીને નિર્ણય લો.',
    reflection: 'આજે એક કામ ઓછું કરીને મન શાંત રાખો.',
  },
  hi: {
    lunar: 'चाँद की अहम तिथि — दिन की गति शांत और संतुलित रखें।',
    ingress: 'ग्रह नई राशि में जा रहा है — आने वाले दिनों में प्राथमिकताएँ बदल सकती हैं।',
    retrograde: 'यह समय धीमा चलकर पुराने काम और विवरण दोबारा जाँचने का है।',
    aspect: 'दो अलग ज़रूरतों के बीच संतुलन बनाकर फैसला लें।',
    reflection: 'आज एक गैर-ज़रूरी काम कम करके मन हल्का रखें।',
  },
};

export function localizeMoonPhase(phase, lang = 'en') {
  if (!phase || lang === 'en' || !MOON_PHASES[lang]?.[phase.id]) return phase;
  const pack = MOON_PHASES[lang][phase.id];
  return {
    ...phase,
    name: pack.name,
    astronomy: pack.astronomy,
    astrologyNote: pack.astrologyNote,
  };
}

export function localizeCalendarEvent(ev, lang = 'en') {
  if (!ev || lang === 'en' || !EVENT_COPY[lang]) return ev;
  return {
    ...ev,
    astrologyMeaning: EVENT_COPY[lang][ev.category] || ev.astrologyMeaning,
    reflection: EVENT_COPY[lang].reflection,
  };
}
