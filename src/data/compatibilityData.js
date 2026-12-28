/**
 * Symmetric element compatibility base scores (love, friendship, communication).
 * Keys are canonically ordered alphabetically: e.g. "Air-Fire".
 */
export const ELEMENT_SCORES = Object.freeze({
  'Fire-Fire': { love: 84, friendship: 88, communication: 80 },
  'Earth-Earth': { love: 85, friendship: 86, communication: 81 },
  'Air-Air': { love: 82, friendship: 90, communication: 92 },
  'Water-Water': { love: 88, friendship: 85, communication: 82 },
  'Air-Fire': { love: 88, friendship: 90, communication: 86 },
  'Earth-Water': { love: 89, friendship: 86, communication: 83 },
  'Earth-Fire': { love: 66, friendship: 68, communication: 64 },
  'Fire-Water': { love: 68, friendship: 64, communication: 62 },
  'Air-Earth': { love: 64, friendship: 70, communication: 74 },
  'Air-Water': { love: 66, friendship: 70, communication: 72 },
});

/**
 * Symmetric modality modifiers (love, friendship, communication).
 */
export const MODALITY_MODIFIERS = Object.freeze({
  'Cardinal-Cardinal': { love: -1, friendship: 1, communication: 0 },
  'Fixed-Fixed': { love: 2, friendship: -1, communication: -3 },
  'Mutable-Mutable': { love: 1, friendship: 4, communication: 5 },
  'Cardinal-Fixed': { love: 1, friendship: 0, communication: -1 },
  'Cardinal-Mutable': { love: 3, friendship: 4, communication: 4 },
  'Fixed-Mutable': { love: 2, friendship: 2, communication: 1 },
});

/**
 * Classical Ptolemaic + minor aspect modifiers keyed by shortest sign distance (0..6).
 */
export const ASPECT_INFO = Object.freeze({
  0: {
    name: 'Conjunction',
    angle: '0°',
    modifier: { love: 2, friendship: 3, communication: 2 },
    theme: 'Mirror Energy',
  },
  1: {
    name: 'Semi-sextile',
    angle: '30°',
    modifier: { love: -1, friendship: 0, communication: 0 },
    theme: 'Curiosity & Contrast',
  },
  2: {
    name: 'Sextile',
    angle: '60°',
    modifier: { love: 4, friendship: 5, communication: 5 },
    theme: 'Easy Flow & Support',
  },
  3: {
    name: 'Square',
    angle: '90°',
    modifier: { love: -4, friendship: -3, communication: -4 },
    theme: 'Dynamic Growth',
  },
  4: {
    name: 'Trine',
    angle: '120°',
    modifier: { love: 6, friendship: 6, communication: 6 },
    theme: 'Natural Harmony',
  },
  5: {
    name: 'Quincunx',
    angle: '150°',
    modifier: { love: -3, friendship: -2, communication: -2 },
    theme: 'Creative Adjustment',
  },
  6: {
    name: 'Opposition',
    angle: '180°',
    modifier: { love: 7, friendship: 4, communication: 5 },
    theme: 'Magnetic Balance',
  },
});

/**
 * Element-pair narratives used to compose balanced, astrology-inspired insights.
 */
