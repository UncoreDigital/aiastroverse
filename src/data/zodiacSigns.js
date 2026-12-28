/**
 * Static metadata for all 12 Western zodiac sun signs in traditional order.
 * Contains no predictions or lucky attributes.
 */
export const ZODIAC_SIGNS = Object.freeze([
  {
    id: 'aries',
    name: 'Aries',
    symbol: '♈︎',
    dateRange: 'Mar 21 – Apr 19',
    element: 'Fire',
  },
  {
    id: 'taurus',
    name: 'Taurus',
    symbol: '♉︎',
    dateRange: 'Apr 20 – May 20',
    element: 'Earth',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    symbol: '♊︎',
    dateRange: 'May 21 – Jun 20',
    element: 'Air',
  },
  {
    id: 'cancer',
    name: 'Cancer',
    symbol: '♋︎',
    dateRange: 'Jun 21 – Jul 22',
    element: 'Water',
  },
  {
    id: 'leo',
    name: 'Leo',
    symbol: '♌︎',
    dateRange: 'Jul 23 – Aug 22',
    element: 'Fire',
  },
  {
    id: 'virgo',
    name: 'Virgo',
    symbol: '♍︎',
    dateRange: 'Aug 23 – Sep 22',
    element: 'Earth',
  },
  {
    id: 'libra',
    name: 'Libra',
    symbol: '♎︎',
    dateRange: 'Sep 23 – Oct 22',
    element: 'Air',
  },
  {
    id: 'scorpio',
    name: 'Scorpio',
    symbol: '♏︎',
    dateRange: 'Oct 23 – Nov 21',
    element: 'Water',
  },
  {
    id: 'sagittarius',
    name: 'Sagittarius',
    symbol: '♐︎',
    dateRange: 'Nov 22 – Dec 21',
    element: 'Fire',
  },
  {
    id: 'capricorn',
    name: 'Capricorn',
    symbol: '♑︎',
    dateRange: 'Dec 22 – Jan 19',
    element: 'Earth',
  },
  {
    id: 'aquarius',
    name: 'Aquarius',
    symbol: '♒︎',
    dateRange: 'Jan 20 – Feb 18',
    element: 'Air',
  },
  {
    id: 'pisces',
    name: 'Pisces',
    symbol: '♓︎',
    dateRange: 'Feb 19 – Mar 20',
    element: 'Water',
  },
]);

export const ZODIAC_BY_ID = new Map(
  ZODIAC_SIGNS.map((sign) => [sign.id, sign])
);
