import { useEffect, useRef, useState } from 'react';
import { SUPPORTED_LANGUAGES, useLanguage } from './LanguageContext.jsx';

/**
 * Accessible language selector following USWDS / GOV.UK multilingual UX patterns:
 * - Native language names only (English, ગુજરાતી, हिन्दी) — no country flags.
 * - Compact dropdown button in headers (keeps navbars clutter-free across widths).
 * - Optional `variant="inline"` for auth screens where space permits.
 * - Preserves current route, form state, charts, and results when switching.
 */
export default function LanguageSwitcher({ className = '', variant = 'dropdown' }) {
  const { lang, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const itemRefs = useRef([]);

  const activeItem =
    SUPPORTED_LANGUAGES.find((item) => item.code === lang) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    if (!open || variant === 'inline') return undefined;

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
  }, [open, variant]);

  if (variant === 'inline') {
    return (
      <div
        className={`lang-switcher ${className}`.trim()}
        role="group"
        aria-label={t('common.chooseLanguage')}
      >
        {SUPPORTED_LANGUAGES.map((item) => {
          const active = item.code === lang;
          return (
            <button
              key={item.code}
              type="button"
              className={`lang-switcher-btn${active ? ' is-active' : ''}`}
              aria-pressed={active}
              onClick={() => setLanguage(item.code)}
              lang={item.code}
            >
              <span className="lang-label-full">{item.label}</span>
              <span className="lang-label-short" aria-hidden="true">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  const focusItem = (index) => {
    const count = SUPPORTED_LANGUAGES.length;
    const target = ((index % count) + count) % count;
    itemRefs.current[target]?.focus();
  };

  const handleMenuKeyDown = (event, index) => {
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
      focusItem(SUPPORTED_LANGUAGES.length - 1);
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`lang-selector ${open ? 'is-open' : ''} ${className}`.trim()}
    >
      <button
        ref={triggerRef}
        type="button"
        className="lang-selector-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t('common.chooseLanguage')}: ${activeItem.label}`}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
            window.requestAnimationFrame(() => {
              const activeIdx = Math.max(
                0,
                SUPPORTED_LANGUAGES.findIndex((item) => item.code === lang)
              );
              focusItem(activeIdx);
            });
          }
        }}
      >
        <svg
          className="lang-globe-icon"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="7.5" />
          <path d="M2.5 10h15" />
          <path d="M10 2.5a11.5 11.5 0 0 1 0 15" />
          <path d="M10 2.5a11.5 11.5 0 0 0 0 15" />
        </svg>
        <span className="lang-label-full" lang={activeItem.code}>
          {activeItem.label}
        </span>
        <span className="lang-label-short" aria-hidden="true" lang={activeItem.code}>
          {activeItem.shortLabel}
        </span>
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
          className="lang-selector-menu"
          role="menu"
          aria-label={t('common.chooseLanguage')}
        >
          {SUPPORTED_LANGUAGES.map((item, index) => {
            const active = item.code === lang;
            return (
              <button
                key={item.code}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                lang={item.code}
                className={`lang-selector-option${active ? ' is-active' : ''}`}
                onClick={() => {
                  setLanguage(item.code);
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                onKeyDown={(event) => handleMenuKeyDown(event, index)}
              >
                <span>{item.label}</span>
                {active && (
                  <span className="lang-check" aria-hidden="true">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
