/**
 * Plain-Language Multi-Factor Vedic (Parashari Jyotish) Interpretation Engine.
 *
 * Strictly sidereal (Lahiri / Chitrapaksha). Zero Western tropical terminology,
 * zero orb-based Western aspects, zero invented yogas, and zero guaranteed or
 * fear-based predictions.
 *
 * Each major section provides the consistent 6-part structure (A–F):
 *   A. `meaning`   — What this means for you (multi-factor plain-language synthesis)
 *   B. `examples`  — How this may show up in your life (conditional everyday examples)
 *   C. `strengths` — Your natural strengths (grounded in calculated chart factors)
 *   D. `workOn`    — What you may need to work on (constructive reflection; also `watchFor`)
 *   E. `why` / `fact` / `facts` — Why your chart suggests this (expandable technical evidence)
 *   F. `action`    — What you can do with this information (practical step)
 */

import { cleanSentence, createMotifTracker } from '../../engine/interpretation/copyHelpers.js';

const LAGNA_APPROACH = Object.freeze({
  mesha: 'Your chart suggests you prefer figuring things out by jumping in rather than rehearsing every step in advance.',
  vrishabha: 'Your chart suggests you take your time before agreeing to change, and rarely rush a choice just to satisfy someone else.',
  mithuna: 'Your chart suggests you stay mentally alert around new people, often spotting the real question before the room gets to it.',
  karka: 'Your chart suggests you read the mood of a room almost immediately, and hold back until it feels safe to speak plainly.',
  simha: 'Your chart suggests you carry quiet self-respect and find it hard to feel sidelined in work you genuinely care about.',
  kanya: 'Your chart suggests you notice what is slightly off before anyone else mentions it, and tend to fix problems quietly.',
  tula: 'Your chart suggests you look for a workable middle ground fast, sometimes weighing both sides long after others have moved on.',
  vrishchika: 'Your chart suggests you give very little away at first meeting, preferring to watch how people behave before trusting them.',
  dhanu: 'Your chart suggests you grow restless with small talk and rigid rules, looking straight for the bigger reason behind what you do.',
  makara: 'Your chart suggests you tend to sound composed even when unsure, and take pride in being the steady one.',
  kumbha: 'Your chart suggests you rarely accept "that is how it is done" as a final answer, even when you keep your doubts polite.',
  meena: 'Your chart suggests you pick up on unspoken stress quickly and often need quiet time afterward to reset your own head.',
});

const LAGNA_LORD_LIFE_FOCUS = Object.freeze({
  1: 'how you present yourself and handle pressure on your own terms',
  2: 'financial security, family habits, and speaking your mind clearly',
  3: 'everyday effort, practical skills, and learning by doing',
  4: 'home life, emotional privacy, and having a calm base to return to',
  5: 'personal expression, learning, and choices that feel genuinely yours',
  6: 'daily routines, solving messy problems, and staying disciplined under strain',
  7: 'close partnerships and balancing your pace with someone else’s',
  8: 'handling sudden shifts, keeping private trust, and rebuilding quietly',
  9: 'your principles, mentors, and finding work that feels worth believing in',
  10: 'career responsibility, reputation, and carrying weight others hesitate to hold',
  11: 'friendships, networks, and turning long-term plans into real results',
  12: 'rest, solitude, and stepping away from noise so you can think straight',
});

const LAGNA_EXAMPLE_BY_HOUSE = Object.freeze({
  1: 'You may notice yourself preferring to test your own approach first before asking others for advice.',
  2: 'You might find that feeling settled financially or speaking plainly matters more than impressing strangers.',
  3: 'One possible pattern is learning faster when you can actually try something with your own hands rather than reading theory.',
  4: 'You may notice your energy rises noticeably when your home or immediate environment feels calm and private.',
  5: 'You might feel most motivated when a project leaves room for personal taste, curiosity, or creative problem-solving.',
  6: 'One possible pattern is being the person others quietly rely on to organize messy routines or clear practical snags.',
  7: 'You may notice your mood and decisions feel closely tied to whether key partnerships feel balanced and respectful.',
  8: 'You might prefer handling major transitions privately, revealing your plans only after you feel steady again.',
  9: 'One possible pattern is questioning whether your daily effort lines up with a larger purpose or mentor you respect.',
  10: 'You may notice yourself feeling a strong sense of duty toward visible responsibilities, even when tired.',
  11: 'You might find opportunities often arrive through friendships, community ties, or steady collaboration.',
  12: 'One possible pattern is doing your clearest thinking in quiet solo hours away from constant messages or noise.',
});

const CHANDRA_HABIT = Object.freeze({
  mesha: 'When something frustrates you, you may prefer clearing the air immediately rather than sitting on it overnight.',
  vrishabha: 'You may handle stress best when your routine stays predictable, even if the outside problem is still unsolved.',
  mithuna: 'Talking through a worry may help you untangle it, though replaying the same story too long can keep you stuck.',
  karka: 'Hurt feelings may linger privately long after everyone else assumes the conversation is over.',
  simha: 'Feeling unappreciated can sting more than criticism itself, especially when you put real effort into showing up.',
  kanya: 'When anxious, you may tighten up around small details—cleaning, fixing, or double-checking instead of resting.',
  tula: 'You might agree to keep the peace first, then notice resentment building when your own preference gets ignored.',
  vrishchika: 'You may rarely react on the spot when something hits a nerve—preferring to process it alone and step back quietly.',
  dhanu: 'You may bounce back fastest when you can step back, laugh at the absurdity, or picture a way forward.',
  makara: 'You might stay practical during a hard moment, then realise days later how heavy it actually felt.',
  kumbha: 'Under pressure you may shift into observing your feelings from a distance rather than letting anyone see them.',
  meena: 'Other people’s tension can drain you faster than you admit, so solitude acts as genuine recovery rather than avoidance.',
});

