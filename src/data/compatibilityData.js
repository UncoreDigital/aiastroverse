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

export const MODALITY_MODIFIERS = Object.freeze({
  'Cardinal-Cardinal': { love: -1, friendship: 1, communication: 0 },
  'Fixed-Fixed': { love: 2, friendship: -1, communication: -3 },
  'Mutable-Mutable': { love: 1, friendship: 4, communication: 5 },
  'Cardinal-Fixed': { love: 1, friendship: 0, communication: -1 },
  'Cardinal-Mutable': { love: 3, friendship: 4, communication: 4 },
  'Fixed-Mutable': { love: 2, friendship: 2, communication: 1 },
});

export const ASPECT_INFO = Object.freeze({
  0: {
    name: 'Conjunction',
    angle: '0°',
    modifier: { love: 2, friendship: 3, communication: 2 },
    theme: 'Shared Instincts',
  },
  1: {
    name: 'Semi-sextile',
    angle: '30°',
    modifier: { love: -1, friendship: 0, communication: 0 },
    theme: 'Different Rhythms',
  },
  2: {
    name: 'Sextile',
    angle: '60°',
    modifier: { love: 4, friendship: 5, communication: 5 },
    theme: 'Easy Teamwork',
  },
  3: {
    name: 'Square',
    angle: '90°',
    modifier: { love: -4, friendship: -3, communication: -4 },
    theme: 'Built-In Friction',
  },
  4: {
    name: 'Trine',
    angle: '120°',
    modifier: { love: 6, friendship: 6, communication: 6 },
    theme: 'Natural Ease',
  },
  5: {
    name: 'Quincunx',
    angle: '150°',
    modifier: { love: -3, friendship: -2, communication: -2 },
    theme: 'Learning Curve',
  },
  6: {
    name: 'Opposition',
    angle: '180°',
    modifier: { love: 7, friendship: 4, communication: 5 },
    theme: 'Strong Contrast',
  },
});

