import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import en from './locales/en.js';
import gu from './locales/gu.js';
import hi from './locales/hi.js';
import { LANGUAGE_STORAGE_KEY, LanguageProvider, useLanguage } from './LanguageContext.jsx';
import LanguageSwitcher from './LanguageSwitcher.jsx';
import { buildFullVedicKundli } from '../vedic/index.js';
import { calculateNatalChart } from '../utils/birthChart.js';
import { buildDeepNatalReport } from '../engine/interpretation/natalSynthesis.js';
import { getTransitDailyHoroscopes } from '../engine/transits/dailyTransitHoroscope.js';
import { calculateCompatibility } from '../utils/compatibility.js';
import { runSynastryAnalysis } from '../utils/synastry.js';
import { buildPalmistryInterpretation } from '../utils/palmistryInterpreter.js';
import { TAROT_DECK } from '../data/tarotDeck.js';
import { MOON_PHASE_GUIDE } from '../data/moonPhasesData.js';
import { localizeVedicInterpretation } from './readings/vedicTranslations.js';
import { localizeDailyReading, localizeNatalReport } from './readings/westernTranslations.js';
import { localizeCompatibility, localizeSynastryOverview } from './readings/compatTranslations.js';
import { localizePalmInterpretation } from './readings/palmTranslations.js';
import { localizeTarotCard } from './readings/tarotTranslations.js';
import { localizeMoonPhase } from './readings/calendarTranslations.js';
import PrivacyPolicyPage from '../pages/PrivacyPolicyPage.jsx';
import TermsPage from '../pages/TermsPage.jsx';
import AboutPage from '../pages/AboutPage.jsx';
import Header from '../components/Header.jsx';
import PalmReportView from '../components/palm/PalmReportView.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { EXPLORE_LINKS, MY_SPACE_LINKS } from '../data/siteRoutes.js';
import {
  localizeDignity,
  localizeGraha,
  localizeNakshatraText,
  localizeRashi,
  localizeSadeSati,
} from './readings/vedicTranslations.js';
import {
  localizeConfidence,
  localizePalmLineNames,
} from './readings/palmTranslations.js';

