/**
 * Plain-language Western astrology behavioural portraits keyed by sign.
 * Written in concise, everyday English — zero textbook clichés, zero jargon.
 */

export const SUN_CORE_INTERPRETATIONS = Object.freeze({
  aries: 'You learn faster by starting something rough and fixing it mid-way than by planning every detail first. Waiting on someone else’s green light drains you more than the risk of getting it wrong.',
  taurus: 'Once you decide something matters, you rarely change your mind just to please the room. You trust proof over promises, and lose patience quickly with rushed or sloppy work.',
  gemini: 'You get bored with single-track routines faster than you admit. Switching between ideas keeps your mind sharp, though too many open tabs can leave good work half-finished.',
  cancer: 'You rarely forget how someone treated you when things were awkward. You prefer building a tight circle of people you genuinely trust over collecting casual acquaintances.',
  leo: 'You put real heart into what you do, and feeling overlooked hurts far more than direct criticism. Encouragement unlocks your best work faster than pressure ever does.',
  virgo: 'You catch small flaws almost instinctively, often stepping in to fix them before anyone else notices. Your hardest critic tends to be your own voice, not outside expectations.',
  libra: 'You instinctively spot what feels unfair and look for a workable compromise fast. The trap is saying yes too smoothly while delaying what you actually want.',
  scorpio: 'Polite small talk rarely holds your attention. You watch what people do rather than what they claim, and once trust breaks, you rarely reopen the same door fully.',
  sagittarius: 'You need room to test ideas for yourself instead of following rules just because they exist. Feeling boxed into small, predictable routines quickly wears down your energy.',
  capricorn: 'You care less about loud praise than about knowing you actually built something solid. Under pressure, you often take on extra weight silently instead of asking for backup.',
  aquarius: 'You rarely accept consensus as proof that an idea works. You are warm toward people who think for themselves, yet keep a quiet distance when group pressure turns loud.',
  pisces: 'You absorb the unspoken mood of a room long before anyone names it. Without quiet recovery time alone, you can start mistaking other people’s stress for your own.',
});

export const MOON_EMOTIONAL_INTERPRETATIONS = Object.freeze({
  aries: 'When frustrated, you would rather clear the air immediately than sit on it overnight. Going for a walk or finishing one quick task resets your mood faster than talking in circles.',
  taurus: 'Predictable routines calm you far more than pep talks. Good sleep, familiar surroundings, and steady reassurance do most of the heavy lifting when life feels noisy.',
  gemini: 'Talking or writing things out helps you untangle a bad mood. The catch is that analysing the same moment ten different ways can keep you restless longer than necessary.',
  cancer: 'Hurt feelings rarely pass quickly—you often replay them privately while keeping your outward tone polite. Feeling genuinely safe at home restores your energy fastest.',
  leo: 'You feel things warmly and openly when you trust the room, yet pull back sharply if you feel dismissed. Simple, sincere appreciation steadies you better than grand gestures.',
  virgo: 'When anxious, you tend to tidy, organise, or double-check small tasks instead of slowing down. Naming what is actually worrying you eases the tightness faster than perfecting a list.',
  libra: 'Tension around you drains your peace almost immediately. Agreeing quickly feels easier in the moment, though unspoken preferences eventually turn into quiet frustration.',
  scorpio: 'You rarely react on the spot when something stings. You process it alone first, and often notice how deeply it affected you only after the conversation has passed.',
  sagittarius: 'Feeling cornered stirs restlessness fast. You recover quickest when you can zoom out, laugh at the mess, or picture the next step forward instead of dwelling on yesterday.',
  capricorn: 'You stay remarkably composed during a hard moment, then feel the full weight of it days later when things quiet down. Sharing it with one trusted person lightens the load.',
  aquarius: 'When upset, you often step back and examine your own feelings like an outsider. Friendship-style warmth helps you open up without feeling crowded or pressured.',
  pisces: 'You pick up on tension even when nobody says a word. Alone time, music, or simply stepping away from screens keeps your own head clear.',
});

export const RISING_INTERPRETATIONS = Object.freeze({
  aries: 'People usually read you as direct and ready to act, even when you are still figuring out your next step.',
  taurus: 'You come across as calm and unhurried, which makes others relax—even if you feel impatient underneath.',
  gemini: 'You break the ice easily and notice subtle details in conversation right away, often hiding deeper nerves behind humour.',
  cancer: 'At first meeting you seem approachable yet careful, quietly testing whether a new room feels trustworthy.',
  leo: 'Others tend to notice your presence quickly and assume you feel confident, even on days you are doubting yourself.',
  virgo: 'You often appear composed and observant in unfamiliar settings, quietly sorting out how things work before jumping in.',
  libra: 'You put new people at ease effortlessly and tend to sound diplomatic, even when you hold a sharper opinion privately.',
  scorpio: 'You give very little away early on; people often sense calm intensity before they actually know what you think.',
  sagittarius: 'You come across as open, blunt, and upbeat, which helps strangers talk to you honestly right away.',
  capricorn: 'Others often read you as reliable and serious from the start, sometimes assuming you have everything handled on your own.',
  aquarius: 'You naturally stand slightly outside the crowd—curious and polite, yet visibly uninterested in pretending to fit in.',
  pisces: 'People tend to open up to you quickly because your manner feels gentle and unthreatening.',
});