export const ELEMENT_INSIGHTS = Object.freeze({
  'Fire-Fire': {
    summary: 'High momentum and blunt honesty—great when pulling toward the same goal, loud when both want the wheel.',
    strengths: [
      'Neither person dances around an issue, so arguments blow over faster than silent grudges.',
      'Plans actually happen instead of dying in endless "maybe next week" chats.',
    ],
    challenges: [
      'Small disagreements escalate fast when neither wants to back down first.',
      'Quiet recovery time and boring logistics get skipped until something breaks.',
    ],
    advice: 'Take turns calling the shot, and cool off for ten minutes before replying when annoyed.',
  },
  'Earth-Earth': {
    summary: 'Steady, practical, and built to last—neither person enjoys drama for the sake of feeling alive.',
    strengths: [
      'You both mean what you promise, so trust grows without guessing games.',
      'Shared routines and long-term plans feel calm instead of suffocating.',
    ],
    challenges: [
      'Once both dig in on an opinion, compromise turns stubbornly slow.',
      'Life can slip into predictable autopilot without occasional unplanned fun.',
    ],
    advice: 'Keep the routines that anchor you, and shake up one small plan each week on purpose.',
  },
  'Air-Air': {
    summary: 'Fast, funny, and mentally alive—you rarely run out of things to debate or laugh about.',
    strengths: [
      'Both give each other breathing room without taking solo time personally.',
      'Solving problems feels collaborative rather than personal.',
    ],
    challenges: [
      'Talking *about* feelings can quietly replace actually sitting with them.',
      'Too many options can delay firm commitments.',
    ],
    advice: 'When a talk turns circular, stop analysing and say plainly what you actually feel.',
  },
  'Water-Water': {
    summary: 'Deeply attuned to each other’s moods—easy closeness when things are calm, heavy when both withdraw at once.',
    strengths: [
      'You notice when the other person is tired or hurt before a word is said.',
      'Loyalty runs deep once both feel safe dropping their guard.',
    ],
    challenges: [
      'One bad mood easily pulls the other down with it.',
      'Hinting instead of asking plainly lets minor hurts linger too long.',
    ],
    advice: 'Check in out loud instead of guessing what silence means.',
  },
  'Air-Fire': {
    summary: 'Ideas turn into action fast here—rarely dull, occasionally exhausting if neither hits the brakes.',
    strengths: [
      'One sparks curiosity while the other brings the nerve to try it.',
      'Honest banter keeps the bond light even during busy stretches.',
    ],
    challenges: [
      'Moving fast makes it easy to miss quiet fatigue or unspoken stress.',
      'Exciting starts outnumber finished plans.',
    ],
    advice: 'Enjoy the energy, and pick one shared project at a time to actually finish.',
  },
  'Earth-Water': {
    summary: 'Quiet reassurance meets steady care—one brings grounding, the other brings warmth and memory.',
    strengths: [
      'Care shows up in real daily habits rather than empty promises.',
      'Both appreciate loyalty and a calm home base over loud social scenes.',
    ],
    challenges: [
      'One may jump straight to fixing when the other just wanted listening.',
      'Awkward topics get postponed until frustration quietly piles up.',
    ],
    advice: 'Ask first: "Do you want advice right now, or just a sounding board?"',
  },
  'Earth-Fire': {
    summary: 'One wants to move now; the other wants proof it works. Frustrating up close, surprisingly durable together.',
    strengths: [
      'You cover each other’s blind spots: courage paired with real follow-through.',
      'Respect grows fast once you stop fighting over speed.',
    ],
    challenges: [
      'Impatience vs. caution turns simple decisions into tug-of-wars.',
      'One feels rushed; the other feels stalled.',
    ],
    advice: 'Agree on the outcome first, then let each person move at their own pace toward it.',
  },
  'Fire-Water': {
    summary: 'Strong pull and sharp contrast—warmth runs high, yet tone matters more than either expects.',
    strengths: [
      'One pushes things into the open; the other catches what everyone else misses.',
      'When trust holds, both push each other to grow noticeably.',
    ],
    challenges: [
      'Blunt phrasing can bruise deeper than the speaker realises.',
      'One recovers in ten minutes; the other is still thinking about it two days later.',
    ],
    advice: 'Keep honesty intact, just drop the sharp edge during disagreements.',
  },
  'Air-Earth': {
    summary: 'Fresh thinking meets real-world execution—you see the world differently, which helps when you respect it.',
    strengths: [
      'Good ideas actually get built instead of staying on paper.',
      'Calm, practical talk resolves most friction without unnecessary heat.',
    ],
    challenges: [
      'One craves variety and open options; the other prefers predictable plans.',
      'Affection shows up differently, so neither always spots it right away.',
    ],
    advice: 'Let one person pitch new possibilities and the other trim them into something doable.',
  },
  'Air-Water': {
    summary: 'Logic meets instinct here—you notice different clues in the same room, which keeps talks interesting.',
    strengths: [
      'Humour and curiosity help soften awkward or heavy moments.',
      'Each expands how the other reads people and tough situations.',
    ],
    challenges: [
      'Under stress, facts and feelings can completely talk past each other.',
      'One leans in for reassurance while the other steps back to think.',
    ],
    advice: 'Treat solo thinking time as a reset, not rejection—and say when you will circle back.',
  },
});

