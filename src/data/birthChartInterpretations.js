/**
 * Traditional Western astrology interpretation tables keyed by exact zodiac sign.
 * Kept strictly separate from React components and framed as an interpretive
 * storytelling framework rather than scientific personality prediction.
 */

export const SUN_CORE_INTERPRETATIONS = Object.freeze({
  aries: 'Your core drive is fuelled by initiative, candour, and the spark of starting fresh. You tend to learn fastest by stepping directly into experience rather than waiting for ideal certainty.',
  taurus: 'You bring grounded steadiness, sensory appreciation, and quiet endurance to whatever you value. Building something tangible and dependable gives your life deep meaning.',
  gemini: 'Curiosity, adaptability, and lively mental exchange define your core spirit. You thrive when learning across multiple interests and translating ideas between people.',
  cancer: 'Tenderness, protectiveness, and keen emotional memory sit at the heart of your identity. Creating a safe harbour for yourself and loved ones motivates your choices.',
  leo: 'Warm self-expression, generosity, and creative pride animate your core nature. You naturally brighten rooms when you feel encouraged to create from the heart.',
  virgo: 'Discernment, craft, and a quiet desire to make life work smoothly guide your energy. You notice subtle details others miss and express care through helpful precision.',
  libra: 'Balance, fairness, and aesthetic grace form the compass of your identity. You seek harmonious collaboration and weigh multiple perspectives before committing.',
  scorpio: 'Emotional depth, fierce loyalty, and an instinct for truth shape your core vitality. You are drawn beneath polite surfaces toward genuine transformation and trust.',
  sagittarius: 'Exploration, optimism, and the search for broader meaning energize your spirit. Freedom to learn, travel, or question inherited assumptions keeps you thriving.',
  capricorn: 'Quiet ambition, accountability, and patient craftsmanship anchor your identity. You respect endurance and feel proudest when long-term effort yields lasting results.',
  aquarius: 'Originality, independent thought, and concern for the collective spark your core drive. You question routine conventions to imagine fairer, smarter possibilities.',
  pisces: 'Empathy, imagination, and quiet receptivity colour how you move through life. You sense subtle moods effortlessly and thrive with space for creative wonder.',
});

export const MOON_EMOTIONAL_INTERPRETATIONS = Object.freeze({
  aries: 'Emotionally, you process feelings quickly and honestly—preferring open expression over lingering tension. Physical movement and small autonomous wins help reset your mood.',
  taurus: 'Your emotional rhythm seeks comfort, predictable warmth, and sensory calm. Unhurried routines, good food, and dependable affection help you feel deeply settled.',
  gemini: 'You make sense of emotions by talking, writing, or exploring new perspectives. Variety keeps restlessness at bay, while quiet breathing pauses calm mental over-analysis.',
  cancer: 'Deeply attuned to home, belonging, and subtle emotional shifts, you feel safest around gentle loyalty. Restorative solitude helps replenish the care you offer others.',
  leo: 'Feelings arrive warmly and vividly—you flourish when appreciated sincerely and given room for creative play. Offering warmth generously feeds your emotional vitality.',
  virgo: 'You soothe worry by organizing thoughts, tending practical details, and serving kindly. Self-compassion matters deeply when your inner critic sets standards too high.',
  libra: 'Emotional peace flourishes through harmony, courteous dialogue, and pleasant surroundings. Learning to voice your own preference early keeps resentment from quietly building.',
  scorpio: 'Your inner world runs deep, private, and fiercely loyal. Trust grows slowly through honesty; safe creative or reflective outlets help release intense feelings constructively.',
  sagittarius: 'Hope, wide horizons, and humour help you rebound swiftly from heavy moods. Feeling hemmed in stirs restlessness, so space for curiosity keeps your heart buoyant.',
  capricorn: 'Steady and composed on the surface, you often process feelings privately while staying dependable. Sharing vulnerability with trusted people eases self-imposed weight.',
  aquarius: 'You value emotional breathing room and often step back to understand feelings objectively. Friendship-rooted closeness lets warmth unfold naturally without pressure.',
  pisces: 'Porous and poetic, you absorb the emotional weather around you effortlessly. Gentle boundaries, music, rest, and nature act as vital sanctuaries for your sensitivity.',
});

export const RISING_INTERPRETATIONS = Object.freeze({
  aries: 'People often meet you as direct, alert, and ready to move. Your first instinct is to engage life head-on with candid energy.',
  taurus: 'You project a calm, reassuring poise that puts others at ease. You prefer entering new environments thoughtfully at your own unhurried pace.',
  gemini: 'Animated, curious, and observant, you read rooms quickly and break the ice easily through wit and friendly questions.',
  cancer: 'Your outward presence feels gentle, attentive, and protective. You tend to test the emotional temperature of new spaces before opening fully.',
  leo: 'Warmth, composure, and natural presence make you easy to notice. Others often sense creative confidence and generosity right away.',
  virgo: 'Thoughtful, neat, and quietly perceptive, you greet new situations by observing how everything fits together before speaking.',
  libra: 'Approachable, diplomatic, and aesthetically attuned, you naturally seek smooth rapport and ease tension in social introductions.',
  scorpio: 'Composed, watchful, and magnetic, you project quiet intensity and reveal yourself gradually only once trust feels earned.',
  sagittarius: 'Open, enthusiastic, and good-humoured, you bring a sense of wide possibility and honest candour to first impressions.',
  capricorn: 'Measured, reliable, and quietly capable, you often seem mature and focused even in unfamiliar territory.',
  aquarius: 'Independent, observant, and refreshingly unconventional, you naturally stand slightly apart while staying curious about everyone.',
  pisces: 'Soft-spoken, intuitive, and empathetic, your presence invites confidences and carries an understated artistic ease.',
});

