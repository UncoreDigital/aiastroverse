import { NavLink, useLocation } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext.jsx';

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

function ExploreIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M16 8l-2.5 5.5L8 16l2.5-5.5L16 8Z" />
    </svg>
  );
}

function PalmIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 11V6a1.5 1.5 0 0 0-3 0v4" />
      <path d="M15 10V4.5a1.5 1.5 0 0 0-3 0V10" />
      <path d="M12 10V5.5a1.5 1.5 0 0 0-3 0V11" />
      <path d="M9 11V8a1.5 1.5 0 0 0-3 0v6a6 6 0 0 0 6 6h1.5a4.5 4.5 0 0 0 4.5-4.5V11" />
      <path d="M8.5 15c1.5-.8 3.5-.8 5 0" />
    </svg>
  );
}

function SpaceIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4L12 3Z" />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  );
}

const EXPLORE_CHILD_PATHS = [
  '/explore',
  '/horoscope',
  '/tarot',
  '/moon',
  '/compatibility',
  '/synastry',
  '/cosmic-calendar',
  '/learn',
  '/about',
  '/contact',
];

export default function BottomNav() {
  const { pathname } = useLocation();
  const { t } = useLanguage();
  const isExploreActive = EXPLORE_CHILD_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );

  return (
    <nav className="app-bottom-nav" aria-label="Bottom navigation">
      <NavLink
        to="/"
        end
        className={({ isActive }) =>
          `bottom-nav-item ${isActive ? 'is-active' : ''}`
        }
      >
        <HomeIcon />
        <span>{t('nav.home')}</span>
      </NavLink>

      <NavLink
        to="/explore"
        className={`bottom-nav-item ${isExploreActive ? 'is-active' : ''}`}
      >
        <ExploreIcon />
        <span>{t('common.explore')}</span>
      </NavLink>

      <NavLink
        to="/palm-reading"
        className={({ isActive }) =>
          `bottom-nav-item bottom-nav-palm ${isActive ? 'is-active' : ''}`
        }
        aria-label={t('nav.palmReader')}
      >
        <span className="bottom-nav-palm-circle">
          <PalmIcon />
        </span>
        <span>{t('nav.palmShort')}</span>
      </NavLink>

      <NavLink
        to="/my-cosmic-space"
        className={({ isActive }) =>
          `bottom-nav-item ${isActive ? 'is-active' : ''}`
        }
      >
        <SpaceIcon />
        <span>{t('nav.mySpaceShort')}</span>
      </NavLink>

      <NavLink
        to="/vedic"
        className={({ isActive }) =>
          `bottom-nav-item ${isActive ? 'is-active' : ''}`
        }
      >
        <ProfileIcon />
        <span>{t('nav.vedic')}</span>
      </NavLink>
    </nav>
  );
}