export const ELEMENT_INSIGHTS = Object.freeze({
  'Fire-Fire': {
    summary: 'A spirited, enthusiastic pairing filled with momentum and warmth.',
    strengths: [
      'Shared passion keeps plans exciting and mutual encouragement effortless.',
      'Both signs respect boldness, directness, and living with heart.',
      'Quick forgiveness helps clear the air after energetic disagreements.',
    ],
    challenges: [
      'Competing egos or impatience can turn small debates into heated moments.',
      'Rest and practical follow-through may be sidelined during fast-moving plans.',
    ],
    advice:
      'Take turns leading the adventure, and intentionally pause for quiet check-ins before big decisions.',
  },
  'Earth-Earth': {
    summary: 'A grounded, dependable bond built on trust, patience, and shared craft.',
    strengths: [
      'Both partners value consistency, loyalty, and turning dreams into tangible plans.',
      'A calm rhythm creates a reassuring sanctuary for long-term goals.',
      'Mutual appreciation for quality and comfort deepens everyday joy.',
    ],
    challenges: [
      'Routines can become overly cautious without occasional spontaneity.',
      'Stubbornness may emerge when neither sign wants to bend first.',
    ],
    advice:
      'Protect your comforting rituals, yet invite small surprises to keep curiosity alive between you.',
  },
  'Air-Air': {
    summary: 'A lively, idea-rich connection powered by conversation and curiosity.',
    strengths: [
      'Hours pass easily through brainstorming, humour, and shared discovery.',
      'Both signs prize independence and give each other breathing room.',
      'Mental rapport makes problem-solving feel collaborative and light.',
    ],
    challenges: [
      'Feelings may sometimes be analysed instead of openly expressed.',
      'Indecisiveness can slow commitments when options keep multiplying.',
    ],
    advice:
      'Balance sparkling ideas with heartfelt pauses—sometimes simply naming how you feel matters most.',
  },
  'Water-Water': {
    summary: 'An intuitive, tender connection steeped in emotional understanding.',
    strengths: [
      'Unspoken empathy helps both signs feel deeply seen and supported.',
      'Shared sensitivity nurtures creativity, devotion, and lasting care.',
      'Comforting emotional honesty fosters genuine closeness.',
    ],
    challenges: [
      'Moods can mirror and amplify one another during stressful stretches.',
      'Indirect communication may allow small worries to linger too long.',
    ],
    advice:
      'Anchor your empathy with clear boundaries and gentle, spoken reassurance rather than guessing.',
  },
  'Air-Fire': {
    summary: 'A bright, invigorating blend where ideas spark instant action.',
    strengths: [
      'Air fans Fire’s enthusiasm while Fire gives Air’s visions courageous momentum.',
      'Playful banter and shared curiosity keep the bond feeling fresh.',
      'Both signs enjoy exploring new places, perspectives, and creative projects.',
    ],
    challenges: [
      'Fast energy can overlook quiet emotional needs or subtle fatigue.',
      'Starting exciting projects may come more naturally than finishing them together.',
    ],
    advice:
      'Celebrate your spark, and pick one shared intention each month to nurture all the way through.',
  },
  'Earth-Water': {
    summary: 'A nurturing, restorative match that pairs steadiness with deep care.',
    strengths: [
      'Earth offers reassuring stability while Water brings warmth and imagination.',
      'Both signs value loyalty, kindness, and building a meaningful home base.',
      'Practical support and emotional attentiveness complement each other gracefully.',
    ],
    challenges: [
      'Earth may lean too practical when Water simply wants empathy first.',
      'Both can retreat into silence rather than addressing awkward tensions early.',
    ],
    advice:
      'Ask whether a moment calls for comfort or solutions—honouring both keeps trust effortless.',
  },
  'Earth-Fire': {
    summary: 'A complementary pairing of bold vision and patient craftsmanship.',
    strengths: [
      'Fire inspires Earth to take leaps while Earth helps Fire build lasting results.',
      'Each sign offers strengths the other secretly admires.',
      'Honesty and determination give this bond genuine staying power when aligned.',
    ],
    challenges: [
      'Different paces can cause friction between impulse and careful planning.',
      'Fire may feel slowed down while Earth may feel rushed.',
    ],
    advice:
      'Agree on the destination together, then respect each other’s preferred speed along the road.',
  },
  'Fire-Water': {
    summary: 'A vivid, transformative pairing blending courage with intuition.',
    strengths: [
      'Fire brings confidence and warmth; Water brings depth and heartfelt loyalty.',
      'The contrast between action and reflection sparks meaningful personal growth.',
      'When trust is strong, affection feels cinematic and fiercely protective.',
    ],
    challenges: [
      'Directness can unintentionally bruise sensitive feelings in the moment.',
      'Emotional tides and fiery impulses move on very different timelines.',
    ],
    advice:
      'Lead with softness during disagreements—Fire’s honesty paired with Water’s grace creates magic.',
  },
  'Air-Earth': {
    summary: 'A thoughtful partnership uniting inventive thinking with real-world skill.',
    strengths: [
      'Air introduces fresh concepts while Earth shapes them into practical reality.',
      'Mutual respect for competence and fairness builds steady teamwork.',
      'Calm dialogue helps resolve misunderstandings constructively.',
    ],
    challenges: [
      'Air can crave variety while Earth prefers predictable rhythm.',
      'Different styles of expressing affection may need clear translation.',
    ],
    advice:
      'Treat differences as complementary superpowers: dream broadly together, then build step by step.',
  },
  'Air-Water': {
    summary: 'An intriguing bond where intellect meets intuition and imagination.',
    strengths: [
      'Conversations weave storytelling, insight, and creative curiosity together.',
      'Air helps widen perspective while Water deepens emotional wisdom.',
      'Kindness and humour bridge two distinct ways of experiencing the world.',
    ],
    challenges: [
      'Logic and emotion can talk past each other under pressure.',
      'Water seeks closeness while Air sometimes needs quiet mental space.',
    ],
    advice:
      'Stay curious about how your partner processes life—translating thoughts and feelings deepens harmony.',
  },
});

/**
 * Curated highlights for selected iconic pairings and same-sign pairings.
 * Key format: canonically sorted `${id1}-${id2}` (alphabetical or index-ordered;
 * we normalize by alphabetical order in getCanonicalPairKey).
 */
