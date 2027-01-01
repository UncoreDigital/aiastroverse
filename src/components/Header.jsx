import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import LanguageSwitcher from '../i18n/LanguageSwitcher.jsx';

function NavDropdown({ id, label, items, activeGroupPaths }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const itemRefs = useRef([]);
  const hoverOpenedAtRef = useRef(0);
  const closeTimerRef = useRef(null);

  const isGroupActive = activeGroupPaths.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  const cancelCloseTimer = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    cancelCloseTimer();
    setOpen(false);
  }, [pathname]);

  useEffect(() => () => cancelCloseTimer(), []);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        cancelCloseTimer();
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        cancelCloseTimer();
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const focusItem = (index) => {
    const count = items.length;
    if (!count) return;
    const target = ((index % count) + count) % count;
    itemRefs.current[target]?.focus();
  };

  const handleItemKeyDown = (event, index) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusItem(index + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusItem(index - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusItem(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusItem(items.length - 1);
    } else if (event.key === 'Tab') {
      cancelCloseTimer();
      setOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`nav-dropdown ${open ? 'is-open' : ''}`}
      onMouseEnter={() => {
        cancelCloseTimer();
        if (!open) {
          hoverOpenedAtRef.current = Date.now();
          setOpen(true);
        }
      }}
      onMouseLeave={() => {
        cancelCloseTimer();
        closeTimerRef.current = window.setTimeout(() => {
          setOpen(false);
          closeTimerRef.current = null;
        }, 160);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        id={`${id}-trigger`}
        className={`nav-link nav-dropdown-trigger ${isGroupActive ? 'is-active' : ''}`}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={`${id}-menu`}
        onClick={() => {
          if (open && Date.now() - hoverOpenedAtRef.current < 300) {
            hoverOpenedAtRef.current = 0;
            return;
          }
          setOpen((prev) => !prev);
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setOpen(true);
            window.requestAnimationFrame(() => focusItem(0));
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
            window.requestAnimationFrame(() => focusItem(items.length - 1));
          }
        }}
      >
        <span>{label}</span>
        <svg
          className="dropdown-chevron"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2.5 4.5L6 8l3.5-3.5" />
        </svg>
      </button>

      {open && (
        <div
          id={`${id}-menu`}
          className="nav-dropdown-menu"
          role="menu"
          aria-labelledby={`${id}-trigger`}
        >
          {items.map((item, idx) => (
            <NavLink
              key={item.to}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              to={item.to}
              role="menuitem"
              className={({ isActive }) =>
                `dropdown-item-link ${isActive ? 'is-active' : ''}`
              }
              onClick={() => setOpen(false)}
              onKeyDown={(event) => handleItemKeyDown(event, idx)}
            >
              <span className="dropdown-item-title">{item.label}</span>
              <span className="dropdown-item-desc">{item.desc}</span>
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

function AccountMenu({ onSignOut, signingOut, displayName, email, initials }) {
  const { pathname } = useLocation();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="account-menu">
      <button
        ref={triggerRef}
        type="button"
        className="account-trigger"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${t('nav.accountMenu')}: ${displayName}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="account-avatar" aria-hidden="true">
          {initials}
        </span>
        <span className="account-trigger-name">{displayName}</span>
      </button>

      {open && (
        <div
          className="account-dropdown"
          role="menu"
          aria-label={t('nav.accountOptions')}
        >
          <div className="account-identity">
            <span className="account-identity-name">{displayName}</span>
            {email && <span className="account-identity-email">{email}</span>}
          </div>
          <Link
            to="/my-cosmic-space"
            role="menuitem"
            className="account-menu-item"
            onClick={() => setOpen(false)}
          >
            {t('nav.spaceDashboard')}
          </Link>
          <Link
            to="/birth-chart"
            role="menuitem"
            className="account-menu-item"
            onClick={() => setOpen(false)}
          >
            {t('nav.profileLink')}
          </Link>
          <button
            type="button"
            role="menuitem"
            className="account-menu-item account-signout-btn"
            onClick={onSignOut}
            disabled={signingOut}
          >
            {signingOut ? t('common.signingOut') : t('common.signOut')}
          </button>
        </div>
      )}
    </div>
  );
}

const TOP_LEVEL_PATHS = new Set([
  '/',
  '/explore',
  '/palm-reading',
  '/my-cosmic-space',
  '/vedic',
]);

export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, displayName, email, initials, signOut } = useAuth();
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const showMobileBack = !TOP_LEVEL_PATHS.has(pathname);

  const exploreItems = useMemo(
    () => [
      { to: '/compatibility', label: t('nav.compatibility'), desc: t('nav.descCompat') },
      { to: '/synastry', label: t('nav.synastry'), desc: t('nav.descSynastry') },
      { to: '/tarot', label: t('nav.tarot'), desc: t('nav.descTarot') },
      { to: '/moon', label: t('nav.moonCalendar'), desc: t('nav.descMoon') },
      { to: '/cosmic-calendar', label: t('nav.cosmicCalendar'), desc: t('nav.descCalendar') },
      { to: '/learn', label: t('nav.academy'), desc: t('nav.descAcademy') },
    ],
    [t]
  );

  const mySpaceItems = useMemo(
    () => [
      { to: '/my-cosmic-space', label: t('nav.spaceDashboard'), desc: t('nav.descSpace') },
      { to: '/birth-chart', label: t('nav.birthChart'), desc: t('nav.descBirthChart') },
      { to: '/journal', label: t('nav.journal'), desc: t('nav.descJournal') },
      { to: '/year-ahead', label: t('nav.yearAhead'), desc: t('nav.descYearAhead') },
    ],
    [t]
  );

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/explore');
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    setSigningOut(false);
    setMenuOpen(false);
    navigate('/auth', { replace: true });
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="header-left">
          {showMobileBack && (
            <button
              type="button"
              className="mobile-back-btn"
              onClick={handleBack}
              aria-label={t('common.back')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
          )}

          <Link to="/" className="brand" aria-label={t('common.brand')}>
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 36 36" fill="none">
                <circle
                  cx="18"
                  cy="18"
                  r="16.5"
                  stroke="currentColor"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />
                <path
                  d="M21.8 9.8a8.6 8.6 0 1 0 0 16.4 7 7 0 1 1 0-16.4Z"
                  fill="currentColor"
                />
                <path
                  d="M24.6 11.6l.75 2.05 2.05.75-2.05.75-.75 2.05-.75-2.05-2.05-.75 2.05-.75.75-2.05Z"
                  fill="var(--accent-lavender)"
                />
              </svg>
            </span>
            <span className="brand-name">{t('common.brand')}</span>
          </Link>
        </div>

        <nav className="header-nav" aria-label="Primary navigation">
          <div className="nav-links-desktop">
            <NavLink
              to="/palm-reading"
              className={({ isActive }) => `nav-link nav-link-palm ${isActive ? 'is-active' : ''}`}
            >
              {t('nav.palmReader')}
            </NavLink>

            <NavLink
              to="/vedic"
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              {t('nav.vedic')}
            </NavLink>

            <NavLink
              to="/horoscope"
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              {t('nav.horoscope')}
            </NavLink>

            <NavDropdown
              id="explore-astrology"
              label={t('nav.exploreAstrology')}
              items={exploreItems}
              activeGroupPaths={exploreItems.map((item) => item.to)}
            />

            <NavDropdown
              id="my-cosmic-space"
              label={t('nav.myCosmicSpace')}
              items={mySpaceItems}
              activeGroupPaths={mySpaceItems.map((item) => item.to)}
            />
          </div>
        </nav>

        <div className="header-actions" role="group" aria-label="Header actions">
          <LanguageSwitcher />
          {isAuthenticated && (
            <AccountMenu
              displayName={displayName}
              email={email}
              initials={initials}
              signingOut={signingOut}
              onSignOut={handleSignOut}
            />
          )}

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={t('nav.toggleMenu')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? (
                <>
                  <path d="M6 6l12 12" />
                  <path d="M18 6L6 18" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-nav-drawer" className="mobile-nav-drawer">
          <div className="container mobile-nav-list">
            <NavLink to="/" end className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}>
              {t('nav.home')}
            </NavLink>
            <NavLink to="/palm-reading" className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}>
              {t('nav.palmReader')}
            </NavLink>
            <NavLink to="/vedic" className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}>
              {t('nav.vedic')}
            </NavLink>
            <NavLink to="/horoscope" className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}>
              {t('nav.dailyHoroscope')}
            </NavLink>

            <p className="mobile-nav-group-label">{t('nav.exploreAstrology')}</p>
            {exploreItems.map((item) => (
              <NavLink
                key={`mob-${item.to}`}
                to={item.to}
                className={({ isActive }) =>
                  `mobile-nav-link mobile-nav-sublink ${isActive ? 'is-active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <p className="mobile-nav-group-label">{t('nav.myCosmicSpace')}</p>
            {mySpaceItems.map((item) => (
              <NavLink
                key={`mob-${item.to}`}
                to={item.to}
                className={({ isActive }) =>
                  `mobile-nav-link mobile-nav-sublink ${isActive ? 'is-active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <p className="mobile-nav-group-label">{t('nav.moreInfo')}</p>
            <NavLink to="/about" className={({ isActive }) => `mobile-nav-link mobile-nav-sublink ${isActive ? 'is-active' : ''}`}>
              {t('nav.about')}
            </NavLink>
            <NavLink to="/contact" className={({ isActive }) => `mobile-nav-link mobile-nav-sublink ${isActive ? 'is-active' : ''}`}>
              {t('nav.contact')}
            </NavLink>

            {isAuthenticated && (
              <div className="mobile-account-box">
                <div className="account-identity">
                  <span className="account-identity-name">{displayName}</span>
                  {email && <span className="account-identity-email">{email}</span>}
                </div>
                <button
                  type="button"
                  className="secondary-cosmic-btn mobile-signout-btn"
                  onClick={handleSignOut}
                  disabled={signingOut}
                >
                  {signingOut ? t('common.signingOut') : t('common.signOut')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
