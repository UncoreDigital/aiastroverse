const SHAPE_NAMES = {
  en: { earth: 'Earth Hand', air: 'Air Hand', fire: 'Fire Hand', water: 'Water Hand' },
  gu: { earth: 'પૃથ્વી હાથ', air: 'વાયુ હાથ', fire: 'અગ્નિ હાથ', water: 'જળ હાથ' },
  hi: { earth: 'पृथ्वी हाथ', air: 'वायु हाथ', fire: 'अग्नि हाथ', water: 'जल हाथ' },
};

const SHAPE_MEANINGS = {
  gu: {
    earth: 'તમે વાતો કરતા પ્રેક્ટિકલ પુરાવા પર વધુ વિશ્વાસ રાખો છો.',
    air: 'તમારું મન સતત સવાલ પૂછે છે અને નવી વાતો જલ્દી સમજી લે છે.',
    fire: 'તમે સીધી શરૂઆત કરો છો અને લાંબી ચર્ચામાં જલ્દી કંટાળી જાઓ છો.',
    water: 'તમે લોકોનો મૂડ તરત સમજી લો છો, એટલે શાંત સમય જરૂરી રહે છે.',
  },
  hi: {
    earth: 'आप बातों से ज़्यादा व्यावहारिक सबूत पर भरोसा करते हैं।',
    air: 'आपका दिमाग़ लगातार सवाल करता है और नई बातें जल्दी पकड़ लेता है।',
    fire: 'आप सीधी शुरुआत करते हैं और लंबी बहस से जल्दी ऊब जाते हैं।',
    water: 'आप लोगों का मूड तुरंत भाँप लेते हैं, इसलिए शांत वक़्त ज़रूरी लगता है।',
  },
};

export const PALM_LINE_NAMES = Object.freeze({
  en: { heart: 'Heart Line', head: 'Head Line', life: 'Life Line', fate: 'Fate Line', sun: 'Sun Line', mercury: 'Mercury Line' },
  gu: { heart: 'હૃદય રેખા', head: 'મસ્તક રેખા', life: 'જીવન રેખા', fate: 'ભાગ્ય રેખા', sun: 'સૂર્ય રેખા', mercury: 'બુધ રેખા' },
  hi: { heart: 'हृदय रेखा', head: 'मस्तिष्क रेखा', life: 'जीवन रेखा', fate: 'भाग्य रेखा', sun: 'सूर्य रेखा', mercury: 'बुध रेखा' },
});

const LINE_THEMES = {
  gu: {
    heart: 'નજીકપણું, વિશ્વાસ અને લાગણીની આદતો',
    head: 'નિર્ણય લેવાની અને વિચારવાની રીત',
    life: 'ઊર્જા, થાક અને રોજની ગતિ',
    fate: 'કામ, દિશા અને બદલાતા તબક્કા',
    sun: 'કલા, કામમાં ગૌરવ અને ઓળખ',
    mercury: 'વાતચીત અને વ્યવહારુ સમજ',
  },
  hi: {
    heart: 'करीबी, भरोसा और भावनात्मक आदतें',
    head: 'फ़ैसले लेने और सोचने का तरीका',
    life: 'ऊर्जा, थकान और रोज़ की रफ़्तार',
    fate: 'काम, दिशा और बदलते दौर',
    sun: 'हुनर, काम पर गर्व और पहचान',
    mercury: 'बातचीत और व्यावहारिक समझ',
  },
};

