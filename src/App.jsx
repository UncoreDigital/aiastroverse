import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CosmicProvider } from './context/CosmicContext.jsx';
import SiteLayout from './components/SiteLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import HoroscopePage from './pages/HoroscopePage.jsx';
import CompatibilityPage from './pages/CompatibilityPage.jsx';
import TarotPage from './pages/TarotPage.jsx';
import MoonCalendarPage from './pages/MoonCalendarPage.jsx';
import BirthChartPage from './pages/BirthChartPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import ComingSoonPage from './pages/ComingSoonPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import './App.css';
import './styles/features.css';

export function AppRoutes() {
  return (
    <CosmicProvider>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="horoscope" element={<HoroscopePage />} />
          <Route path="compatibility" element={<CompatibilityPage />} />
          <Route path="tarot" element={<TarotPage />} />
          <Route path="moon" element={<MoonCalendarPage />} />
          <Route path="birth-chart" element={<BirthChartPage />} />

          <Route
            path="cosmic-calendar"
            element={
              <ComingSoonPage
                title="Cosmic Calendar"
                stageLabel="Stage 2 · Astronomical & Astrological Events"
                description="An interactive monthly sky calendar tracking lunar quarters, Mercury and outer-planet retrogrades, sign ingresses, and exact major aspects in Asia/Kolkata."
                plannedHighlights={[
                  'New Moon, Full Moon, First Quarter & Last Quarter timestamps (IST).',
                  'Numerically calculated Mercury & outer-planet retrograde stations.',
                  'Planetary sign ingresses and exact conjunction, sextile, square, trine & opposition dates.',
                  'Clearly separated astronomical mechanics and traditional astrological interpretations.',
                ]}
                path="/cosmic-calendar"
              />
            }
          />

          <Route
            path="synastry"
            element={
              <ComingSoonPage
                title="Relationship Synastry"
                stageLabel="Stage 3 · Two-Chart Comparison"
                description="Compare two complete birth charts side by side—exploring planet-to-planet synastry aspects, emotional rhythm, communication, and attraction privately in your browser."
                plannedHighlights={[
                  'Two-person birth detail forms with unknown birth-time safety.',
                  'Individual Big Three, Venus, Mars, Mercury, and Ascendant comparisons.',
                  'Cross-chart planetary aspect calculations and visual connection map.',
                  '100% local privacy—neither person’s birth details leave your device.',
                ]}
                path="/synastry"
              />
            }
          />

          <Route
            path="journal"
            element={
              <ComingSoonPage
                title="Cosmic Journal"
                stageLabel="Stage 4 · Private Reflections"
                description="A calm, local-only astrology journal for daily intentions, mood & energy check-ins, tarot prompts, moon-phase context, and searchable history."
                plannedHighlights={[
                  'Daily reflections linked with today’s Moon phase and Tarot card.',
                  'Mood, energy level, gratitude notes, and optional transit observations.',
                  'History calendar, search/filter, edit/delete, export, and clear-all controls.',
                  'Stored strictly inside your browser with zero accounts or external uploads.',
                ]}
                path="/journal"
              />
            }
          />

          <Route
            path="learn"
            element={
              <ComingSoonPage
                title="Astrology Academy"
                stageLabel="Stage 5 · Educational Publication"
                description="A ten-lesson editorial guide to astrology—covering zodiac signs, elements, modalities, planets, houses, aspects, and practical chart reading."
                plannedHighlights={[
                  '10 in-depth, illustrated lessons with examples and comparison tables.',
                  'Previous/next navigation, related articles, and links into interactive tools.',
                  'Clear distinction between astronomical mechanics and symbolic tradition.',
                ]}
                path="/learn"
                showAcademyIndex
              />
            }
          />

          <Route
            path="learn/:slug"
            element={<ComingSoonPage isAcademyArticle />}
          />

          <Route
            path="year-ahead"
            element={
              <ComingSoonPage
                title="Your Year Ahead"
                stageLabel="Stage 6 · Personal Annual Forecast"
                description="A personalised year-by-year transit report built from your Cosmic Profile—mapping exact transit-to-natal aspects across twelve months."
                plannedHighlights={[
                  'Year selector covering major annual planetary transits against your natal chart.',
                  'Month-by-month overview for career, relationships, communication, and growth.',
                  'Calculated dates via astronomy-engine with clear interpretive disclaimers.',
                  'Printable / shareable editorial layout.',
                ]}
                path="/year-ahead"
              />
            }
          />

          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </CosmicProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
