import { Suspense, lazy } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { CosmicProvider } from './context/CosmicContext.jsx';
import { UserDataProvider } from './context/UserDataContext.jsx';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext.jsx';
import LanguageSwitcher from './i18n/LanguageSwitcher.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import AuthGate from './components/AuthGate.jsx';
import SiteLayout from './components/SiteLayout.jsx';
import Footer from './components/Footer.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import AuthPage from './pages/AuthPage.jsx';
import AuthCallbackPage from './pages/AuthCallbackPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import './App.css';
import './styles/features.css';
import './styles/auth.css';
import './styles/dashboard.css';
import './styles/palm.css';
import './styles/cosmicCalendar.css';
import './styles/synastry.css';
import './styles/appShell.css';
import './styles/vedic.css';
import './styles/locationPicker.css';

// Route-level code splitting to keep initial JS bundle lean
const ExplorePage = lazy(() => import('./pages/ExplorePage.jsx'));
const HoroscopePage = lazy(() => import('./pages/HoroscopePage.jsx'));
const MyCosmicSpacePage = lazy(() => import('./pages/MyCosmicSpacePage.jsx'));
const CompatibilityPage = lazy(() => import('./pages/CompatibilityPage.jsx'));
const PalmReadingPage = lazy(() => import('./pages/PalmReadingPage.jsx'));
const TarotPage = lazy(() => import('./pages/TarotPage.jsx'));
const MoonCalendarPage = lazy(() => import('./pages/MoonCalendarPage.jsx'));
const BirthChartPage = lazy(() => import('./pages/BirthChartPage.jsx'));
const VedicChartPage = lazy(() => import('./pages/VedicChartPage.jsx'));
const CosmicCalendarPage = lazy(() => import('./pages/CosmicCalendarPage.jsx'));
const SynastryPage = lazy(() => import('./pages/SynastryPage.jsx'));
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'));
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage.jsx'));
const TermsPage = lazy(() => import('./pages/TermsPage.jsx'));
const ComingSoonPage = lazy(() => import('./pages/ComingSoonPage.jsx'));

function RouteLoadingFallback() {
  const { t } = useLanguage();
  return (
    <div
      className="route-loading-fallback"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="celestial-spinner" aria-hidden="true">
        <span className="spinner-ring" />
        <span className="spinner-core">✦</span>
      </span>
      <p className="auth-loading-title">{t('common.loading')}</p>
    </div>
  );
}

/**
 * Allows public legal & publication pages (/privacy, /terms, /about, /contact)
 * to be read without signing in (required for Google OAuth review & privacy laws),
 * while rendering inside the full authenticated shell for signed-in users.
 */
function PublicOrAppRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const { t } = useLanguage();

  if (!isLoading && isAuthenticated) {
    return (
      <CosmicProvider>
        <UserDataProvider>
          <SiteLayout>
            <Suspense fallback={<RouteLoadingFallback />}>{children}</Suspense>
          </SiteLayout>
        </UserDataProvider>
      </CosmicProvider>
    );
  }

  return (
    <div className="app-shell">
      <ScrollToTop />
      <div className="starfield starfield-far" aria-hidden="true" />
      <div className="starfield starfield-near" aria-hidden="true" />
      <div className="cosmic-nebula" aria-hidden="true" />
      <header className="site-header public-shell-header">
        <div className="container header-inner">
          <Link to="/auth" className="brand" aria-label="The Cosmic Daily sign in">
            <span className="brand-name">The Cosmic Daily</span>
          </Link>
          <div className="header-actions">
            <LanguageSwitcher />
            <Link to="/auth" className="secondary-cosmic-btn public-signin-link">
              {t('common.signIn')}
            </Link>
          </div>
        </div>
      </header>
      <main className="main-content" id="main-content">
        <Suspense fallback={<RouteLoadingFallback />}>{children}</Suspense>
      </main>
      <Footer />
    </div>
  );
}

function ProtectedAppShell() {
  return (
    <AuthGate>
      <CosmicProvider>
        <UserDataProvider>
          <SiteLayout />
        </UserDataProvider>
      </CosmicProvider>
    </AuthGate>
  );
}

export function AppRoutes() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            {/* Public authentication & callback routes */}
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Publicly viewable legal & publication pages */}
            <Route
              path="/privacy"
              element={
                <PublicOrAppRoute>
                  <PrivacyPolicyPage />
                </PublicOrAppRoute>
              }
            />
            <Route
              path="/terms"
              element={
                <PublicOrAppRoute>
                  <TermsPage />
                </PublicOrAppRoute>
              }
            />
            <Route
              path="/about"
              element={
                <PublicOrAppRoute>
                  <AboutPage />
                </PublicOrAppRoute>
              }
            />
            <Route
              path="/contact"
              element={
                <PublicOrAppRoute>
                  <ContactPage />
                </PublicOrAppRoute>
              }
            />

            {/* Protected application routes (including homepage) */}
            <Route element={<ProtectedAppShell />}>
              <Route index element={<HomePage />} />
              <Route path="explore" element={<ExplorePage />} />
              <Route path="my-cosmic-space" element={<MyCosmicSpacePage />} />
              <Route path="horoscope" element={<HoroscopePage />} />
              <Route path="compatibility" element={<CompatibilityPage />} />
              <Route path="palm-reading" element={<PalmReadingPage />} />
              <Route path="tarot" element={<TarotPage />} />
              <Route path="moon" element={<MoonCalendarPage />} />
              <Route path="vedic" element={<VedicChartPage />} />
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

              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
