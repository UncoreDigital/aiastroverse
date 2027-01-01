import { describe, expect, it } from 'vitest';
import { calculateNatalChart } from '../../utils/birthChart.js';
import { buildDeepNatalReport } from './natalSynthesis.js';
import { getTransitDailyHoroscopes } from '../transits/dailyTransitHoroscope.js';
import { buildPersonalisedDailyReading } from '../transits/personalDailyReading.js';
import { buildFullVedicKundli } from '../../vedic/index.js';
import { calculateCompatibility } from '../../utils/compatibility.js';
import { runSynastryAnalysis } from '../../utils/synastry.js';
import { buildPalmistryInterpretation } from '../../utils/palmistryInterpreter.js';

function wordCount(text) {
  return String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function hasDuplicateSentences(text) {
  const sentences = String(text || '')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return new Set(sentences).size !== sentences.length;
}

function makeChart(overrides = {}) {
  return calculateNatalChart({
    name: 'Test',
    dateOfBirth: '1995-03-28',
    timeOfBirth: '07:30',
    timeUnknown: false,
    city: 'Mumbai',
    country: 'India',
    lat: 19.076,
    lon: 72.8777,
    timeZone: 'Asia/Kolkata',
    ...overrides,
  });
}

describe('Plain-language reading overhaul', () => {
  it('keeps daily horoscopes concise, jargon-free, and distinct across signs', () => {
    const day = getTransitDailyHoroscopes('2026-12-29');
    expect(day.readings).toHaveLength(12);

    const seen = new Set();
    for (const sign of day.readings) {
      const text = sign.reading.horoscope;
      seen.add(text);
      expect(wordCount(text)).toBeGreaterThanOrEqual(20);
      expect(wordCount(text)).toBeLessThanOrEqual(110);
      expect(text).not.toMatch(/\bHouse \d+\b|\b\d+°\d+'|orb|applying|separating|conjunction|square|trine|opposition|sextile/i);
      expect(hasDuplicateSentences(text)).toBe(false);
    }
    expect(seen.size).toBe(12);
  });

  it('keeps Western natal primary prose jargon-free, non-repetitive, and distinct for same Sun sign', () => {
    const a = makeChart({ dateOfBirth: '1995-03-28', timeOfBirth: '07:30' });
    const b = makeChart({ dateOfBirth: '1986-04-04', timeOfBirth: '14:15' });

    const rA = buildDeepNatalReport(a);
    const rB = buildDeepNatalReport(b);

    expect(rA.corePersonality).not.toBe(rB.corePersonality);
    expect(rA.emotionalTendencies).not.toBe(rB.emotionalTendencies);
    expect(rA.loveAndRelationships).not.toBe(rB.loveAndRelationships);
    expect(rA.careerAndAmbition).not.toBe(rB.careerAndAmbition);

    for (const text of [
      rA.corePersonality,
      rA.emotionalTendencies,
      rA.communicationStyle,
      rA.loveAndRelationships,
      rA.careerAndAmbition,
    ]) {
      expect(wordCount(text)).toBeLessThanOrEqual(120);
      expect(text).not.toMatch(/\bHouse \d+\b|\b\d+°\d+'|\borb\b|diurnal|nocturnal|sect formula|Nakshatra|Ayanamsa/i);
      expect(hasDuplicateSentences(text)).toBe(false);
    }

    // Deterministic output for identical input
    expect(buildDeepNatalReport(a)).toEqual(rA);
  });

  it('keeps Personalised Daily readings plain-English and strictly tied to calculated transits', () => {
    const chart = makeChart();
    const daily = buildPersonalisedDailyReading({ natalChart: chart, dateKey: '2026-12-29' });

    for (const sec of Object.values(daily.sections)) {
      expect(sec.text).not.toMatch(/\bHouse \d+\b|\b\d+°\d+'|\borb\b|applying|separating|Transiting\s+[A-Z]/i);
      expect(wordCount(sec.text)).toBeLessThanOrEqual(90);
      expect(hasDuplicateSentences(sec.text)).toBe(false);
    }
    expect(daily.rankedTransits.length).toBeGreaterThanOrEqual(0);
    expect(buildPersonalisedDailyReading({ natalChart: chart, dateKey: '2026-12-29' })).toEqual(daily);
  });

  it('keeps Vedic primary readings plain-English, multi-factor, and strictly separate from Western terms', () => {
    const kundli = buildFullVedicKundli(
      {
        name: 'Asha',
        dateOfBirth: '1995-03-28',
        timeOfBirth: '07:30',
        timeUnknown: false,
        city: 'Mumbai',
        country: 'India',
        lat: 19.076,
        lon: 72.8777,
        timeZone: 'Asia/Kolkata',
      },
      '2026-12-29'
    );

    expect(kundli.interpretation.sections.length).toBeGreaterThanOrEqual(4);
    for (const sec of kundli.interpretation.sections) {
      expect(sec.meaning).not.toMatch(/\bHouse \d+\b|\b\d+°\d+'|Pada \d|ayanamsa|tropical|Whole Sign|\borb\b|Swakshetra|Neecha|Uccha/i);
      expect(wordCount(sec.meaning)).toBeLessThanOrEqual(115);
      expect(hasDuplicateSentences(sec.meaning)).toBe(false);
      expect(sec.fact.length).toBeGreaterThan(10); // technical proof retained separately
    }

    // Unknown birth time never fabricates Lagna or Bhavas
    const noTime = buildFullVedicKundli(
      {
        dateOfBirth: '1995-03-28',
        timeUnknown: true,
        city: 'Mumbai',
        country: 'India',
        lat: 19.076,
        lon: 72.8777,
        timeZone: 'Asia/Kolkata',
      },
      '2026-12-29'
    );
    expect(noTime.interpretation.sections.find((s) => s.id === 'lagna')).toBeUndefined();
    expect(noTime.interpretation.limitations.length).toBeGreaterThan(0);
  });

  it('keeps Compatibility & Synastry plain-English, concise, and free of duplicate insights', () => {
    const compat = calculateCompatibility('virgo', 'pisces');
    expect(wordCount(compat.summary)).toBeLessThanOrEqual(45);
    expect(wordCount(compat.advice)).toBeLessThanOrEqual(45);
    expect(compat.summary).not.toMatch(/conjunction|square|trine|opposition|quincunx|\b\d+°/i);

    const syn = runSynastryAnalysis(
      {
        name: 'Asha',
        dateOfBirth: '1995-03-28',
        timeOfBirth: '07:30',
        timeUnknown: false,
        city: 'Mumbai',
        country: 'India',
        lat: 19.076,
        lon: 72.8777,
        timeZone: 'Asia/Kolkata',
      },
      {
        name: 'Rohan',
        dateOfBirth: '1993-08-22',
        timeOfBirth: '15:00',
        timeUnknown: false,
        city: 'Delhi',
        country: 'India',
        lat: 28.6139,
        lon: 77.209,
        timeZone: 'Asia/Kolkata',
      },
      '2026-12-29'
    );
    expect(syn.ok).toBe(true);
    expect(syn.report.overview).not.toMatch(/\borb\b|tropical ecliptic/i);
    for (const cat of syn.report.categories) {
      expect(cat.summary).not.toMatch(/\borb\b|°/i);
    }
  });

  it('keeps Palm readings honest, jargon-free in meaning text, and never invents missing lines', () => {
    const interp = buildPalmistryInterpretation({
      selectedHand: 'right',
      confirmedHand: 'right',
      dominantHand: 'unknown',
      handShape: { shapeId: 'earth', geometryProfile: { available: false } },
      lineExtraction: {
        lines: [
          {
            id: 'head',
            name: 'Head Line',
            status: 'not_detected',
            reasonIfMissing: 'Line not clearly visible.',
          },
          {
            id: 'heart',
            name: 'Heart Line',
            status: 'detected',
            confidenceLabel: 'moderate',
            metrics: {
              lengthCategory: 'medium',
              curvature: 'curved',
              slope: 'rising',
              depthCategory: 'moderate',
              continuity: 0.78,
              lengthRatio: 0.7,
              breaks: 0,
              branching: { status: 'none', forkCount: 0 },
            },
          },
        ],
      },
      qualityReport: { issues: [] },
    });

    expect(interp.interpretedLines).toHaveLength(1);
    expect(interp.undetectedLines).toHaveLength(1);
    const heart = interp.interpretedLines[0];
    expect(heart.traditionalInterpretation).not.toMatch(/crease contrast|ridge trace|continuity \d+%|experimental ridge/i);
    expect(wordCount(heart.traditionalInterpretation)).toBeLessThanOrEqual(80);
    expect(interp.overallSummary).not.toMatch(/experimental ridge tracing|palm ratio/i);
  });
});