export const FEATURED_PAIR_NOTES = Object.freeze({
  'aries-aries': {
    summary: 'Double Aries radiates unmistakable spark, honesty, and fearless momentum.',
    advice:
      'Channel shared drive into friendly goals together rather than competing against each other.',
  },
  'taurus-taurus': {
    summary: 'Double Taurus creates serene loyalty, rich comforts, and deep devotion.',
    advice:
      'Schedule occasional novelty so comfort stays delicious rather than overly predictable.',
  },
  'gemini-gemini': {
    summary: 'Double Gemini hums with wit, storytelling, and endless curiosity.',
    advice:
      'Create calm rituals that help you slow down and savour meaningful moments together.',
  },
  'cancer-cancer': {
    summary: 'Double Cancer feels like home—tender, protective, and deeply intuitive.',
    advice:
      'Speak needs gently out loud so neither partner has to guess what the other feels.',
  },
  'leo-leo': {
    summary: 'Double Leo shines brightly with generosity, warmth, and celebratory flair.',
    advice:
      'Cheer loudly for each other’s spotlight moments—there is plenty of radiance to share.',
  },
  'virgo-virgo': {
    summary: 'Double Virgo thrives on thoughtful care, clarity, and purposeful teamwork.',
    advice:
      'Celebrate progress instead of perfection, and leave room for playful imperfection.',
  },
  'libra-libra': {
    summary: 'Double Libra delights in beauty, fairness, and gracious companionship.',
    advice:
      'Practise voicing honest preferences even when it means breaking a polite tie.',
  },
  'scorpio-scorpio': {
    summary: 'Double Scorpio forms a magnetic bond rooted in trust, depth, and resilience.',
    advice:
      'Make transparency a daily habit so intensity always feels safe and empowering.',
  },
  'sagittarius-sagittarius': {
    summary: 'Double Sagittarius loves open horizons, laughter, and philosophical quests.',
    advice:
      'Balance spontaneous wanderings with small promises that keep your shared base strong.',
  },
  'capricorn-capricorn': {
    summary: 'Double Capricorn builds empires together with quiet loyalty and grit.',
    advice:
      'Make rest, humour, and tenderness as non-negotiable as your shared ambitions.',
  },
  'aquarius-aquarius': {
    summary: 'Double Aquarius shares visionary ideas, authenticity, and rare camaraderie.',
    advice:
      'Invite warmth and personal vulnerability into your shared ideals.',
  },
  'pisces-pisces': {
    summary: 'Double Pisces weaves poetic empathy, artistry, and gentle wonder.',
    advice:
      'Keep gentle grounding routines so your shared dreams flourish in everyday life.',
  },
  'aries-libra': {
    summary: 'Polar opposites whose boldness and grace create magnetic balance.',
    advice:
      'Let Aries initiate momentum while Libra refines fairness—together you move with poise.',
  },
  'capricorn-cancer': {
    summary: 'Classic Earth–Water polarity uniting tender care with dependable vision.',
    advice:
      'Blend emotional sanctuary with long-term plans so both heart and goals feel honoured.',
  },
  'leo-aquarius': {
    summary: 'Magnetic opposites pairing radiant heart-expression with visionary originality.',
    advice:
      'Celebrate both personal warmth and collective ideals—each expands the other’s world.',
  },
  'pisces-virgo': {
    summary: 'Thoughtful polarity connecting careful discernment with boundless compassion.',
    advice:
      'Let Virgo bring clarity to dreams while Pisces softens perfectionism with wonder.',
  },
  'scorpio-taurus': {
    summary: 'Deeply loyal opposites anchored in devotion, passion, and staying power.',
    advice:
      'Keep flexibility alive—stubborn hearts soften fastest through patient honesty.',
  },
  'gemini-sagittarius': {
    summary: 'Curious opposites bonding over stories, big questions, and lively adventure.',
    advice:
      'Weave Gemini’s details with Sagittarius’s horizon for an unforgettable shared outlook.',
  },
});

/**
 * Brief modality-pair notes displayed as an extra balanced perspective.
 */
export const MODALITY_NOTES = Object.freeze({
  'Cardinal-Cardinal': 'Two natural initiators who thrive when sharing leadership roles.',
  'Fixed-Fixed': 'Steadfast loyalty runs deep; flexible compromise keeps growth smooth.',
  'Mutable-Mutable': 'Adaptable and open-minded; clear anchors help turn ideas into plans.',
  'Cardinal-Fixed': 'Initiation meets endurance, creating momentum with staying power.',
  'Cardinal-Mutable': 'Fresh direction pairs effortlessly with resourceful adaptability.',
  'Fixed-Mutable': 'Steady roots support flexible exploration and gentle evolution.',
});