const LINE_TEXT = {
  gu: {
    heart: 'તમે નજીકના સંબંધોને ગંભીરતાથી લો છો અને નાની સંભાળની વાતો લાંબો સમય યાદ રાખો છો.',
    head: 'નિર્ણય લેતી વખતે તમે વ્યવહારુ અસર અને લાંબા ગાળાની શાંતિ બંનેનો વિચાર કરો છો.',
    life: 'રેખાની લંબાઈ આયુષ્ય નથી બતાવતી — તે રોજની ઊર્જા અને આરામના સંતુલન તરફ ઈશારો કરે છે.',
    fate: 'કામમાં ધીમે ધીમે બનાવેલી મજબૂત પકડ તમને જલ્દી બદલાતા શોર્ટકટ કરતા વધુ ફાવે છે.',
    sun: 'માત્ર પૈસા કરતા તમને એવા કામમાં વધુ સંતોષ મળે છે જેના પર તમને સાચો ગર્વ હોય.',
    mercury: 'તમે મુશ્કેલ વાતને સરળ શબ્દોમાં સમજાવી શકો છો.',
  },
  hi: {
    heart: 'आप करीबी रिश्तों को गंभीरता से निभाते हैं और छोटी केयर की बातें लंबे समय तक याद रखते हैं।',
    head: 'फ़ैसला लेते समय आप व्यावहारिक असर और मन की शांति दोनों देखते हैं।',
    life: 'रेखा की लंबाई उम्र नहीं बताती — यह रोज़ की ऊर्जा और आराम के संतुलन की ओर इशारा करती है।',
    fate: 'काम में धीरे-धीरे बनी मज़बूत पकड़ आपको जल्दबाज़ शॉर्टकट से ज़्यादा सूट करती है।',
    sun: 'सिर्फ़ कमाई से ज़्यादा आपको ऐसा काम संतुष्ट करता है जिस पर सच में गर्व हो।',
    mercury: 'आप उलझी बातों को आसान शब्दों में समझा लेते हैं।',
  },
};

const GEO_LABELS = {
  gu: {
    palm_proportions: 'હથેળીના માપ અને આકાર',
    finger_length: 'આંગળીઓની લંબાઈ',
    finger_balance: 'તર્જની અને અનામિકાનું સંતુલન',
    pinky_reach: 'નાની આંગળીનું માપ',
    thumb_profile: 'અંગૂઠાનો ખૂણો અને લંબાઈ',
    finger_splay: 'આંગળીઓ વચ્ચેનું અંતર',
  },
  hi: {
    palm_proportions: 'हथेली का अनुपात और आकार',
    finger_length: 'उंगलियों की लंबाई',
    finger_balance: 'तर्जनी और अनामिका का संतुलन',
    pinky_reach: 'छोटी उंगली का अनुपात',
    thumb_profile: 'अंगूठे का कोण और लंबाई',
    finger_splay: 'उंगलियों के बीच की दूरी',
  },
};

const GEO_TEXT = {
  gu: {
    palm_proportions: 'હથેળીની લંબાઈ અને પહોળાઈનું પ્રમાણ કામ કરવાની સ્વાભાવિક ગતિ અને સ્થિરતા બતાવે છે.',
    finger_length: 'આંગળીઓની સાપેક્ષ લંબાઈ ઝીણવટથી વિચારવું અને ઝડપથી નિર્ણય લેવો — એ બંનેનું સંતુલન દર્શાવે છે.',
    finger_balance: 'તર્જની અને અનામિકાની સરખામણી આત્મવિશ્વાસ, પહેલ અને કલાત્મક સમજ તરફ ઈશારો કરે છે.',
    pinky_reach: 'નાની આંગળીનું પ્રમાણ વાતચીતમાં સ્પષ્ટતા અને પોતાની વાત રજૂ કરવાની રીત બતાવે છે.',
    thumb_profile: 'અંગૂઠાનો ખૂણો અને લંબાઈ મક્કમતા, ધીરજ અને ખુલ્લા મન વચ્ચેનું સંતુલન દર્શાવે છે.',
    finger_splay: 'આંગળીઓ વચ્ચેની જગ્યા સ્વતંત્ર વિચાર અને લોકો સાથે હળવાશથી ભળવાની રીત સૂચવે છે.',
  },
  hi: {
    palm_proportions: 'हथेली की लंबाई और चौड़ाई का अनुपात काम करने की स्वाभाविक गति और स्थिरता दिखाता है।',
    finger_length: 'उंगलियों की सापेक्ष लंबाई बारीक सोच और तेज़ फ़ैसलों के बीच के संतुलन को दर्शाती है।',
    finger_balance: 'तर्जनी और अनामिका का संतुलन आत्मविश्वास, पहल और रचनात्मक समझ की ओर इशारा करता है।',
    pinky_reach: 'छोटी उंगली का अनुपात बातचीत में स्पष्टता और अपनी बात रखने के ढंग को दिखाता है।',
    thumb_profile: 'अंगूठे का कोण और लंबाई दृढ़ता, धैर्य और खुले दिमाग़ के संतुलन को दर्शाता है।',
    finger_splay: 'उंगलियों के बीच का खुलापन स्वतंत्र सोच और लोगों से घुलने-मिलने के तरीके का संकेत देता है।',
  },
};