const NAKSHATRA_PATTERN = Object.freeze({
  Ashwini: 'Once you decide to act, waiting around may frustrate you more than making a small mistake.',
  Bharani: 'You may endure heavy stretches quietly, though holding back frustration too long builds sudden pressure.',
  Krittika: 'You may cut straight to what feels false or unnecessary—sometimes more sharply than people expect.',
  Rohini: 'Quality and comfort likely matter deeply to you, and rushed or careless environments can wear you down quickly.',
  Mrigashira: 'Even when life looks settled, part of you may stay restless, checking whether there is a better question to ask.',
  Ardra: 'Hard resets may sharpen your judgment rather than break it, once the initial shock passes.',
  Punarvasu: 'You may have a knack for restarting cleanly after a setback instead of staying bitter about what failed.',
  Pushya: 'You may quietly take care of what needs holding together, sometimes forgetting to ask who is checking on you.',
  Ashlesha: 'You may notice subtle motives quickly, which protects you well—though lowering your guard can take time.',
  Magha: 'Respect and fairness likely matter more to you than quick wins; feeling dismissed can undermine motivation fast.',
  'Purva Phalguni': 'You may do your best work when life has warmth and breathing room, not when every hour feels like a test.',
  'Uttara Phalguni': 'You likely take promises seriously and feel bothered when others treat commitments casually.',
  Hasta: 'Working through practical steps with your own hands or plans may steady your mind faster than abstract advice.',
  Chitra: 'You may care about how things are built and presented, finding mediocre execution quietly irritating.',
  Swati: 'Feeling boxed in by someone else’s pace can drain your energy faster than hard work itself.',
  Vishakha: 'Once a goal matters to you, you may stay unusually persistent about reaching it—even if progress looks slow.',
  Anuradha: 'You may stick by people through awkward phases, yet expect the same quiet loyalty when things get inconvenient.',
  Jyeshtha: 'You might often act as the steady, protective one in a group, even when you would appreciate backup too.',
  Mula: 'Half-answers rarely satisfy you; you may prefer facing an uncomfortable truth over staying politely confused.',
  'Purva Ashadha': 'You persuade best when you genuinely believe in something—forced compromise drains conviction quickly.',
  'Uttara Ashadha': 'You may play the long game instinctively and lose patience with shortcuts that hurt credibility.',
  Shravana: 'You may remember what people say and how they say it, learning more from listening than debating.',
  Dhanishta: 'You may care strongly about timing and rhythm, getting frustrated when teams move out of sync.',
  Shatabhisha: 'You may need stretches of uninterrupted privacy to sort out your own thinking without outside noise.',
  'Purva Bhadrapada': 'You may swing between pragmatic routines and big, unconventional questions about where life is going.',
  'Uttara Bhadrapada': 'You may handle slow, complicated problems better than sudden chaos, staying calm while others panic.',
  Revati: 'You may prefer closing chapters kindly and cleanly rather than burning bridges just to feel done.',
});

const ASPECT_ON_MIND = Object.freeze({
  saturn: 'Traditionally, Saturn influencing the Moon brings a more cautious, serious emotional tone—you may pause before trusting easily, yet stay remarkably steady under long pressure.',
  jupiter: 'Traditionally, Jupiter influencing the Moon supports perspective and resilience—helping you find a workable lesson even after disappointing days.',
  mars: 'Traditionally, Mars influencing the Moon adds sharper emotional reactions and quick impatience, paired with courage to address issues directly.',
  rahu: 'Traditionally, Rahu influencing the Moon can heighten mental restlessness or big ambitions, making grounded daily routines especially helpful.',
  ketu: 'Traditionally, Ketu influencing the Moon encourages stepping back mentally to observe feelings rather than getting swept away.',
});

const ASPECT_ON_LAGNA = Object.freeze({
  saturn: 'Saturn casting sight on your Lagna adds patience, reserve, and a tendency to earn confidence gradually through real effort.',
  jupiter: 'Jupiter casting sight on your Lagna traditionally supports fairness, curiosity, and seeking advice from experienced voices.',
  mars: 'Mars casting sight on your Lagna adds directness, energy, and low patience for indecisiveness.',
  rahu: 'Rahu casting sight on your Lagna can draw you toward unconventional paths or standing out from familiar expectations.',
  ketu: 'Ketu casting sight on your Lagna adds quiet selectivity—preferring fewer, more meaningful commitments.',
});

