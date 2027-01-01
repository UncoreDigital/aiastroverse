import { Component } from 'react';
import en from '../i18n/locales/en.js';
import gu from '../i18n/locales/gu.js';
import hi from '../i18n/locales/hi.js';
import { LANGUAGE_STORAGE_KEY } from '../i18n/LanguageContext.jsx';

function readFallbackCopy() {
  let code = 'en';
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === 'gu' || saved === 'hi' || saved === 'en') code = saved;
    } else if (typeof document !== 'undefined' && document.documentElement?.lang) {
      const docLang = document.documentElement.lang;
      if (docLang === 'gu' || docLang === 'hi') code = docLang;
    }
  } catch {
    code = 'en';
  }
  const dict = code === 'gu' ? gu : code === 'hi' ? hi : en;
  return dict.errorBoundary || en.errorBoundary;
}

/**
 * Application-wide React Error Boundary preventing unexpected rendering errors
 * from collapsing the entire SPA into a blank white screen.
 * Intentionally hides internal stack traces and implementation details.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Intentionally avoid logging sensitive user inputs or birth/palm details.
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  handleGoHome = () => {
    this.setState({ hasError: false });
    if (typeof window !== 'undefined') {
      window.location.assign('/');
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const copy = readFallbackCopy();

    return (
      <div className="auth-shell">
        <div className="starfield starfield-far" aria-hidden="true" />
        <div className="starfield starfield-near" aria-hidden="true" />
        <div className="cosmic-nebula" aria-hidden="true" />
        <main className="auth-card auth-callback-card" role="alert">
          <div className="auth-notice-state">
            <div className="auth-notice-emblem" aria-hidden="true">✧</div>
            <h1 className="auth-card-title">{copy.title}</h1>
            <p className="auth-card-subtitle">{copy.message}</p>
            <div className="error-boundary-actions">
              <button
                type="button"
                className="primary-cosmic-btn"
                onClick={this.handleRetry}
              >
                {copy.tryAgain}
              </button>
              <button
                type="button"
                className="secondary-cosmic-btn"
                onClick={this.handleGoHome}
              >
                {copy.returnHome}
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }
}
