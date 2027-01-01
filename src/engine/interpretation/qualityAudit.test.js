import { describe, expect, it } from 'vitest';
import { calculateNatalChart } from '../../utils/birthChart.js';
import { buildDeepNatalReport } from './natalSynthesis.js';
import { buildFullVedicKundli } from '../../vedic/index.js';
import { getTransitDailyHoroscopes } from '../transits/dailyTransitHoroscope.js';

const BASE_LOC = {
  timeUnknown: false,
  city: 'Mumbai',
  country: 'India',
  lat: 19.076,
  lon: 72.8777,
  timeZone: 'Asia/Kolkata',
};

// 10 meaningfully distinct birth charts (including 2 same-Sun-sign Aries pairs)
const DIVERSE_CHARTS = [
  { id: 'c01-aries-am', name: 'Asha', dateOfBirth: '1995-03-28', timeOfBirth: '07:30', ...BASE_LOC },
  { id: 'c02-aries-pm', name: 'Meera', dateOfBirth: '1986-04-04', timeOfBirth: '14:15', ...BASE_LOC },
  { id: 'c03-taurus', name: 'Dev', dateOfBirth: '1991-05-09', timeOfBirth: '04:20', ...BASE_LOC },
  { id: 'c04-gemini', name: 'Riya', dateOfBirth: '1997-06-12', timeOfBirth: '19:45', ...BASE_LOC },
  { id: 'c05-cancer', name: 'Kabir', dateOfBirth: '1989-07-04', timeOfBirth: '11:10', ...BASE_LOC },
  { id: 'c06-leo', name: 'Tara', dateOfBirth: '1993-08-14', timeOfBirth: '22:30', ...BASE_LOC },
  { id: 'c07-virgo', name: 'Neel', dateOfBirth: '1984-09-08', timeOfBirth: '06:05', ...BASE_LOC },
  { id: 'c08-libra', name: 'Anaya', dateOfBirth: '1998-10-18', timeOfBirth: '15:50', ...BASE_LOC },
  { id: 'c09-scorpio', name: 'Rohan', dateOfBirth: '1990-11-11', timeOfBirth: '09:15', ...BASE_LOC },
  { id: 'c10-capricorn', name: 'Diya', dateOfBirth: '1996-01-06', timeOfBirth: '20:40', ...BASE_LOC },
];

const SIMILAR_A = { id: 'sim-a', name: 'SimA', dateOfBirth: '1995-03-28', timeOfBirth: '07:30', ...BASE_LOC };
const SIMILAR_B = { id: 'sim-b', name: 'SimB', dateOfBirth: '1995-03-28', timeOfBirth: '07:45', ...BASE_LOC };

function firstSentence(text) {
  return String(text || '').split(/(?<=[.!?])\s+/)[0] || '';
}

function hasRepeatedSentences(text) {
  const sents = String(text || '')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return new Set(sents).size !== sents.length;
}

describe('Second-stage personalisation quality audit (12-chart benchmark)', () => {
  it('differentiates opening personality observations for same Sun sign with different Moon/Rising', () => {
    const c1 = calculateNatalChart(DIVERSE_CHARTS[0]); // Aries Sun
    const c2 = calculateNatalChart(DIVERSE_CHARTS[1]); // Aries Sun
    expect(c1.bigThree.sun.signId).toBe('aries');
    expect(c2.bigThree.sun.signId).toBe('aries');
    expect(c1.bigThree.moon.sign.element).not.toBe(c2.bigThree.moon.sign.element);

    const r1 = buildDeepNatalReport(c1);
    const r2 = buildDeepNatalReport(c2);

    expect(firstSentence(r1.corePersonality)).not.toBe(firstSentence(r2.corePersonality));
    expect(r1.emotionalTendencies).not.toBe(r2.emotionalTendencies);
    expect(r1.loveAndRelationships).not.toBe(r2.loveAndRelationships);
    expect(r1.careerAndAmbition).not.toBe(r2.careerAndAmbition);
  });

  it('produces genuinely distinct profiles across 10 diverse charts without robotic templates', () => {
    const reports = DIVERSE_CHARTS.map((input) => ({
      id: input.id,
      report: buildDeepNatalReport(calculateNatalChart(input)),
    }));

    expect(new Set(reports.map((x) => x.report.corePersonality)).size).toBe(10);
    expect(new Set(reports.map((x) => x.report.emotionalTendencies)).size).toBe(10);
    expect(new Set(reports.map((x) => x.report.careerAndAmbition)).size).toBe(10);

    for (const { report } of reports) {
      for (const field of [
        report.corePersonality,
        report.emotionalTendencies,
        report.communicationStyle,
        report.loveAndRelationships,
        report.careerAndAmbition,
      ]) {
        expect(hasRepeatedSentences(field)).toBe(false);
        expect(field).not.toMatch(
          /matches your private motivation closely|built-in tug-of-war here between what feels natural|reinforce each other smoothly when you lean into them deliberately/i
        );
        expect(field).not.toMatch(/\ba [aeiou]/i);
      }
    }
  });

  it('does NOT invent artificial differences for two nearly identical birth charts', () => {
    const rA = buildDeepNatalReport(calculateNatalChart(SIMILAR_A));
    const rB = buildDeepNatalReport(calculateNatalChart(SIMILAR_B));

    expect(rA.corePersonality).toBe(rB.corePersonality);
    expect(rA.emotionalTendencies).toBe(rB.emotionalTendencies);
    expect(rA.loveAndRelationships).toBe(rB.loveAndRelationships);
    expect(rA.careerAndAmbition).toBe(rB.careerAndAmbition);
    // Strict determinism
    expect(buildDeepNatalReport(calculateNatalChart(SIMILAR_A))).toEqual(rA);
  });

  it('eliminates verbatim repetition between Vedic meaning and watchFor across all 10 charts', () => {
    const lagnaWatches = new Set();
    for (const input of DIVERSE_CHARTS) {
      const k = buildFullVedicKundli(input, '2026-12-29');
      for (const sec of k.interpretation.sections) {
        if (sec.watchFor) {
          expect(sec.meaning).not.toContain(sec.watchFor);
        }
        if (sec.id === 'lagna') {
          lagnaWatches.add(sec.watchFor);
          expect(sec.watchFor).not.toMatch(/double down on/i);
        }
        expect(sec.meaning).not.toMatch(/\bHouse \d+\b|\btropical\b|\bWhole Sign\b|\borb\b/i);
      }
    }
    expect(lagnaWatches.size).toBeGreaterThanOrEqual(6);
  });

  it('produces 12 distinct, house-grounded daily Best move recommendations on the same date', () => {
    const day = getTransitDailyHoroscopes('2026-12-29');
    const moves = day.readings.map((r) => {
      const m = r.reading.horoscope.match(/Best move: (.+)$/);
      return m ? m[1] : null;
    });
    expect(moves.every(Boolean)).toBe(true);
    expect(new Set(moves).size).toBe(12);
    // Deterministic repeat check
    expect(getTransitDailyHoroscopes('2026-12-29').readings.map((r) => r.reading.horoscope)).toEqual(
      day.readings.map((r) => r.reading.horoscope)
    );
  });
});