const COMP_TITLES = {
  gu: {
    head_heart_synthesis: 'વિચાર અને લાગણીનું સંતુલન',
    shape_line_synthesis: 'હાથનો આકાર અને મુખ્ય રેખા',
  },
  hi: {
    head_heart_synthesis: 'सोच और भावना का संतुलन',
    shape_line_synthesis: 'हाथ का आकार और मुख्य रेखा',
  },
};

const COMP_TEXT = {
  gu: {
    head_heart_synthesis: 'આ ફોટામાં દેખાતી મસ્તક અને હૃદય રેખાઓ બતાવે છે કે તમે વ્યવહારુ તર્ક અને લાગણીની સંભાળ — બંનેને સાથે રાખીને નિર્ણય લો છો.',
    shape_line_synthesis: 'હાથના આકાર અને સૌથી સ્પષ્ટ દેખાતી રેખાનો મેળ બતાવે છે કે તમારી સ્વાભાવિક ઊર્જા રોજના કામ અને સંબંધોમાં કેવી રીતે વપરાય છે.',
  },
  hi: {
    head_heart_synthesis: 'इस तस्वीर में दिख रही मस्तिष्क और हृदय रेखाएँ दिखाती हैं कि आप व्यावहारिक तर्क और भावनात्मक समझ — दोनों को साथ रखकर फ़ैसले लेते हैं।',
    shape_line_synthesis: 'हाथ के आकार और सबसे साफ़ दिखने वाली रेखा का मेल बताता है कि आपकी स्वाभाविक ऊर्जा रोज़ के काम और रिश्तों में कैसे लगती है।',
  },
};

const FUTURE_TITLES = {
  gu: {
    career: 'કામ અને દિશા',
    relationships: 'સંબંધો',
    finance: 'પૈસા અને સ્થિરતા',
    personal_development: 'વ્યક્તિગત વિકાસ',
    opportunities: 'શક્ય બદલાવ',
  },
  hi: {
    career: 'काम और दिशा',
    relationships: 'रिश्ते',
    finance: 'पैसा और स्थिरता',
    personal_development: 'व्यक्तिगत विकास',
    opportunities: 'संभावित बदलाव',
  },
};

const FUTURE_BODY = {
  gu: {
    career: 'જે કામમાં સમય સાથે તમારી કુશળતા વધે તેવા રોલ તમને વધુ અનુકૂળ રહેશે.',
    relationships: 'નાટકીય વાતો કરતા નિયમિત અને વિશ્વાસપાત્ર સાથ સંબંધને વધુ મજબૂત રાખશે.',
    finance: 'ધીમે ધીમે કરેલી બચત અને સ્પષ્ટ બજેટ ઉતાવળા નિર્ણયો કરતા વધુ કામ લાગશે.',
    personal_development: 'વિચારોને લખીને અને નાના પ્રયોગો કરીને આગળ વધવાથી આત્મવિશ્વાસ ઝડપથી વધશે.',
    opportunities: 'નવા વિષય કે બીજા રસ્તાને ખુલ્લા મનથી જોશો તો સારી તકો મળી શકે.',
  },
  hi: {
    career: 'जहाँ समय के साथ आपका हुनर गहरा हो, ऐसे रोल आपको सबसे ज़्यादा सूट करेंगे।',
    relationships: 'बड़े दिखावे से ज़्यादा भरोसेमंद और नियमित साथ रिश्ते को मज़बूत रखेगा।',
    finance: 'लगातार बचत और साफ़ बजट जल्दबाज़ फ़ैसलों से बेहतर काम करेगा।',
    personal_development: 'विचारों को लिखकर और छोटे प्रयोग करके बढ़ने से आत्मविश्वास तेज़ी से बढ़ता है।',
    opportunities: 'किसी दूसरे रास्ते या नई रुचि को खुला रखकर देखने से अच्छे विकल्प बन सकते हैं।',
  },
};

const CONFIDENCE_LABELS = {
  en: { high: 'High', moderate: 'Moderate', medium: 'Moderate', low: 'Low' },
  gu: { high: 'ઉચ્ચ', moderate: 'મધ્યમ', medium: 'મધ્યમ', low: 'ઓછી' },
  hi: { high: 'उच्च', moderate: 'मध्यम', medium: 'मध्यम', low: 'कम' },
};

