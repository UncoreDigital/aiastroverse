/**
 * Plain-Language Vedic (Parashari Jyotish) Interpretation Engine.
 *
 * Strictly separates:
 *   - `mainInsight`, `meaning`, `watchFor`: everyday conversational reflection
 *     combining multiple calculated sidereal factors (zero jargon required)
 *   - `fact`: supporting technical sidereal placement / Dasha / Gochar details
 *     kept secondary for readers who want to verify the chart math
 *
 * Zero Western tropical terminology, zero orb-based Western aspects, zero fear-based
 * or guaranteed predictions.
 */

import { cleanSentence, createMotifTracker } from '../../engine/interpretation/copyHelpers.js';

const LAGNA_APPROACH = Object.freeze({
  mesha: 'You prefer figuring things out by jumping in rather than rehearsing every step in advance.',
  vrishabha: 'You take your time before agreeing to change, and rarely rush a choice just to satisfy someone else.',
  mithuna: 'You stay mentally alert around new people, often spotting the real question before the room gets to it.',
  karka: 'You read the mood of a room almost immediately, and hold back until it feels safe to speak plainly.',
  simha: 'You carry yourself with quiet self-respect and hate feeling sidelined in work you genuinely care about.',
  kanya: 'You notice what is slightly off before anyone else mentions it, and tend to fix problems quietly.',
  tula: 'You look for a workable middle ground fast, sometimes weighing both sides long after others have moved on.',
  vrishchika: 'You give very little away at first meeting, preferring to watch how people behave before trusting them.',
  dhanu: 'You get restless with small talk and petty rules, looking straight for the bigger reason behind what you do.',
  makara: 'You tend to sound composed even when you feel unsure, and take pride in being the one who stays steady.',
  kumbha: 'You rarely accept "that is how it is done" as a final answer, even when you keep your doubts polite.',
  meena: 'You pick up on unspoken stress quickly and often need quiet time afterward to reset your own head.',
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

const CHANDRA_HABIT = Object.freeze({
  mesha: 'When something frustrates you, you would rather clear the air immediately than sit on it overnight.',
  vrishabha: 'You handle stress best when your routine stays predictable, even if the outside problem is still unsolved.',
  mithuna: 'Talking through a worry helps you untangle it, though replaying the same story too long can keep you stuck.',
  karka: 'Hurt feelings often linger privately long after everyone else assumes the conversation is over.',
  simha: 'Feeling unappreciated stings more than criticism itself, especially when you put real effort into showing up.',
  kanya: 'When anxious, you tend to tighten up around small details—cleaning, fixing, or double-checking instead of resting.',
  tula: 'You often agree to keep the peace first, then notice resentment building when your own preference gets ignored.',
  vrishchika: 'You rarely react on the spot when something hits a nerve; you file it away, process it alone, and pull back quietly.',
  dhanu: 'You bounce back fastest when you can step back, laugh at the absurdity, or picture a way forward.',
  makara: 'You tend to stay practical during a hard moment, then realise days later how heavy it actually felt.',
  kumbha: 'Under pressure you shift into observing your feelings from a distance rather than letting anyone see them.',
  meena: 'Other people’s tension drains you faster than you admit, so solitude acts as genuine recovery rather than avoidance.',
});

const NAKSHATRA_PATTERN = Object.freeze({
  Ashwini: 'Once you decide to act, waiting around frustrates you more than making a small mistake.',
  Bharani: 'You can endure heavy stretches quietly, though holding back frustration too long builds sudden pressure.',
  Krittika: 'You cut straight to what feels false or unnecessary—sometimes more sharply than people expect.',
  Rohini: 'Quality and comfort matter deeply to you, and rushed or careless environments wear you down quickly.',
  Mrigashira: 'Even when life looks settled, part of you stays restless, checking whether there is a better question to ask.',
  Ardra: 'Hard resets tend to sharpen your judgment rather than break it, once the initial shock passes.',
  Punarvasu: 'You have a knack for restarting cleanly after a setback instead of staying bitter about what failed.',
  Pushya: 'You quietly take care of what needs holding together, sometimes forgetting to ask who is checking on you.',
  Ashlesha: 'You notice subtle motives quickly, which protects you well—though it can make lowering your guard difficult.',
  Magha: 'Respect and fairness matter more to you than quick wins; feeling dismissed undermines your motivation fast.',
  'Purva Phalguni': 'You do your best work when life has warmth and breathing room, not when every hour feels like a test.',
  'Uttara Phalguni': 'You take promises seriously and feel genuinely bothered when others treat commitments casually.',
  Hasta: 'Working through practical steps with your own hands or plans steadies your mind faster than abstract advice.',
  Chitra: 'You care about how things are built and presented, and mediocre execution quietly irritates you.',
  Swati: 'Feeling boxed in by someone else’s pace drains your energy faster than hard work itself.',
  Vishakha: 'Once a goal matters to you, you stay unusually stubborn about reaching it—even if progress looks slow.',
  Anuradha: 'You stick by people through awkward phases, yet expect the same quiet loyalty when things get inconvenient.',
  Jyeshtha: 'You often end up acting as the steady, protective one in a group, even when you would like backup too.',
  Mula: 'Half-answers rarely satisfy you; you would rather face an uncomfortable truth than stay politely confused.',
  'Purva Ashadha': 'You persuade best when you genuinely believe in something—forced compromise drains your conviction quickly.',
  'Uttara Ashadha': 'You play the long game instinctively and lose patience with shortcuts that undermine your credibility.',
  Shravana: 'You remember what people say and how they say it, learning more from listening than from debating.',
  Dhanishta: 'You care about timing and rhythm, and get frustrated when teams move out of sync or waste momentum.',
  Shatabhisha: 'You need stretches of uninterrupted privacy to sort out your own thinking without outside opinions.',
  'Purva Bhadrapada': 'You often swing between pragmatic routines and big, unconventional questions about where life is going.',
  'Uttara Bhadrapada': 'You handle slow, complicated problems better than sudden chaos, staying calm while others panic.',
  Revati: 'You prefer closing chapters kindly and cleanly rather than burning bridges just to feel done.',
});

const DASHA_CHAPTER = Object.freeze({
  sun: {
    main: 'This chapter pushes you to take clearer ownership instead of blending into the background.',
    action: 'Step forward where your judgment matters, rather than waiting for permission or perfect approval.',
    watch: 'Watch out for turning every disagreement into a test of pride.',
  },
  moon: {
    main: 'This chapter puts emotional steadiness, home routines, and daily peace at the centre of your decisions.',
    action: 'Protect sleep, quiet evenings, and the people who let you drop your guard.',
    watch: 'Avoid making major commitments purely to escape a passing bad mood.',
  },
  mars: {
    main: 'This chapter rewards direct action, courage, and clearing out unfinished friction.',
    action: 'Tackle the problem you have been circling around in small, decisive steps.',
    watch: 'Pause before replying in anger—speed helps projects, not tense conversations.',
  },
  mercury: {
    main: 'This chapter leans toward learning, sharp conversations, and rethinking practical plans.',
    action: 'Write ideas down, ask blunt clarifying questions, and simplify scattered commitments.',
    watch: 'Do not confuse staying busy with making real progress.',
  },
  jupiter: {
    main: 'This chapter supports widening your options through learning, honest advice, and patient planning.',
    action: 'Say yes to projects that genuinely stretch your thinking rather than merely repeating old routines.',
    watch: 'Check the fine print before promising more than your schedule can hold.',
  },
  venus: {
    main: 'This chapter highlights comfort, creative work, and sorting out what makes relationships feel fair.',
    action: 'Invest time in partnerships and surroundings that leave you calmer, not drained.',
    watch: 'Avoid smoothing over real discomfort just to keep everyone smiling.',
  },
  saturn: {
    main: 'This chapter asks for steady effort, clearer limits, and taking long-term responsibility seriously.',
    action: 'Focus on durable habits and finish the slower work others quietly abandon.',
    watch: 'Stop measuring your worth by how much pressure you can carry without complaining.',
  },
  rahu: {
    main: 'This chapter pulls you toward unfamiliar roles, bigger goals, and testing what you have not tried yet.',
    action: 'Explore new environments deliberately while keeping one grounded routine intact.',
    watch: 'Watch for chasing urgency or recognition over what actually fits your life.',
  },
  ketu: {
    main: 'This chapter quietly strips away roles, habits, or expectations that no longer feel honest.',
    action: 'Give yourself room to step back, simplify, and keep only what still carries real meaning.',
    watch: 'Do not pull away from people who genuinely care just because solitude feels simpler.',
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
  9: 'Big principles still need a simple Tuesday-morning habit to stay grounded in real life.',
  10: 'Pause before taking credit for carrying the heaviest load—results speak louder than exhaustion.',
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
  1: 'Focus on your own pace today rather than reacting to everyone else’s urgency.',
  2: 'Practical decisions around money, errands, or blunt conversations land best right now.',
  3: 'A short check-in, message, or fresh approach can unblock something that felt stuck.',
  4: 'You may feel quieter than usual—protect home time and keep your evening simple.',
  5: 'Make room for work or company that feels energizing instead of purely dutiful.',
  6: 'A good day to clear small nagging tasks and take care of practical details.',
  7: 'Pay attention to how someone else is actually experiencing the conversation, not just your point.',
  8: 'Keep private plans low-key today and avoid forcing answers that need time to settle.',
  9: 'Stepping back to see the bigger picture eases friction over smaller details.',
  10: 'Work and responsibilities take centre stage; finish one visible task cleanly.',
  11: 'Friends, colleagues, or a helpful tip can save you unnecessary solo effort today.',
  12: 'Energy runs quieter today—rest early and delay non-urgent decisions if you can.',
});

export const VEDIC_DISCLAIMER =
  'Based on traditional Vedic astrology (sidereal) calculated locally on your device. Offered for personal reflection, not scientific, medical, legal, or financial advice.';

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
      'Without a birth time, your rising temperament, life-area emphasis, and exact chapter dates cannot be calculated accurately.'
    );
  }
  if (d1.grahaMap?.moon?.rashiUncertain) {
    limitations.push(
      'The Moon changed signs on your birth date, so Moon-based traits and daily transit insights are left blank rather than guessed.'
    );
  } else if (d1.grahaMap?.moon?.approximate) {
    limitations.push(
      'Because your birth time is unknown, chapter dates and emotional nuance are approximate.'
    );
  }

  // 1. Core Approach (Lagna × Lagna Lord placement & strength)
  if (d1.lagna && d1.lagnaLord) {
    const ll = d1.lagnaLord;
    const focus = LAGNA_LORD_LIFE_FOCUS[ll.house] || 'building steadier priorities';
    const strengthNote =
      ll.dignity?.status === 'exalted' || ll.dignity?.status === 'own_sign'
        ? 'That drive comes fairly naturally when you trust your instincts.'
        : ll.dignity?.status === 'debilitated'
        ? 'It may take more trial and error before you feel fully confident handling it.'
        : '';
    const mainInsight = LAGNA_APPROACH[d1.lagna.rashiId] || 'You navigate life thoughtfully on your own terms.';
    const detail = cleanSentence(
      `A lot of your energy repeatedly circles back to ${focus}. ${strengthNote} ${
        ll.retrograde ? 'You also tend to rethink big choices privately before showing anyone your final move.' : ''
      }`
    );
    const watchFor = LAGNA_LORD_WATCH[ll.house] || 'Pause before treating every urgent moment as an emergency.';

    motifs.claim(`lagna-house-${ll.house}`);

    sections.push({
      id: 'lagna',
      title: 'How You Meet Life',
      mainInsight,
      detail,
      meaning: [mainInsight, detail].join(' '),
      watchFor,
      fact: `Lagna in ${d1.lagna.rashiLabel} (${d1.lagna.formattedDegree}), ${d1.lagna.nakshatra.formatted}. Lagna lord ${ll.shortName} in ${ll.rashiLabel}, House ${ll.house}${ll.retrograde ? ' (Vakri)' : ''} · ${ll.dignity.label}.`,
    });
  }

  // 2. Emotional Habits (Moon Rashi × Nakshatra quality)
  const moon = d1.grahaMap.moon;
  if (moon && !moon.rashiUncertain) {
    const mainInsight = CHANDRA_HABIT[moon.rashiId] || 'You process stressful moments at your own internal pace.';
    const nakHabit = moon.nakshatraUncertain
      ? ''
      : NAKSHATRA_PATTERN[moon.nakshatra.name] || '';
    const watchFor = moon.nakshatraUncertain
      ? 'Confirm your birth time if you want sharper detail on your emotional habits.'
      : NAKSHATRA_LORD_WATCH[moon.nakshatra.lord] ||
        'Name what you need plainly before frustration builds quietly.';
    const detail = nakHabit || 'Pay attention to whether stress makes you speak up fast or withdraw quietly.';

    sections.push({
      id: 'chandra',
      title: 'How You Handle Feelings & Stress',
      mainInsight,
      detail,
      meaning: [mainInsight, nakHabit].filter(Boolean).join(' '),
      watchFor,
      fact: `Chandra in ${moon.rashiLabel} (${moon.formattedDegree})${moon.house ? `, House ${moon.house}` : ''}${
        moon.nakshatraUncertain ? ` · crossed ${moon.possibleNakshatras.join(' / ')}` : ` · ${moon.nakshatra.formatted}`
      }${moon.approximate ? ' · noon approx.' : ''}.`,
    });
  }

  // 3. Natural Strengths & Friction Points (D1 dignity + D9 consistency)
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
      mainInsight = `You tend to lean naturally on ${themes.join(' and ')}.`;
      parts.push(`Those areas usually come through reliably when other things feel uncertain.`);
    }
    if (stretched.length > 0) {
      const stretchThemes = stretched.slice(0, 2).map((g) => GRAHA_STRENGTH_THEME[g.id]).filter(Boolean);
      parts.push(
        `By contrast, ${stretchThemes.join(' and ')} may feel harder won—not missing, just requiring conscious practice instead of running on autopilot.`
      );
    }
    if (vargottama.length > 0) {
      parts.push(
        'Parts of your temperament stay remarkably consistent under pressure rather than shifting easily with the crowd.'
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
      watchFor,
      fact: factParts.join(' · '),
    });
  }

  // 4. Current Life Chapter (Vimshottari Dasha × Antardasha)
  if (dasha?.available && dasha.currentMahadasha) {
    const md = dasha.currentMahadasha;
    const ad = dasha.currentAntardasha;
    const ch = DASHA_CHAPTER[md.lordId];
    const subTone = ad && ad.lordId !== md.lordId ? SUB_PERIOD_TONE[ad.lordId] : null;
    const mainInsight = ch ? ch.main : 'This period emphasizes steady focus and practical choices.';
    const detail = [
      ch?.action,
      subTone ? `In the nearer term, the day-to-day pull is toward ${subTone}.` : null,
    ]
      .filter(Boolean)
      .join(' ');

    sections.push({
      id: 'dasha',
      title: 'Your Current Chapter',
      mainInsight,
      detail,
      meaning: [mainInsight, detail].filter(Boolean).join(' '),
      watchFor: ch?.watch || 'Keep expectations realistic as priorities evolve.',
      fact: `${md.lordName} Mahadasha (${md.startIso} → ${md.endIso})${
        ad ? ` · ${ad.lordName} Antardasha (${ad.startIso} → ${ad.endIso})` : ''
      }${dasha.approximate ? ' (approx., no birth time)' : ''}.`,
    });
  } else if (dasha && !dasha.available) {
    limitations.push(dasha.reason);
  }

  // 5. Today & Near-Term Mood (Gochar + Sade Sati)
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
    if (gochar.sadeSati?.active === true) {
      bits.push(
        'In the background, you are in a slower, responsibility-heavy stretch where shortcuts rarely pay off—trim extra obligations and pace yourself instead of pushing harder.'
      );
    } else if (gochar.sadeSati?.active === null) {
      bits.push('A longer-term pacing check requires confirming your birth time.');
    }
    if (jupiter?.houseFromMoon) {
      const area = LAGNA_LORD_LIFE_FOCUS[jupiter.houseFromMoon];
      if (area && !motifs.has(`lagna-house-${jupiter.houseFromMoon}`)) {
        bits.push(`Wider support right now favours ${area}.`);
      }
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
      watchFor: gochar.sadeSati?.active === true
        ? 'Rest is maintenance, not falling behind.'
        : 'Keep your schedule uncluttered enough to respond calmly.',
      fact: `${factParts.join(' · ')} (${gochar.dateKey}, Lahiri ${gochar.ayanamsaFormatted}).`,
    });
  }

  return {
    system: 'Vedic (Parashari Jyotish)',
    sections,
    limitations,
    disclaimer: VEDIC_DISCLAIMER,
  };
}
