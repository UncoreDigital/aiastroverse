import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { EXPLORE_LINKS, MY_SPACE_LINKS } from '../data/siteRoutes.js';
import { useAuth } from '../context/AuthContext.jsx';

function NavDropdown({ id, label, items, activeGroupPaths }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const hoverOpenedAtRef = useRef(0);
  const closeTimerRef = useRef(null);

  const isGroupActive = activeGroupPaths.some((prefix) =>
    pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  const cancelCloseTimer = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  // Close dropdown when route changes.
  useEffect(() => {
    cancelCloseTimer();
    setOpen(false);
  }, [pathname]);

  useEffect(() => () => cancelCloseTimer(), []);

  // Close dropdown on outside click or Escape key.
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
          // If mouseenter just opened the menu moments ago, keep it open rather than immediately closing it.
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
            window.requestAnimationFrame(() => {
              const firstLink = containerRef.current?.querySelector('a');
              firstLink?.focus();
            });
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
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              role="menuitem"
              className={({ isActive }) =>
                `dropdown-item-link ${isActive ? 'is-active' : ''}`
              }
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
        aria-label={`Account menu for ${displayName}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="account-avatar" aria-hidden="true">
          {initials}
        </span>
        <span className="account-trigger-name">{displayName}</span>
      </button>

      {open && (
        <div className="account-dropdown" role="menu" aria-label="Account options">
          <div className="account-identity">
            <span className="account-identity-name">{displayName}</span>
            {email && <span className="account-identity-email">{email}</span>}
          </div>
          <Link to="/my-cosmic-space" role="menuitem" className="account-menu-item">
            My Cosmic Space
          </Link>
          <Link to="/birth-chart" role="menuitem" className="account-menu-item">
            My Cosmic Profile
          </Link>
          <button
            type="button"
            role="menuitem"
            className="account-menu-item account-signout-btn"
            onClick={onSignOut}
            disabled={signingOut}
          >
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      )}
    </div>
  );
}

const TOP_LEVEL_PATHS = new Set(['/', '/explore', '/palm-reading', '/my-cosmic-space', '/vedic']);

export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, displayName, email, initials, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const showMobileBack = !TOP_LEVEL_PATHS.has(pathname);

  // Ensure mobile menu closes automatically after navigation.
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
              aria-label="Go back"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
          )}

          <Link to="/" className="brand" aria-label="The Cosmic Daily home">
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
            <span className="brand-name">The Cosmic Daily</span>
          </Link>
        </div>

        <nav className="header-nav" aria-label="Primary navigation">
          <div className="nav-links-desktop">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              Home
            </NavLink>

            <NavLink
              to="/palm-reading"
              className={({ isActive }) => `nav-link nav-link-palm ${isActive ? 'is-active' : ''}`}
            >
              Palm Reader
            </NavLink>

            <NavLink
              to="/vedic"
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              Vedic
            </NavLink>

            <NavLink
              to="/horoscope"
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              Horoscope
            </NavLink>

            <NavDropdown
              id="explore-astrology"
              label="Explore Astrology"
              items={EXPLORE_LINKS}
              activeGroupPaths={EXPLORE_LINKS.map((item) => item.to)}
            />

            <NavDropdown
              id="my-cosmic-space"
              label="My Cosmic Space"
              items={MY_SPACE_LINKS}
              activeGroupPaths={MY_SPACE_LINKS.map((item) => item.to)}
            />

            <NavLink
              to="/learn"
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              Learn
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              About
            </NavLink>
          </div>
        </nav>

        <div className="header-actions" role="group" aria-label="Header actions">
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
            aria-label="Toggle navigation menu"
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
              Home
            </NavLink>
            <NavLink to="/horoscope" className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}>
              Daily Horoscope
            </NavLink>

            <p className="mobile-nav-group-label">Explore Astrology</p>
            {EXPLORE_LINKS.map((item) => (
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

            <p className="mobile-nav-group-label">My Cosmic Space</p>
            {MY_SPACE_LINKS.map((item) => (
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

            <p className="mobile-nav-group-label">Publication</p>
            <NavLink to="/learn" className={({ isActive }) => `mobile-nav-link mobile-nav-sublink ${isActive ? 'is-active' : ''}`}>
              Learn (Astrology Academy)
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => `mobile-nav-link mobile-nav-sublink ${isActive ? 'is-active' : ''}`}>
              About
            </NavLink>
            <NavLink to="/contact" className={({ isActive }) => `mobile-nav-link mobile-nav-sublink ${isActive ? 'is-active' : ''}`}>
              Contact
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
                  {signingOut ? 'Signing out…' : 'Sign out'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
