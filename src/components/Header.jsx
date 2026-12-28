export default function Header({ onRefresh, isRefreshing }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#top" className="brand" aria-label="The Cosmic Daily home">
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
        </a>

        <nav className="header-nav" aria-label="Primary navigation">
          <a href="#zodiac-readings" className="nav-link">
            All 12 Signs
          </a>
          <button
            type="button"
            className="refresh-btn"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh daily horoscopes"
          >
            <svg
              className={`refresh-icon ${isRefreshing ? 'is-spinning' : ''}`}
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M16.5 10a6.5 6.5 0 1 1-1.9-4.6L16.5 7.2" />
              <path d="M16.5 3.6v3.6h-3.6" />
            </svg>
            <span>{isRefreshing ? 'Refreshing…' : 'Refresh'}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