export const FEATURED_PAIR_NOTES = Object.freeze({
  'aries-aries': {
    summary: 'Double Aries is fast, blunt, and fiercely competitive—great energy if aimed outward, noisy if aimed at each other.',
    advice: 'Pick shared challenges instead of keeping score against one another.',
  },
  'taurus-taurus': {
    summary: 'Double Taurus is calm, loyal, and deeply stubborn once both dig in on opposite sides.',
    advice: 'Trade off small compromises early before a minor preference turns into a standoff.',
  },
  'gemini-gemini': {
    summary: 'Double Gemini never runs short of stories, detours, or jokes—just watch for skipping real follow-through.',
    advice: 'Write down the plans that actually matter so good ideas stop vanishing mid-chat.',
  },
  'cancer-cancer': {
    summary: 'Double Cancer feels protective and familiar quickly, though hurt feelings can bounce back and forth silently.',
    advice: 'Say what pinched right away instead of hoping the other person catches the hint.',
  },
  'leo-leo': {
    summary: 'Double Leo brings warmth and pride in equal measure—bright when cheering each other on, prickly when competing for credit.',
    advice: 'Share credit generously; neither loses anything by letting the other shine.',
  },
  'virgo-virgo': {
    summary: 'Double Virgo notices every tiny detail and wants things handled cleanly—great teamwork, easy to over-critique.',
    advice: 'Leave small imperfections alone on purpose so home does not feel like an inspection.',
  },
  'libra-libra': {
    summary: 'Double Libra keeps things gracious and fair, yet decisions drag out when both wait for the other to pick.',
    advice: 'Say your real preference out loud even if it breaks the polite tie.',
  },
  'scorpio-scorpio': {
    summary: 'Double Scorpio values total honesty and keeps very few secrets—magnetic when safe, intense when trust wavers.',
    advice: 'Bring small doubts into the open early instead of testing each other quietly.',
  },
  'sagittarius-sagittarius': {
    summary: 'Double Sagittarius loves open plans, blunt laughs, and fresh scenery—rarely clingy, occasionally flaky on details.',
    advice: 'Keep a few simple promises solid so freedom feels reliable, not drifting.',
  },
  'capricorn-capricorn': {
    summary: 'Double Capricorn builds steadily and respects effort—impressive teamwork, easy to treat life like a duty list.',
    advice: 'Protect unscheduled downtime with the same seriousness you give big goals.',
  },
  'aquarius-aquarius': {
    summary: 'Double Aquarius clicks as friends first and respects independence—just remember warmth needs words too.',
    advice: 'Show up for personal feelings, not only interesting debates.',
  },
  'pisces-pisces': {
    summary: 'Double Pisces reads each other gently without forcing explanations—comforting, yet easy to dodge hard logistics.',
    advice: 'Share the practical chores clearly so neither quietly carries the mess.',
  },
  'aries-libra': {
    summary: 'Direct speed meets careful fairness—you balance each other well once you stop rushing or stalling.',
    advice: 'Let one kick things off and the other smooth out the blind spots.',
  },
  'capricorn-cancer': {
    summary: 'Private warmth meets steady ambition—one protects how things feel, the other protects how things hold up.',
    advice: 'Make room for both feelings and concrete plans in the same conversation.',
  },
  'leo-aquarius': {
    summary: 'Personal warmth meets cool independence—strong pull between wanting closeness and guarding freedom.',
    advice: 'Appreciate both styles instead of asking the other person to act like you.',
  },
  'pisces-virgo': {
    summary: 'Big-picture empathy meets sharp detail—great team when kindness softens perfectionism.',
    advice: 'Skip trying to fix everything immediately; sometimes gentle presence works better.',
  },
  'scorpio-taurus': {
    summary: 'Fierce loyalty on both sides—slow to bend, rock-solid once genuinely committed.',
    advice: 'Flexibility matters more here than winning an argument.',
  },
  'gemini-sagittarius': {
    summary: 'Fast curiosity meets big-picture candour—lively talks, occasional impatience over who gets the final word.',
    advice: 'Swap roles: let one zoom out and the other check the facts.',
  },
});

export const MODALITY_NOTES = Object.freeze({
  'Cardinal-Cardinal': 'Both like taking the lead, so clear turn-taking keeps friction low.',
  'Fixed-Fixed': 'Strong staying power; real compromise takes conscious softening.',
  'Mutable-Mutable': 'Easygoing and adaptable; clear anchors keep plans from drifting.',
  'Cardinal-Fixed': 'One gets things moving; the other keeps them running steadily.',
  'Cardinal-Mutable': 'Fresh momentum pairs smoothly with flexible adjustment.',
  'Fixed-Mutable': 'Steady consistency supports easy problem-solving when plans shift.',
});