const HOUSE10_WORK_STYLE = Object.freeze({
  1: 'work where you have visible autonomy and direct ownership',
  2: 'roles tied to tangible resources, steady value, clear speech, or finance',
  3: 'communication, practical problem-solving, short-cycle delivery, or skill-building',
  4: 'building stable foundations, property, care environments, or flexible remote work',
  5: 'teaching, strategy, creative direction, or roles rewarding original thinking',
  6: 'structured operations, troubleshooting, health/service support, or high-detail systems',
  7: 'client partnerships, negotiation, consulting, or collaborative public-facing work',
  8: 'research, auditing, complex transitions, or deep behind-the-scenes analysis',
  9: 'mentoring, education, publishing, law/ethics, or broad cross-cultural work',
  10: 'direct leadership, long-term institutional roles, and accountable public output',
  11: 'networks, product/community growth, large teams, or scalable initiatives',
  12: 'quiet deep work, research, advisory roles, foreign links, or behind-the-scenes craft',
});

const DASHA_CHAPTER = Object.freeze({
  sun: {
    main: 'Traditionally, this chapter puts attention on taking clearer ownership instead of blending into the background.',
    action: 'Step forward where your judgment matters, rather than waiting for permission or perfect approval.',
    watch: 'Watch out for turning every disagreement into a test of pride.',
    example: 'One possible manifestation is being asked to lead a decision or stand visibly behind your own ideas.',
  },
  moon: {
    main: 'Traditionally, this chapter brings attention to emotional steadiness, home routines, and daily peace.',
    action: 'Protect sleep, quiet evenings, and the people who let you drop your guard.',
    watch: 'Avoid making major commitments purely to escape a passing bad mood.',
    example: 'You might notice family, home setup, or daily mental calm taking higher priority than outward status.',
  },
  mars: {
    main: 'Traditionally, this chapter rewards direct action, courage, and clearing out unfinished friction.',
    action: 'Tackle the problem you have been circling around in small, decisive steps.',
    watch: 'Pause before replying in anger—speed helps projects, not tense conversations.',
    example: 'You may find yourself impatient to finish stalled tasks or set firmer personal boundaries.',
  },
  mercury: {
    main: 'Traditionally, this chapter leans toward learning, sharp conversations, and rethinking practical plans.',
    action: 'Write ideas down, ask blunt clarifying questions, and simplify scattered commitments.',
    watch: 'Do not confuse staying busy with making real progress.',
    example: 'You may notice more emphasis on writing, negotiations, skill upgrades, or reorganizing workflows.',
  },
  jupiter: {
    main: 'Traditionally, this chapter supports widening your options through learning, honest advice, and patient planning.',
    action: 'Say yes to projects that genuinely stretch your thinking rather than merely repeating old routines.',
    watch: 'Check the fine print before promising more than your schedule can hold.',
    example: 'One possible manifestation is encountering a mentor, study path, or broader responsibility worth growing into.',
  },
  venus: {
    main: 'Traditionally, this chapter highlights comfort, creative work, and sorting out what makes relationships feel fair.',
    action: 'Invest time in partnerships and surroundings that leave you calmer, not drained.',
    watch: 'Avoid smoothing over real discomfort just to keep everyone smiling.',
    example: 'You may find yourself paying closer attention to mutual fairness, creative outlets, or how restful your living space feels.',
  },
  saturn: {
    main: 'Traditionally, this chapter asks for steady effort, clearer limits, and taking long-term responsibility seriously.',
    action: 'Focus on durable habits and finish the slower work others quietly abandon.',
    watch: 'Stop measuring your worth by how much pressure you can carry without complaining.',
    example: 'You might notice heavier duties or slower results that gradually build lasting reliability.',
  },
  rahu: {
    main: 'Traditionally, this chapter pulls attention toward unfamiliar roles, bigger goals, and testing what you have not tried yet.',
    action: 'Explore new environments deliberately while keeping one grounded routine intact.',
    watch: 'Watch for chasing urgency or recognition over what actually fits your life.',
    example: 'One possible manifestation is sudden curiosity about a new field, city, or way of working.',
  },
  ketu: {
    main: 'Traditionally, this chapter quietly strips away roles, habits, or expectations that no longer feel honest.',
    action: 'Give yourself room to step back, simplify, and keep only what still carries real meaning.',
    watch: 'Do not pull away from people who genuinely care just because solitude feels simpler.',
    example: 'You may find old ambitions feeling lighter, prompting more interest in simplicity or inner clarity.',
  },
});

const SUB_PERIOD_TONE = Object.freeze({
  sun: 'stepping into clearer visibility and making your own call',
  moon: 'caring more about daily comfort and emotional honesty',
  mars: 'pushing impatiently to fix what has stalled',
  mercury: 'sorting out details, plans, and conversations',
  jupiter: 'looking for better guidance and wider perspective',
  venus: 'rebalancing closeness, fairness, and everyday enjoyment',
  saturn: 'slowing down to handle duties properly',
  rahu: 'wanting faster momentum or a bolder change of scene',
  ketu: 'letting go of noise and questioning what still fits',
});

const GRAHA_STRENGTH_THEME = Object.freeze({
  sun: 'confidence and self-direction',
  moon: 'emotional recovery and calm',
  mars: 'decisive action under pressure',
  mercury: 'clear thinking and phrasing',
  jupiter: 'judgment and perspective',
  venus: 'warmth and fair compromise',
  saturn: 'patience and discipline',
  rahu: 'handling unfamiliar ground',
  ketu: 'knowing when to step back',
});