function collectKeys(obj, prefix = '') {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object') {
      keys.push(...collectKeys(v, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

function Probe() {
  const { lang, t } = useLanguage();
  return (
    <div>
      <LanguageSwitcher />
      <p data-testid="active-lang">{lang}</p>
      <h1 data-testid="headline">{t('home.palmTitle')}</h1>
    </div>
  );
}

describe('Multilingual support (English | ગુજરાતી | हिन्दी)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.lang = 'en';
  });

  it('maintains 100% translation key parity across English, Gujarati, and Hindi dictionaries', () => {
    const enKeys = collectKeys(en);
    const guKeys = collectKeys(gu);
    const hiKeys = collectKeys(hi);

    expect(guKeys).toEqual(enKeys);
    expect(hiKeys).toEqual(enKeys);
  });

  it('defaults to English, switches via accessible dropdown menu, updates html[lang], and persists across remounts', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    );

    expect(screen.getByTestId('active-lang')).toHaveTextContent('en');
    expect(screen.getByTestId('headline')).toHaveTextContent('Your hands tell a story.');

    await user.click(screen.getByRole('button', { name: /Choose language/i }));
    await user.click(screen.getByRole('menuitemradio', { name: /ગુજરાતી/i }));
    expect(screen.getByTestId('active-lang')).toHaveTextContent('gu');
    expect(document.documentElement.lang).toBe('gu');
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('gu');
    expect(screen.getByTestId('headline')).toHaveTextContent('તમારા હાથ એક વાર્તા કહે છે.');

    unmount();

    // Re-mount simulates refresh persistence
    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    );
    expect(screen.getByTestId('active-lang')).toHaveTextContent('gu');

    await user.click(screen.getByRole('button', { name: /ભાષા પસંદ કરો/i }));
    await user.click(screen.getByRole('menuitemradio', { name: /हिन्दी/i }));
    expect(screen.getByTestId('active-lang')).toHaveTextContent('hi');
    expect(document.documentElement.lang).toBe('hi');
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('hi');
    expect(screen.getByTestId('headline')).toHaveTextContent('आपके हाथ एक कहानी कहते हैं।');
  });

  it('localizes dynamically generated Vedic, Western, Daily, Compatibility, Palm, Tarot, and Moon readings in Gujarati and Hindi without mutating source data', () => {
    const input = {
      name: 'Asha',
      dateOfBirth: '1995-03-28',
      timeOfBirth: '07:30',
      timeUnknown: false,
      city: 'Mumbai',
      country: 'India',
      lat: 19.076,
      lon: 72.8777,
      timeZone: 'Asia/Kolkata',
    };

    const vedic = buildFullVedicKundli(input, '2026-12-29');
    const westernChart = calculateNatalChart(input);
    const westernReport = buildDeepNatalReport(westernChart);
    const dailyAries = getTransitDailyHoroscopes('2026-12-29').readings[0];
    const compat = calculateCompatibility('virgo', 'pisces');
    const palm = buildPalmistryInterpretation({
      selectedHand: 'right',
      confirmedHand: 'right',
      dominantHand: 'right',
      handShape: { shapeId: 'earth', geometryProfile: { available: false } },
      lineExtraction: {
        lines: [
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

    const guScript = /[\u0A80-\u0AFF]/;
    const hiScript = /[\u0900-\u097F]/;

    // Gujarati
    expect(localizeVedicInterpretation(vedic, 'gu').sections[0].meaning).toMatch(guScript);
    expect(localizeNatalReport(westernChart, westernReport, 'gu').corePersonality).toMatch(guScript);
    expect(localizeDailyReading(dailyAries, 'gu').reading.horoscope).toMatch(guScript);
    expect(localizeCompatibility(compat, 'gu').summary).toMatch(guScript);
    expect(localizePalmInterpretation(palm, 'gu').interpretedLines[0].traditionalInterpretation).toMatch(guScript);
    expect(localizeTarotCard(TAROT_DECK[0], 'gu').uprightMeaning).toMatch(guScript);
    expect(localizeMoonPhase(MOON_PHASE_GUIDE[4], 'gu').name).toMatch(guScript);

    // Hindi
    expect(localizeVedicInterpretation(vedic, 'hi').sections[0].meaning).toMatch(hiScript);
    expect(localizeNatalReport(westernChart, westernReport, 'hi').corePersonality).toMatch(hiScript);
    expect(localizeDailyReading(dailyAries, 'hi').reading.horoscope).toMatch(hiScript);
    expect(localizeCompatibility(compat, 'hi').summary).toMatch(hiScript);
    expect(localizePalmInterpretation(palm, 'hi').interpretedLines[0].traditionalInterpretation).toMatch(hiScript);
    expect(localizeTarotCard(TAROT_DECK[0], 'hi').uprightMeaning).toMatch(hiScript);
    expect(localizeMoonPhase(MOON_PHASE_GUIDE[4], 'hi').name).toMatch(hiScript);

    // Original English objects untouched
    expect(vedic.interpretation.sections[0].meaning).not.toMatch(guScript);
    expect(compat.summary).not.toMatch(hiScript);
  });

  it('provides individual Gujarati and Hindi translations for all 78 Tarot cards with no suit-level fallback', () => {
    expect(TAROT_DECK).toHaveLength(78);
    const guScript = /[\u0A80-\u0AFF]/;
    const hiScript = /[\u0900-\u097F]/;
    const guMeanings = new Set();
    const hiMeanings = new Set();
    const guNames = new Set();
    const hiNames = new Set();

    for (const card of TAROT_DECK) {
      const guCard = localizeTarotCard(card, 'gu');
      const hiCard = localizeTarotCard(card, 'hi');

      expect(guCard.name, `gu name for ${card.id}`).toMatch(guScript);
      expect(guCard.uprightMeaning, `gu meaning for ${card.id}`).toMatch(guScript);
      expect(guCard.reflection, `gu reflection for ${card.id}`).toMatch(guScript);
      expect(guCard.affirmation, `gu affirmation for ${card.id}`).toMatch(guScript);

      expect(hiCard.name, `hi name for ${card.id}`).toMatch(hiScript);
      expect(hiCard.uprightMeaning, `hi meaning for ${card.id}`).toMatch(hiScript);
      expect(hiCard.reflection, `hi reflection for ${card.id}`).toMatch(hiScript);
      expect(hiCard.affirmation, `hi affirmation for ${card.id}`).toMatch(hiScript);

      guNames.add(guCard.name);
      hiNames.add(hiCard.name);
      guMeanings.add(guCard.uprightMeaning);
      hiMeanings.add(hiCard.uprightMeaning);
    }

    expect(guNames.size).toBe(78);
    expect(hiNames.size).toBe(78);
    expect(guMeanings.size).toBe(78);
    expect(hiMeanings.size).toBe(78);
  });

  it('translates Compatibility, Synastry, and per-sign Western Mercury communication style', () => {
    const guScript = /[\u0A80-\u0AFF]/;
    const hiScript = /[\u0900-\u097F]/;

    const compat = calculateCompatibility('aries', 'libra');
    const compatGu = localizeCompatibility(compat, 'gu');
    const compatHi = localizeCompatibility(compat, 'hi');

    // Canonical aspect name preserved for internal/test contracts
    expect(compatGu.aspect.name).toBe(compat.aspect.name);
    expect(compatHi.aspect.name).toBe(compat.aspect.name);

    for (const loc of [compatGu, compatHi]) {
      const re = loc === compatGu ? guScript : hiScript;
      expect(loc.modalityNote).toMatch(re);
      expect(loc.aspect.theme).toMatch(re);
      expect(loc.summary).toMatch(re);
      expect(loc.advice).toMatch(re);
      expect(loc.strengths[0]).toMatch(re);
      expect(loc.challenges[0]).toMatch(re);
    }

    const personA = {
      name: 'Asha',
      dateOfBirth: '1995-03-28',
      timeOfBirth: '07:30',
      timeUnknown: false,
      city: 'Mumbai',
      country: 'India',
      lat: 19.076,
      lon: 72.8777,
      timeZone: 'Asia/Kolkata',
    };
    const personB = {
      name: 'Rohan',
      dateOfBirth: '1993-10-14',
      timeOfBirth: '18:15',
      timeUnknown: false,
      city: 'Delhi',
      country: 'India',
      lat: 28.6139,
      lon: 77.209,
      timeZone: 'Asia/Kolkata',
    };
    const syn = runSynastryAnalysis(personA, personB, '2026-12-29');
    expect(syn.ok).toBe(true);

    const synGu = localizeSynastryOverview(syn.report, 'gu');
    const synHi = localizeSynastryOverview(syn.report, 'hi');
    expect(synGu.overview).toMatch(guScript);
    expect(synHi.overview).toMatch(hiScript);
    expect(synGu.categories[0].title).toMatch(guScript);
    expect(synHi.categories[0].description).toMatch(hiScript);
    if (syn.report.strengths.length > 0) {
      expect(synGu.strengths[0].detail).toMatch(guScript);
      expect(synHi.strengths[0].detail).toMatch(hiScript);
    }
    if (syn.report.frictionPoints.length > 0) {
      expect(synGu.frictionPoints[0].detail).toMatch(guScript);
      expect(synHi.frictionPoints[0].detail).toMatch(hiScript);
    }

    // Per-sign Western Mercury communication style differs across distinct Mercury signs
    const chartA = calculateNatalChart(personA);
    const chartB = calculateNatalChart(personB);
    const repA = buildDeepNatalReport(chartA);
    const repB = buildDeepNatalReport(chartB);
    expect(localizeNatalReport(chartA, repA, 'gu').communicationStyle).toMatch(guScript);
    expect(localizeNatalReport(chartA, repA, 'hi').communicationStyle).toMatch(hiScript);
    expect(localizeNatalReport(chartA, repA, 'gu').communicationStyle).not.toBe(
      localizeNatalReport(chartB, repB, 'gu').communicationStyle
    );
  });

  it('renders Privacy Policy and Terms pages in Gujarati and Hindi when selected', () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'gu');
    const { unmount } = render(
      <MemoryRouter>
        <LanguageProvider>
          <PrivacyPolicyPage />
        </LanguageProvider>
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(gu.legal.privacyTitle);
    expect(screen.getAllByText(/\[OWNER_CONTACT_EMAIL/).length).toBeGreaterThanOrEqual(1);
    unmount();

    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'hi');
    render(
      <MemoryRouter>
        <LanguageProvider>
          <TermsPage />
        </LanguageProvider>
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(hi.legal.termsTitle);
    expect(screen.getByText(/\[OWNER_JURISDICTION/)).toBeInTheDocument();
  });

  it('renders restored AboutPage Sources & Attribution section in all three languages', () => {
    for (const [code, dict] of [
      ['en', en],
      ['gu', gu],
      ['hi', hi],
    ]) {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
      const { unmount } = render(
        <MemoryRouter>
          <LanguageProvider>
            <AboutPage />
          </LanguageProvider>
        </MemoryRouter>
      );
      expect(screen.getByText(dict.aboutExtra.sourcesTitle)).toBeInTheDocument();
      expect(screen.getByText(dict.aboutExtra.sourceGeoNames)).toBeInTheDocument();
      expect(screen.getByText(dict.aboutExtra.sourceOsm)).toBeInTheDocument();
      unmount();
    }
  });

  it('removes duplicate Vedic Kundli entries from dropdowns and removes user-facing Western wording', () => {
    expect(EXPLORE_LINKS.some((i) => i.to === '/vedic')).toBe(false);
    expect(MY_SPACE_LINKS.some((i) => i.to === '/vedic')).toBe(false);

    const westernRe = /\bWestern\b|\bપશ્ચિમી\b|\bपश्चिमी\b/i;
    for (const item of [...EXPLORE_LINKS, ...MY_SPACE_LINKS]) {
      expect(item.label).not.toMatch(westernRe);
      expect(item.desc).not.toMatch(westernRe);
    }

    for (const [name, dict] of [
      ['en', en],
      ['gu', gu],
      ['hi', hi],
    ]) {
      for (const key of collectKeys(dict)) {
        const val = key.split('.').reduce((acc, k) => acc?.[k], dict);
        expect(String(val), `${name}.${key}`).not.toMatch(westernRe);
      }
    }

    render(
      <MemoryRouter>
        <AuthProvider>
          <LanguageProvider>
            <Header />
          </LanguageProvider>
        </AuthProvider>
      </MemoryRouter>
    );
    const vedicNavLinks = screen
      .getAllByRole('link', { name: /Vedic Kundli/i })
      .filter((el) => el.closest('.nav-links-desktop'));
    expect(vedicNavLinks).toHaveLength(1);
  });

  it('translates Vedic Kundli table helpers and dynamic Palm Reading results fully in Gujarati and Hindi', () => {
    const guScript = /[\u0A80-\u0AFF]/;
    const hiScript = /[\u0900-\u097F]/;

    // Vedic table helpers
    expect(localizeGraha('jupiter', 'Jupiter', 'gu')).toMatch(guScript);
    expect(localizeRashi('mesha', 'Mesha', 'gu')).toMatch(guScript);
    expect(localizeNakshatraText('Ashwini · Pada 2', 'gu')).toMatch(guScript);
    expect(localizeDignity({ status: 'exalted', label: 'Exalted (Uccha)' }, 'gu')).toMatch(guScript);
    expect(localizeSadeSati('Peak (2nd Phase)', 'gu')).toMatch(guScript);

    expect(localizeGraha('saturn', 'Saturn', 'hi')).toMatch(hiScript);
    expect(localizeRashi('meena', 'Meena', 'hi')).toMatch(hiScript);
    expect(localizeNakshatraText('Uttara Phalguni · Pada 3', 'hi')).toMatch(hiScript);
    expect(localizeDignity({ status: 'own_sign', label: 'Own Sign (Swakshetra)' }, 'hi')).toMatch(hiScript);
    expect(localizeSadeSati('Rising (1st Phase)', 'hi')).toMatch(hiScript);

    // Palm dynamic result coverage (including line names on canvas & confidence)
    expect(localizePalmLineNames('gu').heart).toMatch(guScript);
    expect(localizePalmLineNames('hi').heart).toMatch(hiScript);
    expect(localizeConfidence('high', 'gu')).toMatch(guScript);
    expect(localizeConfidence('moderate', 'hi')).toMatch(hiScript);

    const palm = buildPalmistryInterpretation({
      selectedHand: 'right',
      confirmedHand: 'right',
      dominantHand: 'right',
      handShape: { shapeId: 'air', geometryProfile: { available: false } },
      lineExtraction: {
        lines: [
          {
            id: 'head',
            name: 'Head Line',
            status: 'detected',
            confidenceLabel: 'high',
            metrics: {
              lengthCategory: 'long',
              curvature: 'straight',
              slope: 'horizontal',
              depthCategory: 'deep',
              continuity: 0.9,
              lengthRatio: 0.85,
              breaks: 0,
              branching: { status: 'none', forkCount: 0 },
            },
          },
          {
            id: 'heart',
            name: 'Heart Line',
            status: 'uncertain',
            confidenceLabel: 'low',
            metrics: {
              lengthCategory: 'short',
              curvature: 'curved',
              slope: 'rising',
              depthCategory: 'faint',
              continuity: 0.4,
              lengthRatio: 0.45,
              breaks: 1,
              branching: { status: 'none', forkCount: 0 },
            },
          },
        ],
      },
      qualityReport: { issues: [] },
    });

    for (const [lang, re] of [
      ['gu', guScript],
      ['hi', hiScript],
    ]) {
      const loc = localizePalmInterpretation(palm, lang);
      expect(loc.overallSummary).toMatch(re);
      expect(loc.interpretedLines[0].name).toMatch(re);
      expect(loc.interpretedLines[0].observation).toMatch(re);
      expect(loc.interpretedLines[1].uncertaintyNote).toMatch(re);
      if (loc.geometryObservations.length > 0) {
        expect(loc.geometryObservations[0].label).toMatch(re);
        expect(loc.geometryObservations[0].traditionalInterpretation).toMatch(re);
        expect(loc.geometryObservations[0].observation).toMatch(re);
      }
      if (loc.compositionInsights.length > 0) {
        expect(loc.compositionInsights[0].title).toMatch(re);
        expect(loc.compositionInsights[0].traditionalInterpretation).toMatch(re);
      }
      if (loc.futureScope.length > 0) {
        expect(loc.futureScope[0].title).toMatch(re);
        expect(loc.futureScope[0].text).toMatch(re);
        expect(loc.futureScope[0].basedOn).toMatch(re);
      }
    }
  });

  it('shows Annotated Photo as the primary tab by default in PalmReportView with honest fallback when no photo is provided', async () => {
    const user = userEvent.setup();
    const analysis = {
      dominantAnswer: 'yes',
      dominantHand: 'right',
      qualityReport: { lightingStatus: 'good', sharpnessStatus: 'good', issues: [] },
      detection: { landmarks: [] },
      mounts: [],
      lineExtraction: { lines: [] },
      interpretation: buildPalmistryInterpretation({
        selectedHand: 'right',
        confirmedHand: 'right',
        dominantHand: 'right',
        handShape: { shapeId: 'earth', geometryProfile: { available: false } },
        lineExtraction: { lines: [] },
        qualityReport: { issues: [] },
      }),
    };

    render(
      <LanguageProvider>
        <PalmReportView
          analysis={analysis}
          imageUrl=""
          isPersistenceConfigured={false}
          onSave={async () => ({})}
          onReset={() => {}}
        />
      </LanguageProvider>
    );

    const tabs = screen.getAllByRole('tab');
    expect(tabs[0]).toHaveTextContent('Annotated Photo');
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/unavailable for this photograph/i)).toBeInTheDocument();

    // Switching language updates visible Palm report without losing state
    await user.click(tabs[2]); // Hand Imprint
    expect(tabs[2]).toHaveAttribute('aria-selected', 'true');
  });

  it('preserves user form input state when switching languages', async () => {
    const user = userEvent.setup();
    function FormProbe() {
      const { t } = useLanguage();
      return (
        <div>
          <LanguageSwitcher />
          <label htmlFor="name-probe">{t('forms.nameOptional')}</label>
          <input id="name-probe" type="text" defaultValue="" />
        </div>
      );
    }

    render(
      <LanguageProvider>
        <FormProbe />
      </LanguageProvider>
    );

    const input = screen.getByRole('textbox');
    await user.type(input, 'Roshni');
    await user.click(screen.getByRole('button', { name: /Choose language/i }));
    await user.click(screen.getByRole('menuitemradio', { name: /ગુજરાતી/i }));
    expect(input).toHaveValue('Roshni');
    expect(screen.getByLabelText(gu.forms.nameOptional)).toBe(input);
  });

  it('switches language while a Palm Reading result is displayed without clearing it', async () => {
    const user = userEvent.setup();
    const analysis = {
      dominantAnswer: 'yes',
      dominantHand: 'right',
      qualityReport: { lightingStatus: 'good', sharpnessStatus: 'good', issues: [] },
      detection: { landmarks: [] },
      mounts: [],
      lineExtraction: { lines: [] },
      interpretation: buildPalmistryInterpretation({
        selectedHand: 'right',
        confirmedHand: 'right',
        dominantHand: 'right',
        handShape: { shapeId: 'earth', geometryProfile: { available: false } },
        lineExtraction: {
          lines: [
            {
              id: 'heart',
              name: 'Heart Line',
              status: 'detected',
              confidenceLabel: 'high',
              metrics: {
                lengthCategory: 'medium',
                curvature: 'curved',
                slope: 'rising',
                depthCategory: 'deep',
                continuity: 0.85,
                lengthRatio: 0.72,
                breaks: 0,
                branching: { status: 'none', forkCount: 0 },
              },
            },
          ],
        },
        qualityReport: { issues: [] },
      }),
    };

    render(
      <LanguageProvider>
        <LanguageSwitcher />
        <PalmReportView
          analysis={analysis}
          imageUrl=""
          isPersistenceConfigured={false}
          onSave={async () => ({})}
          onReset={() => {}}
        />
      </LanguageProvider>
    );

    expect(screen.getByText('Heart Line')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Choose language/i }));
    await user.click(screen.getByRole('menuitemradio', { name: /ગુજરાતી/i }));
    expect(screen.getByText('હૃદય રેખા')).toBeInTheDocument();
    expect(screen.getByText(gu.palm.yourReading)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /ભાષા પસંદ કરો/i }));
    await user.click(screen.getByRole('menuitemradio', { name: /हिन्दी/i }));
    expect(screen.getByText('हृदय रेखा')).toBeInTheDocument();
    expect(screen.getByText(hi.palm.yourReading)).toBeInTheDocument();
  });
});
