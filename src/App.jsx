import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { CosmicProvider } from './context/CosmicContext.jsx';
import { UserDataProvider } from './context/UserDataContext.jsx';
import AuthGate from './components/AuthGate.jsx';
import SiteLayout from './components/SiteLayout.jsx';
import AuthPage from './pages/AuthPage.jsx';
import AuthCallbackPage from './pages/AuthCallbackPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import HomePage from './pages/HomePage.jsx';
import HoroscopePage from './pages/HoroscopePage.jsx';
import MyCosmicSpacePage from './pages/MyCosmicSpacePage.jsx';
import CompatibilityPage from './pages/CompatibilityPage.jsx';
import PalmReadingPage from './pages/PalmReadingPage.jsx';
import TarotPage from './pages/TarotPage.jsx';
import MoonCalendarPage from './pages/MoonCalendarPage.jsx';
import BirthChartPage from './pages/BirthChartPage.jsx';
import CosmicCalendarPage from './pages/CosmicCalendarPage.jsx';
import SynastryPage from './pages/SynastryPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import ComingSoonPage from './pages/ComingSoonPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import './App.css';
import './styles/features.css';
import './styles/auth.css';
import './styles/dashboard.css';
import './styles/palm.css';
import './styles/cosmicCalendar.css';
import './styles/synastry.css';

function CosmicProviderLayout() {
  return (
    <CosmicProvider>
      <Outlet />
    </CosmicProvider>
  );
}

function ProtectedAppShell() {
  return (
    <AuthGate>
      <UserDataProvider>
        <SiteLayout />
      </UserDataProvider>
    </AuthGate>
  );
}

export function AppRoutes() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public authentication & callback routes */}
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Shared offline cosmic state for public landing page & protected routes */}
        <Route element={<CosmicProviderLayout />}>
          {/* Public landing page (Palm Reader hero) */}
          <Route element={<SiteLayout />}>
            <Route index element={<HomePage />} />
          </Route>

          {/* Protected application routes */}
          <Route element={<ProtectedAppShell />}>
            <Route path="my-cosmic-space" element={<MyCosmicSpacePage />} />
          <Route path="horoscope" element={<HoroscopePage />} />
          <Route path="compatibility" element={<CompatibilityPage />} />
          <Route path="palm-reading" element={<PalmReadingPage />} />
          <Route path="tarot" element={<TarotPage />} />
          <Route path="moon" element={<MoonCalendarPage />} />
          <Route path="birth-chart" element={<BirthChartPage />} />
          <Route path="cosmic-calendar" element={<CosmicCalendarPage />} />
          <Route path="synastry" element={<SynastryPage />} />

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
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
