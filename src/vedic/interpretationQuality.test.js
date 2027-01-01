import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildFullVedicKundli } from './index.js';
import { localizeVedicInterpretation } from '../i18n/readings/vedicTranslations.js';
import en from '../i18n/locales/en.js';
import gu from '../i18n/locales/gu.js';
import hi from '../i18n/locales/hi.js';

const CHARTS = [
  { name: 'A', dateOfBirth: '1990-01-15', timeOfBirth: '06:15', timeUnknown: false, city: 'Mumbai', country: 'India', lat: 19.076, lon: 72.8777, timeZone: 'Asia/Kolkata' },
  { name: 'B', dateOfBirth: '1995-03-28', timeOfBirth: '07:30', timeUnknown: false, city: 'Mumbai', country: 'India', lat: 19.076, lon: 72.8777, timeZone: 'Asia/Kolkata' },
  { name: 'C', dateOfBirth: '1992-08-19', timeOfBirth: '14:45', timeUnknown: false, city: 'Delhi', country: 'India', lat: 28.6139, lon: 77.209, timeZone: 'Asia/Kolkata' },
  { name: 'D', dateOfBirth: '1988-11-04', timeOfBirth: '22:10', timeUnknown: false, city: 'Ahmedabad', country: 'India', lat: 23.0225, lon: 72.5714, timeZone: 'Asia/Kolkata' },
  { name: 'E', dateOfBirth: '2000-06-21', timeOfBirth: '09:05', timeUnknown: false, city: 'Bengaluru', country: 'India', lat: 12.9716, lon: 77.5946, timeZone: 'Asia/Kolkata' },
];

describe('Vedic 6-part synthesis & multilingual typography quality', () => {
  it('generates meaningfully different interpretations for different birth charts without inventing yogas or guarantees', () => {
    const kundlis = CHARTS.map((c) => buildFullVedicKundli(c, '2026-12-31'));
    const lagnaMeanings = new Set(
      kundlis.map((k) => k.interpretation.sections.find((s) => s.id === 'lagna')?.meaning)
    );
    const karmaMeanings = new Set(
      kundlis.map((k) => k.interpretation.sections.find((s) => s.id === 'karma')?.meaning)
    );
    expect(lagnaMeanings.size).toBeGreaterThanOrEqual(4);
    expect(karmaMeanings.size).toBeGreaterThanOrEqual(4);

    // Ensure no invented yogas, fear-based claims, or guaranteed predictions
    const forbiddenRe = /\b(Raj Yoga|Gaja Kesari|Kaal Sarp|guaranteed marriage|guaranteed success|exact marriage date|you will die|accident)\b/i;
    for (const k of kundlis) {
      for (const sec of k.interpretation.sections) {
        expect(sec.meaning).not.toMatch(forbiddenRe);
        expect(sec.action).not.toMatch(forbiddenRe);
        expect(sec.examples.length).toBeGreaterThan(0);
        expect(sec.strengths.length).toBeGreaterThan(0);
        expect(sec.workOn).toBeTruthy();
        expect(sec.why).toBeTruthy();
        expect(sec.action).toBeTruthy();
        expect(sec.facts.length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps similar charts (15 minutes apart) consistent rather than contradictory', () => {
    const k1 = buildFullVedicKundli(
      { name: 'X1', dateOfBirth: '1995-03-28', timeOfBirth: '07:30', timeUnknown: false, city: 'Mumbai', country: 'India', lat: 19.076, lon: 72.8777, timeZone: 'Asia/Kolkata' },
      '2026-12-31'
    );
    const k2 = buildFullVedicKundli(
      { name: 'X2', dateOfBirth: '1995-03-28', timeOfBirth: '07:45', timeUnknown: false, city: 'Mumbai', country: 'India', lat: 19.076, lon: 72.8777, timeZone: 'Asia/Kolkata' },
      '2026-12-31'
    );
    const m1 = k1.interpretation.sections.find((s) => s.id === 'chandra')?.meaning;
    const m2 = k2.interpretation.sections.find((s) => s.id === 'chandra')?.meaning;
    expect(m1).toBe(m2);
    expect(k1.interpretation.sections.find((s) => s.id === 'dasha')?.fact).toContain(
      k1.dasha.currentMahadasha.lordName
    );
  });

  it('localizes the complete A–F 6-part Vedic reading structure in natural Gujarati and Hindi including karma', () => {
    const kundli = buildFullVedicKundli(CHARTS[1], '2026-12-31');
    const guScript = /[\u0A80-\u0AFF]/;
    const hiScript = /[\u0900-\u097F]/;

    for (const [code, re] of [
      ['gu', guScript],
      ['hi', hiScript],
    ]) {
      const loc = localizeVedicInterpretation(kundli, code);
      expect(loc.sections.map((s) => s.id)).toContain('karma');
      for (const sec of loc.sections) {
        expect(sec.title, `${code} ${sec.id} title`).toMatch(re);
        expect(sec.meaning, `${code} ${sec.id} meaning`).toMatch(re);
        expect(sec.examples[0], `${code} ${sec.id} examples`).toMatch(re);
        expect(sec.strengths[0], `${code} ${sec.id} strengths`).toMatch(re);
        expect(sec.workOn, `${code} ${sec.id} workOn`).toMatch(re);
        expect(sec.action, `${code} ${sec.id} action`).toMatch(re);
        expect(sec.why, `${code} ${sec.id} why`).toMatch(re);
      }
    }

    expect(Object.keys(gu.readingFormat).sort()).toEqual(Object.keys(en.readingFormat).sort());
    expect(Object.keys(hi.readingFormat).sort()).toEqual(Object.keys(en.readingFormat).sort());
  });

  it('defines language-aware Gujarati and Hindi typography tokens without altering English body size', () => {
    const css = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');
    expect(css).toContain('--indic-body-size: 17px;');
    expect(css).toContain('--indic-small-size: 14px;');
    expect(css).toContain('--indic-line-height: 1.78;');
    expect(css).toContain('Noto Sans Gujarati');
    expect(css).toContain('Noto Sans Devanagari');
    expect(css).toContain("html[lang='gu'] body");
    expect(css).toContain("html[lang='hi'] body");
    expect(css).toContain('font-size: 16px;'); // English body unchanged
  });
});