const QUALITY_LABELS = {
  en: { good: 'Good', too_dark: 'Too dark', too_bright: 'Too bright', uneven: 'Uneven light', blurry: 'Blurry', soft: 'Slightly soft', low_contrast: 'Low contrast' },
  gu: { good: 'સારી', too_dark: 'વધુ અંધારું', too_bright: 'વધુ તેજ', uneven: 'અસમાન પ્રકાશ', blurry: 'ઝાંખો ફોટો', soft: 'થોડો નરમ ફોકસ', low_contrast: 'ઓછો કોન્ટ્રાસ્ટ' },
  hi: { good: 'अच्छी', too_dark: 'ज़्यादा अंधेरा', too_bright: 'ज़्यादा चमक', uneven: 'असमान रोशनी', blurry: 'धुँधली तस्वीर', soft: 'हल्का सॉफ्ट फ़ोकस', low_contrast: 'कम कॉन्ट्रास्ट' },
};

const MOUNT_NAMES = {
  gu: {
    jupiter: 'ગુરુ પર્વત',
    saturn: 'શનિ પર્વત',
    sun: 'સૂર્ય પર્વત',
    mercury: 'બુધ પર્વત',
    venus: 'શુક્ર પર્વત',
    moon: 'ચંદ્ર પર્વત',
  },
  hi: {
    jupiter: 'गुरु पर्वत',
    saturn: 'शनि पर्वत',
    sun: 'सूर्य पर्वत',
    mercury: 'बुध पर्वत',
    venus: 'शुक्र पर्वत',
    moon: 'चंद्र पर्वत',
  },
};

export function localizeConfidence(level, lang = 'en') {
  const key = String(level || 'low').toLowerCase();
  return CONFIDENCE_LABELS[lang]?.[key] || CONFIDENCE_LABELS.en[key] || level;
}

export function localizeQualityStatus(status, lang = 'en') {
  const key = String(status || '').toLowerCase();
  return QUALITY_LABELS[lang]?.[key] || status.replace(/_/g, ' ');
}

export function localizePalmLineNames(lang = 'en') {
  return PALM_LINE_NAMES[lang] || PALM_LINE_NAMES.en;
}