export const MERCURY_COMMUNICATION = Object.freeze({
  aries: 'Crisp, candid, and fast on your feet—you prefer straight answers and spark lively brainstorming.',
  taurus: 'Deliberate, grounded, and practical—you speak thoughtfully and value ideas you can actually use.',
  gemini: 'Quick, witty, and multi-layered—you connect concepts rapidly and enjoy playful intellectual banter.',
  cancer: 'Intuitive, empathetic, and story-driven—tone and emotional safety matter as much as bare facts.',
  leo: 'Expressive, warm, and persuasive—you communicate vividly and naturally inspire attention.',
  virgo: 'Clear, structured, and observant—you excel at spotting small errors and turning confusion into order.',
  libra: 'Balanced, tactful, and persuasive—you naturally weigh both sides and frame ideas graciously.',
  scorpio: 'Focused, probing, and perceptive—you dislike shallow chatter and look straight for underlying motives.',
  sagittarius: 'Big-picture, candid, and philosophical—you enjoy bold questions, storytelling, and honest debate.',
  capricorn: 'Concise, pragmatic, and strategic—you prize clarity, credibility, and realistic planning.',
  aquarius: 'Original, analytical, and forward-looking—you relish fresh theories and unexpected angles.',
  pisces: 'Imaginative, poetic, and impressionistic—you communicate fluently through metaphor, art, and intuition.',
});

export const VENUS_LOVE = Object.freeze({
  aries: 'In love, you value sparkle, honesty, and shared adventure—affection feels brightest when it stays direct and spirited.',
  taurus: 'Devoted, sensual, and loyal, you show care through comforting consistency, touch, and enduring presence.',
  gemini: 'Mental chemistry is your love language—witty conversation, curiosity, and playful friendship deepen intimacy.',
  cancer: 'Tender, nurturing, and deeply loyal, you blossom in relationships built on emotional warmth and mutual care.',
  leo: 'Generous, playful, and warm-hearted, you delight in heartfelt celebration and sincere mutual admiration.',
  virgo: 'Thoughtful acts of care, attentive listening, and quiet reliability speak far louder to you than grand clichés.',
  libra: 'Romance, fairness, and graceful companionship guide your heart—you thrive in balanced partnership.',
  scorpio: 'Deeply devoted and magnetic, you seek emotional honesty, unshakeable trust, and soulful closeness.',
  sagittarius: 'Friendship, laughter, and room to explore keep affection thriving—you admire honesty and generous spirit.',
  capricorn: 'Steady, committed, and protective, you invest deeply once trust is earned and respect lasting loyalty.',
  aquarius: 'Authentic friendship, shared ideals, and mutual independence create the safest space for your affection.',
  pisces: 'Compassionate, romantic, and gentle, you love wholeheartedly through empathy, imagination, and quiet grace.',
});

export const CAREER_THEMES = Object.freeze({
  aries: 'Independent initiatives, leadership, entrepreneurship, athletics, and fast-moving problem solving.',
  taurus: 'Design, finance, culinary arts, architecture, sustainability, and roles requiring patient craft.',
  gemini: 'Writing, media, teaching, software, communications, translation, and versatile research.',
  cancer: 'Healthcare, hospitality, counselling, community building, education, and nurturing environments.',
  leo: 'Creative direction, performing arts, leadership, brand storytelling, mentorship, and public vision.',
  virgo: 'Analysis, medicine, engineering, editing, operations, craft, and quality-focused problem solving.',
  libra: 'Law, diplomacy, design, curation, human relations, aesthetics, and collaborative strategy.',
  scorpio: 'Research, psychology, investigation, crisis leadership, finance, medicine, and deep transformation.',
  sagittarius: 'Education, publishing, law, travel, philosophy, international work, and big-picture strategy.',
  capricorn: 'Management, architecture, engineering, governance, long-range strategy, and structured mastery.',
  aquarius: 'Technology, science, social innovation, humanitarian networks, systems design, and forward vision.',
  pisces: 'Music, film, visual arts, healing professions, spiritual care, photography, and empathetic service.',
});

export const ELEMENT_STRENGTHS = Object.freeze({
  Fire: 'Natural enthusiasm, courage, and an ability to energize people around new possibilities.',
  Earth: 'Grounded follow-through, practical judgment, and steady reliability under pressure.',
  Air: 'Clear perspective, curiosity, adaptability, and skill with ideas and dialogue.',
  Water: 'Emotional intelligence, intuition, empathy, and creative sensitivity.',
});

export const ELEMENT_GROWTH = Object.freeze({
  Fire: 'Cultivate tiny daily sparks of play, physical movement, and courageous self-expression.',
  Earth: 'Anchor lofty plans with calm routines, sensory rest, and practical step-by-step habits.',
  Air: 'Step back periodically to gather fresh perspective, journal thoughts, and talk ideas aloud.',
  Water: 'Carve out unhurried quiet time to check in with feelings beneath busy obligations.',
});

export const HOUSE_THEMES = Object.freeze({
  1: 'Self, vitality & first impressions',
  2: 'Values, resources & personal security',
  3: 'Communication, curiosity & local ties',
  4: 'Home, roots & emotional sanctuary',
  5: 'Creativity, romance & joyful play',
  6: 'Daily rhythms, craft & wellbeing',
  7: 'Partnerships & one-to-one mirrors',
  8: 'Transformation, shared trust & depth',
  9: 'Learning, travel & broader meaning',
  10: 'Career, public path & legacy',
  11: 'Friendships, community & future hopes',
  12: 'Rest, solitude & inner reflection',
});