const LAGNA_LORD_WATCH = Object.freeze({
  1: 'Check whether you are treating every decision as solely yours to carry when backup is actually available.',
  2: 'Notice when money caution turns into postponing choices that would genuinely improve daily life.',
  3: 'Watch for scattering energy across half-finished conversations instead of seeing one plan through.',
  4: 'Keep quiet recovery separate from shutting out people who actually respect your space.',
  5: 'Stop waiting for inspiration to feel perfect before letting yourself begin something small.',
  6: 'Solving everyone else’s glitches first leaves your own priorities constantly pushed to tomorrow.',
  7: 'Ask what you actually want before smoothing things over to keep the partnership comfortable.',
  8: 'Privacy protects peace, though holding everything silently makes small worries feel twice as big.',
  9: 'Big principles still need a simple everyday habit to stay grounded in real life.',
  10: 'Pause before taking on the heaviest load automatically—results speak louder than exhaustion.',
  11: 'Trim group obligations that sound impressive on paper yet leave you drained in person.',
  12: 'Avoid mistaking long solo stretches for progress on an awkward conversation you still owe.',
});

const NAKSHATRA_LORD_WATCH = Object.freeze({
  sun: 'Check whether pride is making a simple apology feel heavier than it needs to be.',
  moon: 'Notice when staying loyal to an old mood stops you from seeing what already changed.',
  mars: 'Count to ten before answering when irritated—timing beats winning the moment.',
  mercury: 'Re-reading the same message in your head will not replace asking one direct question.',
  jupiter: 'Make sure generosity leaves enough room for your own unglamorous maintenance work.',
  venus: 'Warmth stays honest when you stop hiding minor irritation behind polite smiles.',
  saturn: 'Rest is upkeep, not slacking off—you do not have to earn every quiet hour.',
  rahu: 'Test whether a sudden itch to switch lanes comes from real fit or simple restlessness.',
  ketu: 'Step back briefly to reset, then come back before distance turns into habit.',
});

const MOON_TODAY_NOTE = Object.freeze({
  1: 'Today may favour focusing on your own pace rather than reacting to everyone else’s urgency.',
  2: 'Practical decisions around money, errands, or straightforward conversations may land best right now.',
  3: 'A short check-in, message, or fresh approach could unblock something that felt stuck.',
  4: 'You may feel quieter than usual—protect home time and keep your evening simple.',
  5: 'Make room for work or company that feels energizing instead of purely dutiful.',
  6: 'A useful day to clear small nagging tasks and take care of practical details.',
  7: 'Pay attention to how someone else is actually experiencing the conversation, not just your point.',
  8: 'Keep private plans low-key today and avoid forcing answers that need time to settle.',
  9: 'Stepping back to see the bigger picture can ease friction over smaller details.',
  10: 'Work and responsibilities may take centre stage; focus on finishing one visible task cleanly.',
  11: 'Friends, colleagues, or a helpful tip can save you unnecessary solo effort today.',
  12: 'Energy may run quieter today—rest early and delay non-urgent decisions if you can.',
});

export const VEDIC_DISCLAIMER =
  'Based on traditional Vedic astrology (sidereal Lahiri) calculated locally on your device. Offered for personal reflection—not scientific prediction, medical, legal, or financial advice.';

function findGrahasAspectingHouse(grahas, targetHouse) {
  if (!targetHouse) return [];
  return grahas.filter(
    (g) => Array.isArray(g.drishtiHouses) && g.drishtiHouses.includes(targetHouse)
  );
}

/**
 * Generates plain-language, multi-factor Vedic interpretations strictly from
 * calculated D1, D9, Vimshottari Dasha, and Gochar objects.
 */