export function localizePalmInterpretation(interpretation, lang = 'en') {
  if (!interpretation || lang === 'en' || !PALM_LINE_NAMES[lang]) return interpretation;

  const isGu = lang === 'gu';
  const shapeId = interpretation.shapeAnalysis?.shapeId;
  const shapeMeaning = shapeId ? SHAPE_MEANINGS[lang][shapeId] : '';
  const countText = isGu
    ? interpretation.detectedCount > 0
      ? `આ ફોટામાં ${interpretation.detectedCount} મુખ્ય રેખા સ્પષ્ટ મળી છે.`
      : 'આ ફોટામાં મુખ્ય રેખાઓ સ્પષ્ટ ન દેખાઈ હોવાથી કોઈ અર્થ અનુમાનિત નથી કર્યો.'
    : interpretation.detectedCount > 0
    ? `इस फ़ोटो में ${interpretation.detectedCount} मुख्य रेखाएँ साफ़ मिली हैं।`
    : 'इस फ़ोटो में मुख्य रेखाएँ साफ़ नहीं दिखीं, इसलिए कोई अनुमान नहीं लगाया गया।';

  const obsFallback = isGu
    ? 'આ માહિતી અપલોડ કરેલા ફોટામાં દેખાતા હાથના બિંદુઓ અને રેખાની અખંડિતતા પર આધારિત છે.'
    : 'यह विवरण अपलोड की गई तस्वीर में दिखे हाथ के बिंदुओं और रेखा की स्पष्टता पर आधारित है।';

  return {
    ...interpretation,
    overallSummary: [shapeMeaning, countText].filter(Boolean).join(' '),
    shapeAnalysis: interpretation.shapeAnalysis
      ? {
          ...interpretation.shapeAnalysis,
          name: SHAPE_NAMES[lang][shapeId] || interpretation.shapeAnalysis.name,
          traditionalMeaning: shapeMeaning || interpretation.shapeAnalysis.traditionalMeaning,
          geometryProfile: interpretation.shapeAnalysis.geometryProfile
            ? {
                ...interpretation.shapeAnalysis.geometryProfile,
                limitationsNote: isGu
                  ? 'આ ફક્ત ફોટા પરથી લીધેલા સાપેક્ષ ગુણોત્તર છે — વાસ્તવિક સેન્ટિમીટર માપ નથી.'
                  : 'ये केवल तस्वीर से लिए गए सापेक्ष अनुपात हैं — असली सेंटीमीटर माप नहीं।',
              }
            : null,
        }
      : null,
    interpretedLines: (interpretation.interpretedLines || []).map((line) => ({
      ...line,
      name: PALM_LINE_NAMES[lang][line.id] || line.name,
      theme: LINE_THEMES[lang][line.id] || line.theme,
      traditionalInterpretation: LINE_TEXT[lang][line.id] || line.traditionalInterpretation,
      observation: isGu
        ? `ફોટામાં ${PALM_LINE_NAMES.gu[line.id] || line.name}ની સ્પષ્ટતા: ${localizeConfidence(line.confidenceLabel, 'gu')}.`
        : `तस्वीर में ${PALM_LINE_NAMES.hi[line.id] || line.name} की स्पष्टता: ${localizeConfidence(line.confidenceLabel, 'hi')}।`,
      physicalObservation: isGu
        ? `ફોટામાં ${PALM_LINE_NAMES.gu[line.id] || line.name}ની સ્પષ્ટતા: ${localizeConfidence(line.confidenceLabel, 'gu')}.`
        : `तस्वीर में ${PALM_LINE_NAMES.hi[line.id] || line.name} की स्पष्टता: ${localizeConfidence(line.confidenceLabel, 'hi')}।`,
      uncertaintyNote:
        line.status === 'uncertain' || line.uncertaintyNote
          ? isGu
            ? 'આ રેખા ફોટામાં આંશિક અથવા ઝાંખી દેખાઈ છે — તેથી અર્થ સાવચેતીથી લો.'
            : 'यह रेखा तस्वीर में आंशिक या हल्की दिखी है — इसलिए इसे सावधानी से समझें।'
          : '',
    })),
    geometryObservations: (interpretation.geometryObservations || []).map((item) => ({
      ...item,
      label: GEO_LABELS[lang]?.[item.id] || item.label,
      traditionalInterpretation: GEO_TEXT[lang]?.[item.id] || item.traditionalInterpretation,
      observation: obsFallback,
    })),
    compositionInsights: (interpretation.compositionInsights || []).map((item) => ({
      ...item,
      title: COMP_TITLES[lang]?.[item.id] || item.title,
      traditionalInterpretation: COMP_TEXT[lang]?.[item.id] || item.traditionalInterpretation,
      observation: obsFallback,
    })),
    undetectedLines: (interpretation.undetectedLines || []).map((line) => ({
      ...line,
      name: PALM_LINE_NAMES[lang][line.id] || line.name,
      reasonIfMissing: isGu
        ? 'ફોટામાં આ રેખા સ્પષ્ટ ન દેખાઈ હોવાથી તેનો અર્થ ઉમેરાયો નથી.'
        : 'फ़ोटो में यह रेखा साफ़ नहीं दिखी, इसलिए इसका अर्थ नहीं जोड़ा गया।',
    })),
    mountNotes: (interpretation.mountNotes || []).map((m) => ({
      ...m,
      name: MOUNT_NAMES[lang]?.[m.id] || m.name,
    })),
    futureScope: (interpretation.futureScope || []).map((item) => ({
      ...item,
      title: FUTURE_TITLES[lang][item.id] || item.title,
      text: FUTURE_BODY[lang][item.id] || item.text,
      basedOn: isGu
        ? 'આ ફોટામાં મળેલી મુખ્ય રેખાઓ અને હાથના આકાર પર આધારિત'
        : 'इस फ़ोटो में मिली मुख्य रेखाओं और हाथ के आकार पर आधारित',
    })),
    disclaimer: isGu
      ? 'આ પરંપરાગત હસ્તરેખા માત્ર આત્મચિંતન અને મનોરંજન માટે છે — કોઈ વૈજ્ઞાનિક, તબીબી કે આર્થિક દાવો નથી.'
      : 'पारंपरिक हस्तरेखा केवल आत्मचिंतन और मनोरंजन के लिए है — कोई वैज्ञानिक, मेडिकल या आर्थिक दावा नहीं।',
  };
}