export const MERCURY_COMMUNICATION = Object.freeze({
  aries: 'You prefer blunt, short answers and quickly lose patience with people who circle around the point.',
  taurus: 'You think things through before speaking and trust practical examples far more than flashy theories.',
  gemini: 'Your mind jumps across connections rapidly—great for brainstorming, harder when a topic needs slow patience.',
  cancer: 'Tone matters to you as much as facts; a sharp phrase can shut down a conversation even if the logic holds.',
  leo: 'You explain ideas vividly when you believe in them, and hate sounding tentative in front of others.',
  virgo: 'You turn messy conversations into clear checklists quickly, though you can edit yourself too harshly.',
  libra: 'You naturally frame ideas so both sides feel heard, sometimes softening your own view too much.',
  scorpio: 'You skip surface chatter and listen for what is left unsaid—small contradictions rarely get past you.',
  sagittarius: 'You lead with the big picture and honest opinions, occasionally skipping fine details along the way.',
  capricorn: 'You keep dialogue practical and concise, valuing credibility and real follow-through over hype.',
  aquarius: 'You like testing unconventional angles and questioning lazy assumptions—even in casual debates.',
  pisces: 'You understand moods and stories faster than rigid bullet points, sometimes struggling to sound blunt when needed.',
});

export const VENUS_LOVE = Object.freeze({
  aries: 'You lose spark quickly when things feel overly cautious; direct affection and shared momentum keep you interested.',
  taurus: 'Reliability speaks louder to you than dramatic speeches—showing up consistently is how trust grows.',
  gemini: 'Good conversation is non-negotiable for you; without curiosity and banter, closeness cools off fast.',
  cancer: 'You invest deeply once you feel emotionally safe, and notice small shifts in warmth immediately.',
  leo: 'You give generously when you feel genuinely valued, and pull back when effort feels taken for granted.',
  virgo: 'You show care through practical help and paying attention to small things, even if you rarely make big speeches.',
  libra: 'Fairness and mutual effort matter deeply; one-sided dynamics wear down your affection quietly.',
  scorpio: 'Half-hearted closeness does not work for you—you would rather have real honesty than polite comfort.',
  sagittarius: 'You thrive with someone who treats you like a teammate with room to breathe, not a project to manage.',
  capricorn: 'You move slowly at first, take promises literally, and show devotion through steady, long-term effort.',
  aquarius: 'You need friendship and mental freedom inside romance; jealousy or control pushes you away fast.',
  pisces: 'You read subtle emotional cues easily and offer real patience, though clear boundaries keep you from over-giving.',
});

export const CAREER_THEMES = Object.freeze({
  aries: 'Roles where you can launch things, solve urgent problems, and keep real autonomy over how you work.',
  taurus: 'Work built on steady quality, tangible results, and patience—finance, design, food, craft, or long-term ops.',
  gemini: 'Fast-moving roles built around writing, teaching, software, media, or connecting dots across teams.',
  cancer: 'People-centred work that prizes trust, care, and memory—health, education, hospitality, or community roles.',
  leo: 'Visible roles where creative direction, mentoring, or clear storytelling let you own the result.',
  virgo: 'Analytical, editing, engineering, health, or quality-driven work where accuracy genuinely changes the outcome.',
  libra: 'Roles balancing judgment, negotiation, aesthetics, and collaboration—law, design, strategy, or mediation.',
  scorpio: 'Investigative, technical, research, psychology, or high-stakes roles that reward depth over surface speed.',
  sagittarius: 'Teaching, publishing, travel, strategy, or global roles tied to big questions and room to explore.',
  capricorn: 'Leadership, systems, architecture, governance, or long-horizon projects where consistency compounds.',
  aquarius: 'Technology, research, product design, or forward-looking work that improves outdated systems.',
  pisces: 'Visual arts, music, film, healing work, or empathetic service where intuition matters as much as skill.',
});

export const ELEMENT_STRENGTHS = Object.freeze({
  Fire: 'You generate momentum quickly instead of waiting for someone else to set the pace.',
  Earth: 'You turn rough ideas into concrete steps and stay steady when excitement fades.',
  Air: 'You step back under pressure, spot better angles, and untangle confusion with clear words.',
  Water: 'You catch unspoken shifts in people and situations long before they become obvious.',
});

export const ELEMENT_GROWTH = Object.freeze({
  Fire: 'Slow down long enough to finish one priority cleanly before chasing the next spark.',
  Earth: 'Leave a little room for spontaneous detours instead of locking every hour into routine.',
  Air: 'Pause to check what you actually feel—not just what makes logical sense on paper.',
  Water: 'Say your boundaries out loud earlier, before quiet frustration turns into withdrawal.',
});

// Plain everyday life arenas (zero "House 10" jargon in reading prose!)
export const HOUSE_THEMES = Object.freeze({
  1: 'personal presence and how you handle pressure',
  2: 'money, security, and what you refuse to compromise',
  3: 'everyday conversations, learning, and local routines',
  4: 'home life, privacy, and emotional recharge',
  5: 'creativity, joy, and taking light-hearted risks',
  6: 'daily habits, workload, and physical stamina',
  7: 'close partnerships and one-on-one trust',
  8: 'shared trust, private worries, and handling big shifts',
  9: 'learning, beliefs, travel, and seeing the bigger picture',
  10: 'career, responsibility, and public reputation',
  11: 'friendships, communities, and longer-term goals',
  12: 'rest, solitude, and letting go of leftover stress',
});