export function buildVedicInterpretation({ d1, d9, dasha, gochar }) {
  if (!d1?.grahas?.length) return null;

  const sections = [];
  const limitations = [];
  const motifs = createMotifTracker();

  if (d1.meta?.timeUnknown) {
    limitations.push(
      'Without a birth time, your Lagna, house-based work themes, Parashari aspects on houses, and exact Dasha dates cannot be calculated accurately.'
    );
  }
  if (d1.grahaMap?.moon?.rashiUncertain) {
    limitations.push(
      'The Moon changed Rashis on your birth date, so Moon-based traits and daily transit insights are left blank rather than guessed.'
    );
  } else if (d1.grahaMap?.moon?.approximate) {
    limitations.push(
      'Because your birth time is unknown, Dasha dates and emotional nuance are approximate.'
    );
  }

  // 1. Core Approach (Lagna × Lagna Lord × Dignity × Parashari Drishti on Lagna)
  if (d1.lagna && d1.lagnaLord) {
    const ll = d1.lagnaLord;
    const focus = LAGNA_LORD_LIFE_FOCUS[ll.house] || 'building steadier priorities';
    const strengthNote =
      ll.dignity?.status === 'exalted' || ll.dignity?.status === 'own_sign'
        ? 'With your Lagna lord well-placed, this drive tends to come more naturally when you trust your instincts.'
        : ll.dignity?.status === 'debilitated'
        ? 'With your Lagna lord under stretch, confidence here often grows through trial, error, and patience rather than overnight ease.'
        : '';
    const lagnaAspectors = findGrahasAspectingHouse(d1.grahas, 1);
    const aspectLine = lagnaAspectors
      .map((g) => ASPECT_ON_LAGNA[g.id])
      .filter(Boolean)
      .slice(0, 1)[0] || '';

    const mainInsight = LAGNA_APPROACH[d1.lagna.rashiId] || 'You navigate life thoughtfully on your own terms.';
    const detail = cleanSentence(
      `A lot of your energy repeatedly circles back to ${focus}. ${strengthNote} ${aspectLine} ${
        ll.retrograde ? 'You also tend to rethink big choices privately before showing anyone your final move.' : ''
      }`
    );
    const watchFor = LAGNA_LORD_WATCH[ll.house] || 'Pause before treating every urgent moment as an emergency.';
    const lagnaInVargottama = d9?.vargottamaGrahas?.includes(ll.shortName) || d9?.vargottamaGrahas?.includes(ll.id);

    motifs.claim(`lagna-house-${ll.house}`);

    sections.push({
      id: 'lagna',
      title: 'How You Meet Life',
      mainInsight,
      detail,
      meaning: [mainInsight, detail].filter(Boolean).join(' '),
      examples: [
        LAGNA_EXAMPLE_BY_HOUSE[ll.house],
        lagnaAspectors.length > 0
          ? `One possible pattern is feeling pulled between your natural pace and the tone set by ${lagnaAspectors
              .map((g) => g.shortName)
              .slice(0, 2)
              .join(' and ')}.`
          : null,
      ].filter(Boolean),
      strengths: [
        GRAHA_STRENGTH_THEME[ll.id]
          ? `Potential strength in ${GRAHA_STRENGTH_THEME[ll.id]}, anchored in your core approach.`
          : null,
        lagnaInVargottama
          ? 'Your D9 Navamsa reinforces your Lagna lord, traditionally pointing to steady internal consistency over time.'
          : null,
      ].filter(Boolean),
      workOn: watchFor,
      watchFor,
      action: 'Notice one recurring choice this week where you acted out of habit—pause and pick the response that actually supports your long-term calm.',
      why: 'This blends your Lagna Rashi, where your Lagna lord sits in D1, its dignity, and any planet casting Parashari Drishti onto the 1st house.',
      fact: `Lagna in ${d1.lagna.rashiLabel} (${d1.lagna.formattedDegree}), ${d1.lagna.nakshatra.formatted}. Lagna lord ${ll.shortName} in ${ll.rashiLabel}, House ${ll.house}${ll.retrograde ? ' (Vakri)' : ''} · ${ll.dignity.label}.`,
      facts: [
        `Lagna: ${d1.lagna.rashiLabel} (${d1.lagna.formattedDegree}) · ${d1.lagna.nakshatra.formatted}`,
        `Lagna lord ${ll.shortName}: ${ll.rashiLabel}, House ${ll.house}${ll.retrograde ? ' (Vakri)' : ''} · ${ll.dignity.label}`,
        lagnaAspectors.length > 0
          ? `Parashari Drishti on 1st House: ${lagnaAspectors.map((g) => `${g.shortName} (from H${g.house})`).join(', ')}`
          : null,
        lagnaInVargottama ? `D9 confirmation: ${ll.shortName} is Vargottama` : null,
      ].filter(Boolean),
    });
  }

  // 2. Emotional Habits (Moon Rashi × Nakshatra × Parashari Drishti on Moon)
  const moon = d1.grahaMap.moon;
  if (moon && !moon.rashiUncertain) {
    const mainInsight = CHANDRA_HABIT[moon.rashiId] || 'You may process stressful moments at your own internal pace.';
    const nakHabit = moon.nakshatraUncertain
      ? ''
      : NAKSHATRA_PATTERN[moon.nakshatra.name] || '';
    const moonAspectors = moon.house
      ? findGrahasAspectingHouse(d1.grahas, moon.house).filter((g) => g.id !== 'moon')
      : [];
    const moonAspectLine = moonAspectors
      .map((g) => ASPECT_ON_MIND[g.id])
      .filter(Boolean)
      .slice(0, 1)[0] || '';
    const watchFor = moon.nakshatraUncertain
      ? 'Confirm your birth time if you want sharper detail on your emotional habits.'
      : NAKSHATRA_LORD_WATCH[moon.nakshatra.lord] ||
        'Name what you need plainly before frustration builds quietly.';
    const detail = [nakHabit, moonAspectLine].filter(Boolean).join(' ');

    sections.push({
      id: 'chandra',
      title: 'How You Handle Feelings & Stress',
      mainInsight,
      detail: detail || 'Pay attention to whether stress makes you speak up fast or withdraw quietly.',
      meaning: [mainInsight, nakHabit, moonAspectLine].filter(Boolean).join(' '),
      examples: [
        moon.house && LAGNA_EXAMPLE_BY_HOUSE[moon.house]
          ? LAGNA_EXAMPLE_BY_HOUSE[moon.house]
          : 'You may notice your stress level shifts noticeably depending on whether your daily rhythm feels predictable.',
        moonAspectors.length > 0
          ? `You might find that stress blends two habits at once—your instinctual reaction alongside the steadying or impatient pull of ${moonAspectors[0].shortName}.`
          : null,
      ].filter(Boolean),
      strengths: [
        !moon.nakshatraUncertain && moon.nakshatra.lord
          ? `Emotional toolkit influenced by ${GRAHA_STRENGTH_THEME[moon.nakshatra.lord] || 'inner adaptability'}.`
          : 'Self-awareness grows as you track what restores your calm.',
      ],
      workOn: watchFor,
      watchFor,
      action: 'When tension rises, pause long enough to ask whether you need quiet space, practical action, or an honest conversation.',
      why: 'Combines Moon Rashi, Moon Nakshatra, Moon’s D1 house (when time is known), and actual Parashari aspects cast onto the Moon’s house.',
      fact: `Chandra in ${moon.rashiLabel} (${moon.formattedDegree})${moon.house ? `, House ${moon.house}` : ''}${
        moon.nakshatraUncertain ? ` · crossed ${moon.possibleNakshatras.join(' / ')}` : ` · ${moon.nakshatra.formatted}`
      }${moon.approximate ? ' · noon approx.' : ''}.`,
      facts: [
        `Chandra: ${moon.rashiLabel} (${moon.formattedDegree})${moon.house ? `, House ${moon.house}` : ''}`,
        moon.nakshatraUncertain
          ? `Nakshatra crossed on birth date: ${moon.possibleNakshatras.join(' / ')}`
          : `Nakshatra: ${moon.nakshatra.formatted} (Lord: ${moon.nakshatra.lord})`,
        moonAspectors.length > 0
          ? `Parashari Drishti on Moon’s house: ${moonAspectors.map((g) => `${g.shortName} (from H${g.house})`).join(', ')}`
          : null,
      ].filter(Boolean),
    });
  }

  // 3. Work, Duty & Direction (Multi-factor 10th Bhava: Lord + Occupants + Drishti + D9)
  const bhava10 = d1.bhavas?.find((b) => b.house === 10) || null;
  if (bhava10 && bhava10.lordGraha) {
    const l10 = bhava10.lordGraha;
    const occ10 = bhava10.occupants || [];
    const asp10 = findGrahasAspectingHouse(d1.grahas, 10).filter(
      (g) => !occ10.some((o) => o.id === g.id)
    );
    const workArea = HOUSE10_WORK_STYLE[l10.house] || 'structured, accountable contribution';
    const mixedSignals =
      (l10.dignity?.status === 'exalted' || l10.dignity?.status === 'own_sign') &&
      asp10.some((g) => g.id === 'saturn' || g.id === 'rahu');

    const mainInsight = `Your chart links work satisfaction with ${workArea}, rather than following a single fixed job label.`;
    const extraOcc =
      occ10.length > 0
        ? `Because ${occ10.map((o) => o.shortName).join(' and ')} sit directly in your 10th house, your visible role tends to express ${occ10
            .slice(0, 2)
            .map((o) => GRAHA_STRENGTH_THEME[o.id])
            .filter(Boolean)
            .join(' and ')}.`
        : 'With no planet occupying the 10th house directly, its direction leans more on the condition of your 10th lord and any planets aspecting that house.';
    const extraMixed = mixedSignals
      ? 'There is a mixed picture here: supportive strength for building skill sits alongside real demands for patience or unconventional adjustments—meaning steady progress beats expecting instant certainty.'
      : '';

    const l10Vargottama = d9?.vargottamaGrahas?.includes(l10.shortName) || d9?.vargottamaGrahas?.includes(l10.id);

    sections.push({
      id: 'karma',
      title: 'Work, Responsibility & Direction',
      mainInsight,
      detail: [extraOcc, extraMixed].filter(Boolean).join(' '),
      meaning: [mainInsight, extraOcc, extraMixed].filter(Boolean).join(' '),
      examples: [
        `You may notice feeling more energized in roles involving ${workArea}.`,
        'One possible pattern is judging your own progress by reliability and real-world usefulness more than titles alone.',
      ],
      strengths: [
        GRAHA_STRENGTH_THEME[l10.id]
          ? `10th lord (${l10.shortName}) traditionally emphasizes ${GRAHA_STRENGTH_THEME[l10.id]}.`
          : 'Adaptability across changing responsibilities.',
        l10Vargottama
          ? 'Your 10th lord is Vargottama in D9, traditionally reinforcing steady long-term dedication.'
          : null,
      ].filter(Boolean),
      workOn:
        l10.dignity?.status === 'debilitated'
          ? 'Avoid writing off a skill early—your chart suggests career confidence here builds through patient iteration, not guaranteed instant wins.'
          : 'Do not mistake carrying extra responsibility for the only path forward; pick commitments that match your genuine direction.',
      watchFor:
        l10.dignity?.status === 'debilitated'
          ? 'Build career confidence steadily rather than expecting instant clarity.'
          : 'Focus on meaningful direction over busywork.',
      action: 'List one responsibility that genuinely reflects where you want to grow and one routine task you can simplify or delegate.',
      why: 'Evaluates your 10th Bhava as a whole (Rashi, 10th lord placement & dignity, direct occupants, Parashari Drishti onto House 10, and D9 confirmation) without inventing unverified yogas or guaranteed career outcomes.',
      fact: `10th Bhava: ${bhava10.rashiLabel}. 10th lord ${l10.shortName} in ${l10.rashiLabel}, House ${l10.house} (${l10.dignity?.label || 'neutral'}).`,
      facts: [
        `10th Bhava: ${bhava10.rashiLabel} (Lord: ${l10.shortName})`,
        `10th lord ${l10.shortName} in ${l10.rashiLabel}, House ${l10.house} · ${l10.dignity?.label || 'neutral'}${l10.retrograde ? ' (Vakri)' : ''}`,
        occ10.length > 0
          ? `10th house occupants: ${occ10.map((o) => `${o.shortName} (${o.dignity?.label || 'neutral'})`).join(', ')}`
          : 'No planets directly occupying the 10th house',
        asp10.length > 0
          ? `Parashari Drishti onto 10th house: ${asp10.map((g) => `${g.shortName} (from H${g.house})`).join(', ')}`
          : null,
      ].filter(Boolean),
    });
  }

  // 4. Natural Strengths & Friction Points (D1 dignity + D9 Vargottama consistency)
  const strong = d1.grahas.filter(
    (g) => g.dignity && (g.dignity.status === 'exalted' || g.dignity.status === 'own_sign')
  );
  const stretched = d1.grahas.filter((g) => g.dignity?.status === 'debilitated');
  const vargottama = d9?.vargottamaGrahas || [];

  if (strong.length > 0 || stretched.length > 0 || vargottama.length > 0) {
    const parts = [];
    let mainInsight = 'Your chart mixes steady natural strengths with areas that reward patience.';

    if (strong.length > 0) {
      const themes = strong.slice(0, 2).map((g) => GRAHA_STRENGTH_THEME[g.id]).filter(Boolean);
      mainInsight = `You may tend to lean naturally on ${themes.join(' and ')}.`;
      parts.push('Those areas often come through reliably when other things feel uncertain.');
    }
    if (stretched.length > 0) {
      const stretchThemes = stretched.slice(0, 2).map((g) => GRAHA_STRENGTH_THEME[g.id]).filter(Boolean);
      parts.push(
        `By contrast, ${stretchThemes.join(' and ')} may feel harder won—not missing, just requiring conscious practice instead of running on autopilot.`
      );
    }
    if (vargottama.length > 0) {
      parts.push(
        'Parts of your temperament stay remarkably consistent between your D1 chart and D9 Navamsa, rather than shifting easily with outside pressure.'
      );
    }
    const watchFor =
      stretched.length > 0
        ? 'Stop assuming effort equals lack of ability—your slower-to-build traits often turn into your sharpest skills.'
        : 'Avoid relying solely on your easiest strengths when a situation asks for a different gear.';

    const factParts = [
      ...strong.map((g) => `${g.shortName} in ${g.rashiSanskrit} (${g.dignity.label})`),
      ...stretched.map((g) => `${g.shortName} in ${g.rashiSanskrit} (${g.dignity.label})`),
      vargottama.length > 0 ? `Vargottama (D1 & D9): ${vargottama.join(', ')}` : null,
    ].filter(Boolean);

    sections.push({
      id: 'dignity',
      title: 'Where Things Flow & Where They Take Work',
      mainInsight,
      detail: parts.join(' '),
      meaning: [mainInsight, ...parts].join(' '),
      examples: [
        strong.length > 0
          ? `You may notice others leaning on you for ${GRAHA_STRENGTH_THEME[strong[0].id] || 'steady judgment'} during tense weeks.`
          : null,
        stretched.length > 0
          ? `You might notice needing extra preparation around ${GRAHA_STRENGTH_THEME[stretched[0].id] || 'certain habits'}, and feeling prouder when you build it steadily.`
          : null,
      ].filter(Boolean),
      strengths: strong.slice(0, 3).map((g) => `${g.shortName}: potential support in ${GRAHA_STRENGTH_THEME[g.id]}.`),
      workOn: watchFor,
      watchFor,
      action: 'Pair one easier strength with one area that needs practice this month so both grow together.',
      why: 'Reads actual D1 Parashari dignity (Exalted, Own Sign, Debilitated) alongside verified D9 Vargottama alignment.',
      fact: factParts.join(' · '),
      facts: factParts,
    });
  }

  // 5. Current Life Chapter (Vimshottari Mahadasha × Antardasha)
  if (dasha?.available && dasha.currentMahadasha) {
    const md = dasha.currentMahadasha;
    const ad = dasha.currentAntardasha;
    const ch = DASHA_CHAPTER[md.lordId];
    const subTone = ad && ad.lordId !== md.lordId ? SUB_PERIOD_TONE[ad.lordId] : null;
    const mainInsight = ch ? ch.main : 'This period emphasizes steady focus and practical choices.';
    const detail = [
      'This long-term chapter sets the broader backdrop, while the shorter Antardasha highlights what feels most active right now.',
      subTone ? `In the nearer term, attention may shift toward ${subTone}.` : null,
    ]
      .filter(Boolean)
      .join(' ');

    sections.push({
      id: 'dasha',
      title: 'Your Current Chapter',
      mainInsight,
      detail,
      meaning: [mainInsight, detail].filter(Boolean).join(' '),
      examples: [
        ch?.example || 'You may notice shifting priorities over the coming months rather than sudden single-day changes.',
      ],
      strengths: [
        GRAHA_STRENGTH_THEME[md.lordId]
          ? `Long-term backdrop supports developing ${GRAHA_STRENGTH_THEME[md.lordId]}.`
          : null,
        ad && GRAHA_STRENGTH_THEME[ad.lordId] && ad.lordId !== md.lordId
          ? `Shorter sub-period highlights ${GRAHA_STRENGTH_THEME[ad.lordId]}.`
          : null,
      ].filter(Boolean),
      workOn: ch?.watch || 'Keep expectations realistic as priorities evolve.',
      watchFor: ch?.watch || 'Keep expectations realistic as priorities evolve.',
      action: ch?.action || 'Review which commitments deserve your energy over the next few months.',
      why: 'Derived from your calculated Vimshottari Mahadasha and Antardasha dates—no invented dates or guaranteed outcomes.',
      fact: `${md.lordName} Mahadasha (${md.startIso} → ${md.endIso})${
        ad ? ` · ${ad.lordName} Antardasha (${ad.startIso} → ${ad.endIso})` : ''
      }${dasha.approximate ? ' (approx., no birth time)' : ''}.`,
      facts: [
        `Mahadasha (long-term chapter): ${md.lordName} (${md.startIso} → ${md.endIso})`,
        ad ? `Antardasha (shorter sub-period): ${ad.lordName} (${ad.startIso} → ${ad.endIso})` : null,
        dasha.approximate ? 'Approximate dates because birth time is unknown.' : null,
      ].filter(Boolean),
    });
  } else if (dasha && !dasha.available) {
    limitations.push(dasha.reason);
  }

  // 6. Today & Near-Term Timing (Gochar + Sade Sati + mixed/aligned honesty)
  if (gochar) {
    const { saturn, jupiter, rahu, ketu, moon: trMoon } = gochar.majorTransits;
    const factParts = [
      saturn && `Shani in ${saturn.rashiSanskrit}${saturn.houseFromMoon ? ` (H${saturn.houseFromMoon} from Moon)` : ''}`,
      jupiter && `Guru in ${jupiter.rashiSanskrit}${jupiter.houseFromMoon ? ` (H${jupiter.houseFromMoon} from Moon)` : ''}`,
      rahu && `Rahu in ${rahu.rashiSanskrit} / Ketu in ${ketu.rashiSanskrit}`,
      trMoon && `Chandra in ${trMoon.rashiSanskrit}${trMoon.houseFromMoon ? ` (H${trMoon.houseFromMoon} from Moon)` : ''}`,
    ].filter(Boolean);

    const bits = [];
    let mainInsight = 'Today favours steady follow-through over forcing big changes.';
    if (trMoon?.houseFromMoon && MOON_TODAY_NOTE[trMoon.houseFromMoon]) {
      mainInsight = MOON_TODAY_NOTE[trMoon.houseFromMoon];
    }
    const sadeActive = gochar.sadeSati?.active === true;
    const jupArea = jupiter?.houseFromMoon ? LAGNA_LORD_LIFE_FOCUS[jupiter.houseFromMoon] : null;

    if (sadeActive && jupArea) {
      bits.push(
        `This is a mixed temporary picture: Saturn’s slower stretch asks for patience and realistic pacing, while Jupiter offers wider support around ${jupArea}.`
      );
    } else if (sadeActive) {
      bits.push(
        'In the background, Saturn’s slower stretch favours trimming extra obligations and pacing yourself rather than expecting shortcuts.'
      );
    } else if (gochar.sadeSati?.active === null) {
      bits.push('A longer-term pacing check requires confirming your birth time.');
    } else if (jupArea && !motifs.has(`lagna-house-${jupiter.houseFromMoon}`)) {
      bits.push(`Longer-term transit support currently tilts toward ${jupArea}.`);
    }

    if (bits.length === 0) {
      bits.push('Let small, practical wins set the tone rather than waiting for dramatic signals.');
    }

    sections.push({
      id: 'gochar',
      title: 'What Today Feels Like',
      mainInsight,
      detail: bits.join(' '),
      meaning: [mainInsight, ...bits].join(' '),
      examples: [
        'Short-term Moon transits set the daily mood, while slower Saturn and Jupiter transits shape the broader multi-month climate.',
      ],
      strengths: [
        jupArea ? `Supportive background emphasis around ${jupArea}.` : 'Steady room to handle one clear priority at a time.',
      ],
      workOn: sadeActive
        ? 'Rest is maintenance, not falling behind—do not push past fatigue to prove speed.'
        : 'Keep your schedule uncluttered enough to respond calmly.',
      watchFor: sadeActive
        ? 'Rest is maintenance, not falling behind.'
        : 'Keep your schedule uncluttered enough to respond calmly.',
      action: sadeActive
        ? 'Pick one manageable commitment to finish well today and protect real recovery time afterward.'
        : 'Handle one lingering practical task before adding anything new to your plate.',
      why: 'Separates the fast-moving daily Moon transit from slower Saturn/Jupiter background transits and calculated Sade Sati status.',
      fact: `${factParts.join(' · ')} (${gochar.dateKey}, Lahiri ${gochar.ayanamsaFormatted}).`,
      facts: factParts,
    });
  }

  return {
    system: 'Vedic (Parashari Jyotish)',
    sections,
    limitations,
    disclaimer: VEDIC_DISCLAIMER,
  };
}
